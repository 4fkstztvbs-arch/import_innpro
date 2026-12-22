/* PremiumStore – rámec A/B testov na webe, 2026-11-12.
   Návštevník sa pri prvej návšteve náhodne zaradí do vetvy A alebo B (cookie + localStorage, 90 dní).
   Do GA4 pošle udalosť ps_experiment (experiment_id, variant) raz za reláciu, do Clarity tag ps_exp_<id>.
   Na <html> nastaví atribut data-ps-exp-<id>="A|B", podľa ktorého CSS/JS zobrazí úpravu len vetve B.
   Pridanie testu: doplniť riadok do EXPERIMENTS (id, podiel B, voliteľne cesta, na ktorej sa test spúšťa).
   Test na vlastnom zariadení: ?ps_exp=<id>:A alebo ?ps_exp=<id>:B (vynúti vetvu, udalosti sa neposielajú), ?ps_exp=reset zruší.
   Vypnutie testu: odstrániť riadok z EXPERIMENTS (atribút aj udalosti zmiznú, návštevníci vidia pôvodnú verziu). */
(function(){
  if(window.__psExp)return;window.__psExp=1;

  var EXPERIMENTS=[
    {id:'aa-20261112',split:0.5}      /* test A/A: obe vetvy rovnaké, overuje rovnomerné rozdelenie a meranie */
  ];

  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function ck(k){var m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)'));return m?m[1]:null;}
  function setCk(k,v,d){document.cookie=k+'='+v+';path=/;max-age='+(d*86400)+';SameSite=Lax';}

  var q=(location.search.match(/[?&]ps_exp=([^&]*)/)||[])[1];
  q=q?decodeURIComponent(q):'';
  window.dataLayer=window.dataLayer||[];
  function g(){window.dataLayer.push(arguments);}
  function gt(){try{(typeof window.gtag==='function'?window.gtag:g).apply(null,arguments);}catch(e){}}
  var internal=ls('ps_exp_x')==='1'||ck('ps_exp_x')==='1';

  EXPERIMENTS.forEach(function(ex){
    var key='ps_exp_'+ex.id;
    if(q==='reset'){ls(key,null);ls('ps_exp_x',null);setCk(key,'',-1);setCk('ps_exp_x','',-1);internal=false;}
    var m=q.match(/^([^:]+):([AB])$/);
    if(m&&m[1]===ex.id){ls(key,m[2]);setCk(key,m[2],90);ls('ps_exp_x','1');setCk('ps_exp_x','1',90);internal=true;}
    var v=ls(key)||ck(key);
    if(v!=='A'&&v!=='B'){v=Math.random()<ex.split?'B':'A';}
    ls(key,v);setCk(key,v,90);
    document.documentElement.setAttribute('data-ps-exp-'+ex.id,v);
    window.__psExpVariants=window.__psExpVariants||{};window.__psExpVariants[ex.id]=v;
    function tag(){try{if(typeof window.clarity==='function')window.clarity('set','ps_exp_'+ex.id,v);}catch(e){}}
    tag();window.addEventListener('load',tag);
    if(internal)return;
    var seenKey='ps_exp_seen_'+ex.id,seen=false;
    try{seen=sessionStorage.getItem(seenKey)==='1';sessionStorage.setItem(seenKey,'1');}catch(e){}
    if(!seen)gt('event','ps_experiment',{experiment_id:ex.id,variant:v,page_path:location.pathname,send_to:'GA4'});   /* skupina GA4, nie Google Ads */
  });
})();

/* Pokojnejší blok okolo tlačidla Do košíka, pre všetkých (Martin 22. 12. 2026, bez A/B testu).
   Dostupnosť a Doprava sú dva zarovnané riadky, cena je väčšia, pod tlačidlom ostávajú garancia, vrátenie a predajňa,
   box „Potrebujete poradiť?“ je pod popisom. Ak na stránke chýba riadok dostupnosti alebo dopravy, nemení sa nič.
   Vypnutie: v pätičke šablóny vrátiť premiumstore-experiment-20261112.js. */
(function(){
  var P='html.ps-blok body.type-detail ',T=P+'table.ps-blok-rows ',R=T+'tr.ps-blok-row';
  var CSS=[
    P+'#product-detail-form a.ps-ship,'+P+'#product-detail-form .ps-pay{display:none!important}',
    P+'table.ps-blok-rows,'+P+'table.ps-blok-rows tbody{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;margin-left:0!important;margin-right:0!important;padding:0!important;box-sizing:border-box!important}',
    P+'table.ps-blok-rows{margin-bottom:14px!important}',
    R+'{display:flex!important;align-items:center;gap:12px;width:100%!important;min-height:28px;margin:0!important;padding:0!important;box-sizing:border-box!important}',
    R+'>th,'+R+'>td{display:flex!important;align-items:center;width:auto!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;background:none!important;font-size:14px!important;line-height:20px!important}',
    R+'>th{flex:1 1 auto;gap:12px;font-weight:400!important;white-space:nowrap}',
    R+'>th::before{display:none!important}',
    R+'>th::after{content:"";flex:1 1 auto;min-width:12px;height:1px;background:#dfe3e6}',
    R+'>td{flex:0 1 auto;justify-content:flex-end;gap:8px;text-align:right}',
    R+'>td:not(:has(.ps-av-info)){padding-right:30px!important}',
    R+' .ps-av-info{margin:0!important;display:inline-flex}',
    P+'.ps-trust span:nth-child(3){display:inline-flex!important}',
    P+'#product-detail-form .price-final,'+P+'#product-detail-form .price-final-holder{font-size:40px!important;line-height:44px!important}',
    '@media (max-width:767px){'+P+'#product-detail-form .price-final,'+P+'#product-detail-form .price-final-holder{font-size:29px!important;line-height:36px!important}}',
    P+'#description .ps-exp{max-width:420px;margin:24px 0 0}'
  ].join('\n');

  function build(){
    var form=document.querySelector('#product-detail-form');
    if(!form)return false;
    var ship=form.querySelector('a.ps-ship');
    var table=form.querySelector('table.shipping-options-layout');
    var label=table&&table.querySelector('.availability-label,[data-testid="labelAvailability"]');
    var row=label&&label.closest('tr');
    if(!ship||!row)return false;
    var strong=ship.querySelector('.ps-ship__text strong');
    if(!strong)return false;
    var value=ship.classList.contains('ps-ship--free')?'zadarmo cez Packetu':strong.textContent.replace(/^\s*Doprava\s+/,'');

    var tr=document.createElement('tr');
    tr.className='ps-blok-row';
    tr.innerHTML='<th><span class="row-header-label">Doprava</span></th><td><span></span><span class="ps-av-info"><button type="button" class="ps-av-btn" aria-haspopup="dialog" aria-label="Zobraziť možnosti doručenia">i</button></span></td>';
    tr.querySelector('td>span').textContent=value;
    tr.querySelector('button').addEventListener('click',function(e){e.stopPropagation();ship.click();});
    row.classList.add('ps-blok-row');
    row.parentNode.insertBefore(tr,row.nextSibling);
    table.classList.add('ps-blok-rows');

    var style=document.createElement('style');
    style.textContent=CSS;
    document.head.appendChild(style);
    document.documentElement.classList.add('ps-blok');
    return true;
  }

  function moveHelp(){
    var help=document.querySelector('#product-detail-form .ps-exp'),desc=document.querySelector('#description');
    if(help&&desc&&document.documentElement.classList.contains('ps-blok'))desc.appendChild(help);
    return !!help;
  }

  function start(){
    if(!document.body.classList.contains('type-detail'))return;
    var tries=0,built=false;
    (function run(){
      if(!built)built=build();
      var moved=built&&moveHelp();
      if((!built||!moved)&&++tries<16)setTimeout(run,250);
    })();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Skladom a doba doručenia (Martin 22. 12. 2026). Do 23. 12. „4 až 7 dní“ ako v lište, od 24. 12. „3 až 5 pracovných dní“,
   vždy ako orientačná. Nahrádza staré texty „do 72 hodín“ a „48–72 h“ na celom webe. Pri tovare, ktorý nie je skladom,
   sa na produkte nič nepridá. Dostupnosť sa nemení, len jej zobrazenie. */
(function(){
  var d=new Date(),today=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  var TIME=today>='2026-12-24'?'Doručenie trvá 3 až 5 pracovných dní':'Doručenie trvá 4 až 7 dní';
  var TIP=TIME+'. Doba je orientačná.';

  function tips(){
    [].forEach.call(document.querySelectorAll('.show-tooltip'),function(el){
      var t=el.getAttribute('data-original-title')||el.getAttribute('title')||'';
      if(!/72\s*hod/i.test(t))return;
      if(el.hasAttribute('data-original-title')){el.setAttribute('data-original-title',TIP);el.setAttribute('title','');}
      else el.setAttribute('title',TIP);
    });
  }

  function product(){
    var table=document.querySelector('table.ps-blok-rows');
    if(!table)return false;
    var labels=table.querySelectorAll('.availability-label');
    if(labels.length!==1)return true;
    var label=labels[0],text=label.textContent;
    if(!/skladom/i.test(text)||/nie je|nie sú|vypredan/i.test(text))return true;

    var style=document.createElement('style');
    style.textContent=[
      'table.ps-blok-rows .ps-av-bubble{white-space:normal;text-align:left}',
      '.ps-av-bubble .ps-doba-cas{display:block;font-weight:700}',
      '.ps-av-bubble .ps-doba-cas small{display:block;font-weight:400;opacity:.75}',
      '.ps-av-bubble .ps-doba-cas+.ps-av-row{margin-top:6px;border-top:1px solid rgba(255,255,255,.18);padding-top:8px}',
      'table.ps-blok-rows .availability-label{cursor:pointer;text-decoration:underline dashed;text-underline-offset:3px}'
    ].join('\n');
    document.head.appendChild(style);

    /* natívna bublina „Skladom“ by sa prekrývala s okienkom pod „i“ */
    [].forEach.call(label.querySelectorAll('.show-tooltip'),function(el){
      el.classList.remove('show-tooltip');el.removeAttribute('title');el.setAttribute('data-original-title','');
    });

    var cell=label.parentNode,wrap=cell.querySelector('.ps-av-info');
    var line=document.createElement('span');
    line.className='ps-doba-cas';line.textContent=TIME;
    var small=document.createElement('small');small.textContent='doba doručenia je orientačná';line.appendChild(small);
    if(wrap){
      var bubble=wrap.querySelector('.ps-av-bubble');
      if(!bubble)return true;
      [].forEach.call(bubble.querySelectorAll('small'),function(x){if(/48/.test(x.textContent))x.parentNode.removeChild(x);});
      bubble.insertBefore(line,bubble.firstChild);
    }else{
      wrap=document.createElement('span');
      wrap.className='ps-av-info';
      wrap.innerHTML='<button type="button" class="ps-av-btn" aria-expanded="false" aria-controls="ps-doba-bubble" aria-label="Zobraziť dobu doručenia">i</button><span class="ps-av-bubble" id="ps-doba-bubble" role="dialog" aria-label="Doba doručenia" hidden></span>';
      var bub=wrap.querySelector('.ps-av-bubble'),btn=wrap.querySelector('button'),inside=false;
      bub.appendChild(line);
      cell.appendChild(wrap);
      var set=function(open){
        bub.hidden=!open;btn.setAttribute('aria-expanded',String(open));
        if(!open)return;
        bub.style.left='-8px';
        var b=btn.getBoundingClientRect(),w=bub.getBoundingClientRect().width,wr=wrap.getBoundingClientRect();
        var left=Math.max(16,Math.min(b.left-8,window.innerWidth-16-w));
        bub.style.left=(left-wr.left)+'px';
        bub.style.setProperty('--ps-arrow',Math.max(10,b.left+b.width/2-left-6)+'px');
      };
      btn.addEventListener('click',function(e){e.stopPropagation();set(inside?true:bub.hidden);});
      wrap.addEventListener('mouseenter',function(){if(window.matchMedia('(hover: hover)').matches){inside=true;set(true);}});
      wrap.addEventListener('mouseleave',function(){inside=false;if(window.matchMedia('(hover: hover)').matches)set(false);});
      document.addEventListener('click',function(e){if(!wrap.contains(e.target))set(false);});
      document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
    }
    var button=wrap.querySelector('.ps-av-btn');
    label.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();button.click();});
    /* po nabehnutí myšou na „Skladom“ sa okienko otvorí rovnako ako pri „i“ */
    var pop=wrap.querySelector('.ps-av-bubble'),closing=null;
    cell.addEventListener('mouseover',function(){
      if(!window.matchMedia('(hover: hover)').matches)return;
      clearTimeout(closing);if(pop.hidden)button.click();
    });
    cell.addEventListener('mouseleave',function(){
      if(!window.matchMedia('(hover: hover)').matches)return;
      closing=setTimeout(function(){pop.hidden=true;button.setAttribute('aria-expanded','false');},250);
    });
    return true;
  }

  function start(){
    tips();
    var timer=null;
    if(window.MutationObserver)new MutationObserver(function(){
      if(timer)return;
      timer=setTimeout(function(){timer=null;tips();},200);
    }).observe(document.body,{childList:true,subtree:true});
    if(!document.body.classList.contains('type-detail'))return;
    var tries=0;
    (function run(){
      if(document.querySelector('table.ps-blok-rows')){setTimeout(function(){product();tips();},300);return;}
      if(++tries<20)setTimeout(run,250);
    })();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Produktová stránka na mobile (Martin 22. 12. 2026): menšia fotka, aby bolo vidno „Do košíka“ bez posúvania,
   a parametre rovno pod popisom namiesto schovanej záložky za tlačidlom ≡. Počítač sa nemení. */
(function(){
  var CSS=[
    '@media (max-width:767px){',
    'html body.type-detail .p-image-wrapper .p-image,html body.type-detail .p-image-wrapper .p-image .p-main-image{height:190px!important;min-height:0!important;max-height:190px!important}',
    'html body.type-detail .p-image-wrapper .p-image .p-main-image{display:flex!important;align-items:center;justify-content:center}',
    'html body.type-detail .p-image-wrapper .p-image .p-main-image>img{max-height:180px!important;max-width:100%!important;width:auto!important;height:auto!important;margin:0 auto}',
    'html body.type-detail .p-image-wrapper{min-height:0!important;height:auto!important;margin-bottom:0!important}',
    'html body.type-detail .p-image-wrapper .p-image{padding-bottom:0!important}',
    'html body.type-detail .p-image-wrapper:has(.p-thumbnails-wrapper) .p-image,html body.type-detail .p-image-wrapper:has(.p-thumbnails-wrapper) .p-image .p-main-image{height:160px!important;max-height:160px!important}',
    'html body.type-detail .p-image-wrapper:has(.p-thumbnails-wrapper) .p-image .p-main-image>img{max-height:152px!important}',
    'html body.type-detail .p-image-wrapper>.row{margin-top:0!important;margin-bottom:0!important;min-height:0!important;height:auto!important}',
    'html body.type-detail .p-image-wrapper .p-thumbnails-wrapper{height:auto!important;min-height:0!important;margin:0!important;padding:0 10px!important}',
    'html body.type-detail .p-image-wrapper .p-thumbnails,html body.type-detail .p-image-wrapper .p-thumbnails-inner{height:46px!important;min-height:0!important;margin-bottom:0!important}',
    'html body.type-detail .p-image-wrapper .p-thumbnail{height:46px!important;width:46px!important;min-height:0!important}',
    'html body.type-detail .p-image-wrapper .p-thumbnail img{max-height:42px!important;max-width:42px!important}',
    'html body.type-detail .ps-par.ps-par-short tr:nth-child(n+11){display:none!important}',
    'html body.type-detail .ps-par-more{display:block;width:100%;margin:10px 0 0;padding:11px;border:1px solid #cfd8d5;border-radius:10px;background:#fff;color:#167450;font-weight:600;font-size:14px;cursor:pointer}',
    'html.ps-par body.type-detail .shp-tabs-row{display:none!important}',
    'html body.type-detail .ps-par-h{font-size:22px;line-height:28px;font-weight:700;text-align:center;margin:24px 0 8px}',
    'html body.type-detail .ps-par table,html body.type-detail .ps-par tbody{display:block!important;width:100%!important;max-width:100%!important;margin:0!important;border:0!important}',
    'html body.type-detail .ps-par tr{display:flex!important;justify-content:space-between;gap:12px;width:100%!important;background:none!important;border-bottom:1px solid #e3e8ea}',
    'html body.type-detail .ps-par th,html body.type-detail .ps-par td{display:block!important;width:auto!important;padding:9px 4px!important;border:0!important;background:none!important;font-size:14px!important;line-height:20px!important;white-space:normal!important}',
    'html body.type-detail .ps-par th{flex:0 1 45%;text-align:left!important;font-weight:400!important;color:#5a6a6e}',
    'html body.type-detail .ps-par td{flex:0 1 55%;text-align:right!important;overflow-wrap:anywhere}',
    'html body.type-detail .ps-par th::before,html body.type-detail .ps-par th::after,html body.type-detail .ps-par th *::before,html body.type-detail .ps-par th *::after,html body.type-detail .ps-par td::before,html body.type-detail .ps-par td::after{display:none!important}',
    '}'
  ].join('\n');
  var style=document.createElement('style');style.textContent=CSS;document.head.appendChild(style);

  function params(){
    if(!document.body.classList.contains('type-detail')||!window.matchMedia('(max-width:767px)').matches)return;
    var desc=document.querySelector('#description');
    var table=document.querySelector('.tab-content table.detail-parameters:not(.shipping-options-layout),table.detail-parameters:not(.shipping-options-layout)');
    if(!desc||!table||desc.contains(table)||desc.querySelector('.ps-par'))return;
    /* záložky skrývame len vtedy, keď sú to Popis a Parametre; inak by sa stratil obsah (diskusia, súbory…) */
    var other=[].some.call(document.querySelectorAll('.shp-tabs a.shp-tab-link'),function(a){return !/^\s*(Popis|Parametre)\s*$/.test(a.textContent);});
    if(other)return;
    var copy=table.cloneNode(true),seen={},rows=[].slice.call(copy.querySelectorAll('tr')).reverse();
    rows.forEach(function(r){
      var th=r.querySelector('th'),k=th?th.textContent.replace(/[\s:?]+/g,' ').trim():'';
      if(!k||/^(Kategória|EAN|Značka)/i.test(k)||seen[k])r.parentNode.removeChild(r);
      else seen[k]=1;
    });
    [].forEach.call(copy.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
    if(!copy.querySelector('tr'))return;
    var box=document.createElement('div');box.className='ps-par';
    box.innerHTML='<h2 class="ps-par-h">Parametre</h2>';
    box.appendChild(copy);
    var head=document.createElement('h2');head.className='ps-par-h';head.textContent='Popis';
    desc.insertBefore(head,desc.firstChild);
    var total=copy.querySelectorAll('tr').length;
    if(total>12){
      box.className+=' ps-par-short';
      var more=document.createElement('button');
      more.type='button';more.className='ps-par-more';more.textContent='Zobraziť všetky parametre ('+total+')';
      more.addEventListener('click',function(){box.classList.remove('ps-par-short');box.removeChild(more);});
      box.appendChild(more);
    }
    var help=desc.querySelector(':scope>.ps-exp');
    if(help)desc.insertBefore(box,help);else desc.appendChild(box);
    document.documentElement.classList.add('ps-par');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',params);else params();
})();

