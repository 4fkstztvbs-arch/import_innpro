'use strict';
// Pure in-memory audit engine; never opens files or performs a write.
function exactSlots(xml,supplier,rules,evidence,opts={mode:"offlineTest"}) {
  if(typeof xml!=="string"||!["basys","monacor"].includes(supplier)||!["offlineTest","validatedCandidate"].includes(opts.mode)) throw Error("unsupported scope");
  if(xml.length > 25_000_000||xml.includes("\u0000")||/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error("unsafe XML");
  // Scan narrow generated SHOP/SHOPITEM grammar without reserializing any bytes.
  // Caller must additionally validate XML with repository's XMLValidator before and after.
  const scan = (doc)=>{
    const re=/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<\/?[A-Za-z_][\w:.-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/g;
    const stack=[], rows=[]; let cursor=0, root=0, m;
    while((m=re.exec(doc))){
      const token=m[0],start=m.index,end=re.lastIndex,gap=doc.slice(cursor,start);
      if(gap.includes("<")||(!stack.length&&gap.trim()!=="")) throw Error("unsupported/malformed markup");
      cursor=end;
      if(token.startsWith("<!--")||token.startsWith("<?")||token.startsWith("<![CDATA[")) {
        if(token.startsWith("<![CDATA[")&&!stack.length) throw Error("CDATA outside root");
        continue;
      }
      if(token.startsWith("</")){
        const n=stack.pop(); if(!n||/^<\/([A-Za-z_][\w:.-]*)\s*>$/.exec(token)?.[1]!==n.name)throw Error("unbalanced XML");
        n.endContent=start;n.end=end;
        if(n.type==="row")rows.push(n);
        continue;
      }
      const name=/^<([A-Za-z_][\w:.-]*)/.exec(token)[1];
      const parent=stack[stack.length-1], n={name,start,startContent:end,endContent:end,end,children:0,type:"other",tag:token};
      if(parent)parent.children++;
      if(!parent){if(name!=="SHOP"||++root!==1)throw Error("root differs");}
      else if(stack.length===1&&parent.name==="SHOP"&&name==="SHOPITEM"){n.type="row";n.codes=[];n.eans=[];n.galleries=[];}
      else if(parent.type==="row"&&name==="CODE"){parent.codes.push(n);n.type="code";}
      else if(parent.type==="row"&&name==="EAN"){parent.eans.push(n);n.type="ean";}
      else if(parent.type==="row"&&name==="IMAGES"){parent.galleries.push(n);n.type="gallery";n.slots=[];}
      else if(parent.type==="gallery"&&name==="IMAGE"){parent.slots.push(n);n.type="image";}
      if(!/\/\s*>$/.test(token))stack.push(n);else if(n.type==="row")rows.push(n);
    }
    if(stack.length||root!==1||doc.slice(cursor).trim()!=="")throw Error("incomplete XML");
    return rows;
  };
  const decode=(raw)=>{
    if(raw.includes("<")||/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9A-Fa-f]+);)/.test(raw))return null;
    return raw.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9A-Fa-f]+);/g,(_,s)=>{
      if(s==="amp")return "&";if(s==="lt")return "<";if(s==="gt")return ">";if(s==="quot")return '"';if(s==="apos")return "'";
      const n=s[1]==="x"?parseInt(s.slice(2),16):Number(s.slice(1));return String.fromCodePoint(n);
    });
  };
  const encode=(s)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const val=(doc,n)=>n&&!n.children?decode(doc.slice(n.startContent,n.endContent)):null;
  const caption=(n)=>{const attrs=[...n.tag.matchAll(/\s+([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)];const matches=attrs.filter(x=>x[1]==="description");return matches.length===1?decode(matches[0][2]??matches[0][3]):null;};
  const rows=scan(xml);
  const items=rows.map(r=>({row:r,code:r.codes.length===1?val(xml,r.codes[0]):null,ean:r.eans.length===1?val(xml,r.eans[0]):null}));
  const keys=(rs,k)=>{let m=new Map();for(let x of rs){let v=x[k];if(v!==null&&v!=="")m.set(v,(m.get(v)||0)+1)}return m};
  const codes=keys(rows.flatMap(r=>r.codes.map(c=>({code:val(xml,c)}))),"code"),eans=keys(rows.flatMap(r=>r.eans.map(e=>({ean:val(xml,e)}))),"ean");
  const ruleKey=r=>JSON.stringify([r.supplier,r.code,r.ean,r.slot]);
  const rs=rules.filter(r=>r.supplier===supplier);
  const verdict=[],patches=[],seen=new Set();
  const sha=x=>typeof x==="string"&&/^[0-9a-f]{64}$/.test(x);
  const urlOK=u=>typeof u==="string"&&!/\/(?:\.|\.\.)(?:\/|$)/.test(u)&&(/^https:\/\/www\.basys\.sk\/media\/catalog\/product\/[A-Za-z0-9_/.-]+$/).test(u)&&supplier==="basys"||typeof u==="string"&&!/\/(?:\.|\.\.)(?:\/|$)/.test(u)&&(/^https:\/\/pulsepro\.audio\/(?:uploads\/resizedImages|cache)\/[A-Za-z0-9_/.-]+$/).test(u)&&supplier==="monacor";
  for(const r of rs){
    const key=ruleKey(r);if(seen.has(key))throw Error("duplicate rule");seen.add(key);
    const rec=(status,detail)=>verdict.push({key,status,detail});
    if(!r.code||!/^[0-9]{13}$/.test(r.ean)||!Number.isInteger(r.slot)||r.slot<1||!sha(r.oldSHA)||!sha(r.newSHA)||r.oldSHA===r.newSHA||!Array.isArray(r.dims)||r.dims.length!==2||!r.dims.every(x=>Number.isInteger(x)&&x>=500)||!urlOK(r.old)||!urlOK(r.new)||r.old===r.new||typeof r.caption!=="string"){rec("skip","ruleInvalid");continue;}
    const ev=evidence.filter(e=>ruleKey(e)===key);
    if(ev.length!==1||ev[0].old!==r.old||ev[0].new!==r.new||ev[0].oldSHA!==r.oldSHA||ev[0].newSHA!==r.newSHA||JSON.stringify(ev[0].dims)!==JSON.stringify(r.dims)||ev[0].samePhotoVerified!==true||typeof ev[0].provenance!=="string"||!ev[0].provenance){rec("skip","evidenceMismatch");continue;}
    if(opts.mode==="validatedCandidate"&&(!ev[0].bytesVerifiedInThisRun||ev[0].verifiedForRunId!==opts.runId||!opts.runId||ev[0].oldHttp!==200||ev[0].newHttp!==200||ev[0].oldRedirected!==false||ev[0].newRedirected!==false)){rec("skip","freshEvidenceAbsent");continue;}
    const matching=items.filter(x=>x.code===r.code);
    if(matching.length!==1||codes.get(r.code)!==1||eans.get(r.ean)!==1){rec("skip","missingOrAmbiguousIdentity");continue;}
    const x=matching[0],row=x.row;
    if(x.ean!==r.ean){rec("skip","eanMismatch");continue}
    if(row.galleries.length!==1){rec("skip","galleryMissingOrAmbiguous");continue}
    const slots=row.galleries[0].slots,s=slots[r.slot-1];
    if(!s||s.children!==0){rec("skip","slotMissingOrComplex");continue}
    if(caption(s)!==r.caption){rec("skip","captionMismatch");continue}
    const url=val(xml,s);
    if(slots.some((it,i)=>i!==r.slot-1&&[r.old,r.new].includes(val(xml,it)))){rec("skip","duplicateImageIdentity");continue}
    if(url===r.new){rec("unchanged","alreadyExact");continue}
    if(url!==r.old||xml.slice(s.startContent,s.endContent)!==encode(r.old)){rec("skip","oldUrlMismatch");continue}
    patches.push({start:s.startContent,end:s.endContent,old:encode(r.old),new:encode(r.new),code:r.code,ean:r.ean,slot:r.slot});rec("changed","exactSlot");
  }
  patches.sort((a,b)=>a.start-b.start);
  for(let i=1;i<patches.length;i++) if(patches[i].start<patches[i-1].end)throw Error("overlap");
  let candidate="",pos=0,delta=0;
  const inverse=[];
  for(const p of patches){candidate+=xml.slice(pos,p.start)+p.new;inverse.push({start:p.start+delta,end:p.start+delta+p.new.length,old:p.new,new:p.old,code:p.code,slot:p.slot});delta+=p.new.length-(p.end-p.start);pos=p.end}
  candidate+=xml.slice(pos);
  const newRows=scan(candidate);
  if(newRows.length!==rows.length)throw Error("row count changed");
  // Every byte outside the substituted IMAGE text must be unchanged. Reverse
  // with exact recorded offsets, and compare complete original UTF-8 string.
  let recovered="",cursor=0;
  for(const p of inverse){if(candidate.slice(p.start,p.end)!==p.old)throw Error("rollback mismatch");recovered+=candidate.slice(cursor,p.start)+p.new;cursor=p.end}
  recovered+=candidate.slice(cursor);if(recovered!==xml)throw Error("nonimage bytes changed");
  const imageCount=xs=>xs.reduce((a,r)=>a+r.galleries.reduce((b,g)=>b+g.slots.length,0),0);
  if(imageCount(newRows)!==imageCount(rows))throw Error("image count changed");
  const changedRows=new Set(patches.map(p=>p.code)).size;
  return {candidate,verdict,patches,inverse,summary:{rows:rows.length,images:imageCount(rows),changedRows,unchangedRows:rows.length-changedRows,changedSlots:patches.length,nonimageByteIdentity:true,rollbackExact:true}};
}

// Reviewed map is historical. It is not evidence that these bytes still exist.
const archivedEvidence = rules => rules.map(r=>({...r,samePhotoVerified:true,provenance:'2027-01-02 archived review; not a current media verification'}));
function auditXml(xml,supplier,rules) {
  const evidence=archivedEvidence(rules);
  const preview=exactSlots(xml,supplier,rules,evidence,{mode:'offlineTest'});
  const current=exactSlots(xml,supplier,rules,evidence,{mode:'validatedCandidate'});
  if(current.candidate!==xml||current.patches.length!==0) throw Error('Audit unexpectedly permitted a write');
  return {
    mode:'audit-only',supplier,rows:preview.summary.rows,images:preview.summary.images,
    archivedMatches:preview.summary.changedSlots,alreadyReviewedUrl:preview.verdict.filter(x=>x.detail==='alreadyExact').length,
    blockedOrDrifted:preview.verdict.filter(x=>x.status==='skip').length,
    writes:0,eligibleForAutomaticWrite:false,
    note:'Historical identity/URL/evidence only; no source media requested or current bytes verified. Fresh independent evidence and separate approval required.',
    rules:preview.verdict.map(v=>({...v,status:v.status==='changed'?'historical_match_requires_current_evidence':v.detail==='alreadyExact'?'already_reviewed_url_unverified':'hold'}))
  };
}
module.exports={auditXml,exactSlots,archivedEvidence};
