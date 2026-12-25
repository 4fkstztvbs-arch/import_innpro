'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {apply,field,categories,stripGeneratedIntro}=require('./apply-product-category-corrections');
const tree=['R','R > Wrong','R > Right','Other'];
const xml=(code='a',ean='1',name='Drying rack',cat='R > Wrong')=>'<SHOPITEM><CODE>'+code+'</CODE><EAN>'+ean+'</EAN><NAME>'+name+'</NAME><MANUFACTURER>Brand</MANUFACTURER><PRICE_VAT>123.00</PRICE_VAT><VISIBILITY>hidden</VISIBILITY><URL>https://example.test/original</URL><CATEGORIES><CATEGORY>'+cat+'</CATEGORY></CATEGORIES><DESCRIPTION><![CDATA[<p>Original evidence.</p>]]></DESCRIPTION></SHOPITEM>';
const fixture=()=>({config:{schemaVersion:1,products:[{supplier:'s',code:'a',ean:'1',name:'Drying rack',current:['R > Wrong'],proposed:['R > Right'],cleanGeneratedIntro:true}]},files:[{name:'s',text:'<SHOP>'+xml()+'</SHOP>'}]});
test('exact identity correction preserves price, visibility, URL and original text; repeat is identical',()=>{
 const {files,config}=fixture();const r=apply(files,config,tree);
 assert.equal(r.report.categoryChanges,1);assert.deepEqual(categories(r.files[0].text),['R > Right','R']);
 const strip=s=>s.replace(/<CATEGORIES>[\s\S]*?<\/CATEGORIES>/g,'');assert.equal(strip(files[0].text),strip(r.files[0].text));
 assert.equal(apply(r.files,config,tree).files[0].text,r.files[0].text);
});
test('same code with two different EANs is not conflated',()=>{
 const {files,config}=fixture();files[0].text='<SHOP>'+xml('a','1')+xml('a','2')+'</SHOP>';
 const r=apply(files,config,tree);assert.equal(r.report.matched,1);assert.equal(r.report.categoryChanges,1);assert.ok(r.files[0].text.includes('<CATEGORY>R > Wrong</CATEGORY>'));
});
test('changed name/category is reported and left intact',()=>{
 for(const changed of [xml('a','1','Different'),xml('a','1','Drying rack','Other')]){
  const {config}=fixture();const files=[{name:'s',text:'<SHOP>'+changed+'</SHOP>'}];const r=apply(files,config,tree);assert.equal(r.report.skipped.length,1);assert.equal(r.files[0].text,files[0].text);
 }
});
test('wrong EAN and unreviewed product are untouched',()=>{
 const {config}=fixture();const files=[{name:'s',text:'<SHOP>'+xml('a','2')+xml('new','3')+'</SHOP>'}];const r=apply(files,config,tree);assert.equal(r.report.matched,0);assert.equal(r.files[0].text,files[0].text);
});
test('unknown targets, incomplete feed and repeated exact identity abort before write',()=>{
 const {files,config}=fixture();assert.throws(()=>apply(files,config,['R']),/unapproved/);
 assert.throws(()=>apply([{name:'s',text:xml()}],config,tree),/Incomplete/);
 assert.throws(()=>apply([{name:'s',text:'<SHOP>'+xml()+xml()+'</SHOP>'}],config,tree),/Repeated/);
});
test('only exact generated false intro is removed, original specifications survive',()=>{
 const s='<h3>Sušiak</h3><p>Žehlička Sušiak od Brand uľahčí žehlenie bielizne.</p><p>18 m sušiacej plochy.</p>';
 assert.equal(stripGeneratedIntro(s,'Sušiak','Brand'),'<h3>Sušiak</h3><p>18 m sušiacej plochy.</p>');
 const user='<p>Žehlička má novú vlastnosť od výrobcu.</p>';assert.equal(stripGeneratedIntro(user,'Sušiak','Brand'),user);
});
test('factual name correction leaves canonical URL unchanged and updates exact name references',()=>{
 const {files,config}=fixture();config.products[0].correctName='Correct rack';files[0].text=files[0].text.replace('Original evidence.','Drying rack. Original evidence.');
 const r=apply(files,config,tree);assert.equal(field(r.files[0].text,'NAME'),'Correct rack');assert.equal(field(r.files[0].text,'URL'),'https://example.test/original');assert.ok(field(r.files[0].text,'DESCRIPTION').includes('Correct rack. Original evidence.'));
 assert.equal(apply(r.files,config,tree).files[0].text,r.files[0].text);
});

test('all InnPro TPU filaments retain their approved subcategory in nightly corrections',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/product-category-corrections.json'),'utf8'));
 const known=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/known-categories.json'),'utf8'));
 const codes=['079801','079802','079803','079804','079805','085247','086696','086697','086698','086699','086700','086701','086702','086703','086704'];
 const parent='3D tlač a digitálna výroba > 3D tlačiarne a materiály > Tlačové struny a vlákna';
 const target=parent+' > TPU filamenty';
 const rules=cfg.products.filter(r=>r.supplier==='innpro'&&codes.includes(r.code));
 assert.deepEqual(rules.map(r=>r.code).sort(),codes.slice().sort());
 for(const r of rules){assert.deepEqual(r.current,[parent]);assert.deepEqual(r.proposed,[target]);assert.equal(r.rule,'tpu-filament');}
 const items=rules.map(r=>'<SHOPITEM><CODE>'+r.code+'</CODE><EAN>'+r.ean+'</EAN><NAME>'+r.name+'</NAME><CATEGORIES><CATEGORY><![CDATA['+parent+']]></CATEGORY></CATEGORIES></SHOPITEM>').join('');
 const result=apply([{name:'innpro',text:'<SHOP>'+items+'</SHOP>'}],{schemaVersion:cfg.schemaVersion,products:rules},known);
 assert.equal(result.report.matched,codes.length);assert.equal(result.report.categoryChanges,codes.length);
 assert.deepEqual(result.report.skipped,[]);assert.deepEqual(result.report.unseen,[]);
 assert.equal(result.files[0].text.split(target).length-1,codes.length);
});

test('new InnPro filament SKUs are classified by material; ambiguous or unknown materials stay in parent',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const source=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/product-category-corrections.json'),'utf8'));
 const known=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/known-categories.json'),'utf8'));
 const automaticCategoryRules=source.automaticCategoryRules;
 const parent='3D tlač a digitálna výroba > 3D tlačiarne a materiály > Tlačové struny a vlákna';
 const target=material=>parent+' > '+material;
 const products=[
  ['NEW-TPU','9000000000001','New TPU filament 95A','TPU filamenty'],
  ['NEW-PLA','9000000000002','New PLA-CF filament','PLA filamenty'],
  ['NEW-PETG','9000000000003','New PETG filament','PETG filamenty'],
  ['NEW-ASA','9000000000004','New ASA filament','ABS a ASA filamenty'],
  ['NEW-MIX','9000000000005','New PLA PETG mixed filament',null],
  ['NEW-PC','9000000000006','New PC filament',null]
 ];
 const items=products.map(([code,ean,name])=>'<SHOPITEM><CODE>'+code+'</CODE><EAN>'+ean+'</EAN><NAME>'+name+'</NAME><CATEGORIES><CATEGORY><![CDATA['+parent+']]></CATEGORY></CATEGORIES></SHOPITEM>').join('');
 const config={schemaVersion:source.schemaVersion,products:[],automaticCategoryRules};
 const input=[{name:'innpro',text:'<SHOP>'+items+'</SHOP>'}];
 const result=apply(input,config,known);
 assert.equal(result.report.automaticCategoryChanges,4);
 assert.equal(result.report.automaticCategoryAmbiguous.length,1);
 assert.equal(result.report.automaticCategoryUnclassified.length,1);
 for(const [code,,name,material] of products) {
  const item=result.files[0].text.split('<SHOPITEM>').find(x=>field(x,'CODE')===code);
  assert.ok(item);
  assert.ok(categories(item).includes(material?target(material):parent),name);
 }
 const again=apply(result.files,config,known);
 assert.equal(again.report.automaticCategoryChanges,0);
 assert.equal(again.files[0].text,result.files[0].text);
});

test('elektronika do auta: delenie podľa názvu zachová ostatné kategórie, nejasné ostáva v rodičovi',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const source=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/product-category-corrections.json'),'utf8'));
 const known=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/known-categories.json'),'utf8'));
 const parent='Auto-moto > Elektronika do auta',other='Auto-moto > Karavany a obytné autá';
 const products=[
  ['Pioneer TS-G1020F reproduktor do auta','Autoreproduktory'],
  ['Pioneer TS-WX130EA aktívny subwoofer do auta','Subwoofery a zosilňovače'],
  ['Bezdrôtový adaptér Carlinkit MINI ULTRA 5 pre CarPlay/Android Auto','Adaptéry CarPlay a Android Auto'],
  ['Držák telefonu LUKE-A red','Držiaky telefónu do auta'],
  ['Autoadaptér KRUGER & MATZ KM0018 2x USB','Nabíjačky a zásuvky do auta'],
  ['Autokamera SJCAM M60 3CH (čierna)','Kamery do auta'],
  ['Pioneer DEH-S520BT','Autorádiá'],
  ['OTTOCAST OTTOAIBOX N95 Monitor do auta',null]
 ];
 const items=products.map(([name],i)=>'<SHOPITEM><CODE>E'+i+'</CODE><EAN></EAN><NAME>'+name+'</NAME><CATEGORIES><CATEGORY><![CDATA['+parent+']]></CATEGORY><CATEGORY><![CDATA['+other+']]></CATEGORY></CATEGORIES></SHOPITEM>').join('');
 const config={schemaVersion:source.schemaVersion,products:[],automaticCategoryRules:source.automaticCategoryRules};
 const result=apply([{name:'atos',text:'<SHOP>'+items+'</SHOP>'}],config,known);
 products.forEach(([name,child],i)=>{
  const cats=categories(result.files[0].text.split('<SHOPITEM>').find(x=>field(x,'CODE')==='E'+i));
  assert.equal(cats[0],child?parent+' > '+child:parent,name);
  assert.ok(cats.includes(other)&&cats.includes(parent),name);
 });
 assert.equal(apply(result.files,config,known).files[0].text,result.files[0].text);
});
