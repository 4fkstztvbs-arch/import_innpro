'use strict';
const fs = require('node:fs');
const { TextDecoder } = require('node:util');
const { XMLValidator } = require('fast-xml-parser');
const { auditXml } = require('./lib/exact-image-slot-audit');
const config = require('../data/exact-image-slots-audit.json');

function parseArgs(args) {
  const suppliers = ['basys','monacor'];
  if (args.length !== 2 || args.some(x => !/^--(?:supplier|xml)=.+$/.test(x))) throw Error('Usage: node scripts/audit-exact-image-slots.js --supplier=basys|monacor --xml=FILE');
  const supplierArgs = args.filter(x=>x.startsWith('--supplier='));
  const xmlArgs = args.filter(x=>x.startsWith('--xml='));
  if(supplierArgs.length!==1||xmlArgs.length!==1) throw Error('Exactly one supplier and XML input required');
  const supplier=supplierArgs[0].slice(11);
  const input=xmlArgs[0].slice(6);
  if(!suppliers.includes(supplier)) throw Error('Unsupported supplier');
  return {supplier,input};
}
function run(args) {
  const {supplier,input}=parseArgs(args);
  if(config.schemaVersion!==1||config.mode!=='historical-audit-only'||!Array.isArray(config.rules)||config.rules.length!==12||config.rules.filter(x=>x.supplier==='basys').length!==2||config.rules.filter(x=>x.supplier==='monacor').length!==10) throw Error('Unexpected audit rule scope');
  const info=fs.statSync(input);
  if(!info.isFile()||info.size>30_000_000) throw Error('Unsupported XML input file');
  const bytes=fs.readFileSync(input);
  if(bytes.length>30_000_000) throw Error('Unsupported XML input size');
  const xml=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
  if(/<!DOCTYPE|<!ENTITY/i.test(xml)||xml.includes('\u0000')) throw Error('Unsafe XML declaration');
  if(XMLValidator.validate(xml)!==true) throw Error('Malformed XML; no changes made');
  const result=auditXml(xml,supplier,config.rules);
  // This entrypoint does not expose a preview, candidate, output path or write mode.
  return result;
}
if(require.main===module) {
  try { console.log(JSON.stringify(run(process.argv.slice(2)),null,2)); }
  catch(e) { console.error('Image slot audit stopped; no XML changes made: '+e.message); process.exitCode=1; }
}
module.exports={parseArgs,run};
