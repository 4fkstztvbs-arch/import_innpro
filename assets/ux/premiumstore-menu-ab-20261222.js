/* PremiumStore – mobilné menu po A/B teste, 2026-12-22.
   Test (22. 10. – 22. 12.) skončil: Martin rozhodol zapnúť spodnú lištu (variant B) všetkým.
   Uložený variant z testu sa ignoruje. Ostáva meranie udalostí pmb_* v GA4 a tag menu_variant v Clarity.
   ?pmb_ab=A na vlastnom zariadení ukáže pôvodné menu (len na to jedno načítanie, bez udalostí).
   Návrat na pôvodné menu pre všetkých: v tomto súbore zmeniť VARIANT na 'A'. */
(function(){
  if(window.__pmbAb)return;window.__pmbAb=1;

  var VARIANT='B';
  var MOBILE=window.matchMedia&&window.matchMedia('(max-width:767px)').matches;
  if(!MOBILE)return;

  var q=(location.search.match(/[?&]pmb_ab=([^&]*)/)||[])[1];
  var internal=q==='A'||q==='B';
  var v=internal?q:VARIANT;
  window.__pmbVariant=v;
  document.documentElement.setAttribute('data-menu-variant',v);

  /* ===== meranie ===== */
  window.dataLayer=window.dataLayer||[];
  function g(){window.dataLayer.push(arguments);}
  var last={};
  function send(name,p){
    if(internal)return;
    var n=Date.now();if(last[name]&&n-last[name]<500)return;last[name]=n;   /* ps-menu-trigger vyvolá aj druhý klik na natívne tlačidlo */
    p=p||{};p.menu_variant=v;p.send_to='GA4';   /* skupina GA4 (G-D0V10RN09V), nie Google Ads */
    try{(typeof window.gtag==='function'?window.gtag:g)('event',name,p);}catch(e){}
  }
  function tagClarity(){try{if(typeof window.clarity==='function'){window.clarity('set','menu_variant',v);}}catch(e){}}
  tagClarity();window.addEventListener('load',tagClarity);

  if(!internal){
    try{(typeof window.gtag==='function'?window.gtag:g)('set','user_properties',{menu_variant:v});}catch(e){}
  }

  function txt(el){return ((el&&(el.textContent||el.getAttribute('aria-label')))||'').replace(/\s+/g,' ').trim().slice(0,60);}

  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var c;
    if((c=t.closest('#pmb-bar [data-k]'))){
      var k=c.getAttribute('data-k');
      if((k==='menu'||k==='search')&&c.classList.contains('on')&&document.getElementById('pmb-sheet').classList.contains('open'))return;   /* zatvorenie panela nie je otvorenie */
      send(k==='menu'?'pmb_menu_open':k==='search'?'pmb_search_open':k==='cart'?'pmb_cart_click':k==='home'?'pmb_home_click':'pmb_account_click');
      return;
    }
    if(t.closest('#pmb-sheet')){
      if((c=t.closest('.searchWhisperer a')))return send('pmb_search_result_click',{item_name:txt(c)});
      if((c=t.closest('.pmb-subs a, .pmb-cat')))return send('pmb_category_click',{item_name:txt(c),link_url:(c.getAttribute('href')||'').slice(0,120)});
      if((c=t.closest('.pmb-chip, .pmb-rec')))return send('pmb_search_chip_click',{item_name:txt(c)});
      if((c=t.closest('a[href]')))return send('pmb_category_click',{item_name:txt(c),link_url:(c.getAttribute('href')||'').slice(0,120)});
      return;
    }
    /* pôvodné menu (a spoločné prvky) */
    var bc=document.body.classList;
    if(t.closest('.ps-menu-trigger, a.toggle-window[data-target="navigation"]'))return bc.contains('navigation-window-visible')?0:send('pmb_menu_open');
    if(t.closest('a.toggle-window[data-target="search"]'))return bc.contains('search-window-visible')?0:send('pmb_search_open');
    if(t.closest('a.cart-count'))return send('pmb_cart_click');
    if((c=t.closest('.searchWhisperer a')))return send('pmb_search_result_click',{item_name:txt(c)});
    if((c=t.closest('#navigation a[href]:not([href="#"])')))return send('pmb_category_click',{item_name:txt(c),link_url:(c.getAttribute('href')||'').slice(0,120)});
  },true);

  document.addEventListener('submit',function(e){
    var f=e.target;if(!f||!f.matches||!f.matches('form.search-form, #pmb-sheet form'))return;
    var i=f.querySelector('input[name="string"], .js-search-input');
    send('pmb_search_submit',{search_term:((i&&i.value)||'').trim().slice(0,80)});
  },true);
})();
