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
    ,{id:'blok-20261222',split:0.5}  /* B: jednoduchší blok okolo tlačidla Do košíka */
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

/* Test blok-20261222: vetva B má pokojnejší blok okolo tlačidla Do košíka (návrh schválil Martin 22. 12. 2026).
   Dostupnosť a Doprava sú dva zarovnané riadky, cena je väčšia, pod tlačidlom ostávajú garancia, vrátenie a predajňa,
   box „Potrebujete poradiť?“ je pod popisom. Ak na stránke chýba riadok dostupnosti alebo dopravy, nemení sa nič. */
(function(){
  var ID='blok-20261222';
  if(!window.__psExpVariants||window.__psExpVariants[ID]!=='B')return;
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
