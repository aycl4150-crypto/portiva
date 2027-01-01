// Mount trusted local templates once. Subsequent navigation never fetches the shell.
(async()=>{
 if(localStorage.pvLite==='1')document.documentElement.classList.add('mb-lite');
 const ui=document.createElement('link');ui.rel='stylesheet';ui.href='assets/refine.css?v=pv26d';document.head.append(ui);const ops=ui.cloneNode();ops.href='assets/pv-ops.css?v=case3';document.head.append(ops);
 const inboxStyle=document.createElement('link');inboxStyle.rel='stylesheet';inboxStyle.href='assets/inbox.css?v=nc1';document.head.append(inboxStyle);
 const ms=inboxStyle.cloneNode();ms.href='assets/member.css?v=mb2';document.head.append(ms);
 const shop=ms.cloneNode();shop.href='assets/shopping.css?v=shop2';document.head.append(shop);
 const clothing=shop.cloneNode();clothing.href='assets/wear.css?v=voyage3';document.head.append(clothing);
 const plus=shop.cloneNode();plus.href='assets/portiva-plus.css?v=p1';document.head.append(plus);
 const pages=['cerceve',...["giris", "profil", "siparislerim", "siparis-bagla", "odeme", "ana", "siparis-olustur", "urun", "sepetim", "teslimat", "basarili", "siparis-takip", "hesabim"]], scripts=["portiva-config.js", "vendor/supabase.js", "js/phone-setup.js", "js/payment-status.js", "js/backend.js", "js/wear.js?v=p1", "js/product-images.js?v=voyage3", "js/catalog.js?v=p1", "js/cart.js?v=p1", "js/offers.js?v=p1", "js/payment.js?v=p1", "js/tracking.js?v=p1", "js/account.js?v=p1", "js/profile.js?v=p1", "js/referral.js?v=p1", "js/auth.js?v=p1", "js/languages.js", "js/orders.js?v=p1", "js/storefront.js?v=p1", "js/names.js", "js/password.js", "js/confirmation.js", "js/sync.js?v=p1", "js/drafts.js?v=p1", "js/inbox.js?v=p1","js/member.js?v=p1","js/hub.js?v=p1","js/crew.js?v=p1","js/pv-ops.js?v=case3","js/shopping.js?v=p1","js/portiva-plus.js?v=p1","js/router.js?v=p1"];
 window.pvEnglishLink=document.documentElement.lang==='en';
 const saved=localStorage.getItem('shipshop_language');
 window.pvInitialLang=window.pvEnglishLink?'en':['tr','en'].includes(saved)?saved:/^tr(-|$)/i.test(navigator.language||'tr')?'tr':'en';
 document.documentElement.lang=window.pvInitialLang;
 const loader=document.getElementById('pvLoader');
 window.pvStartError=()=>{
  loader.innerHTML=window.pvInitialLang==='en'?'Unable to load PORTIVA. Check your connection. <button type="button">Try again</button>':'PORTIVA yüklenemedi. Bağlantını kontrol et. <button type="button">Tekrar dene</button>';
  loader.querySelector('button').onclick=()=>location.reload();
 };
 try{
  for(const src of scripts){
   const link=document.createElement('link');link.rel='preload';link.as='script';link.href=src;document.head.append(link);
  }
  const locales=Promise.all(['tr','en'].map(async lang=>{
   const res=await fetch('locales/'+lang+'.json?v=shop2',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(lang);
   return res.json();
  }));
  const [strings,templates]=await Promise.all([locales,Promise.all(pages.map(async key=>{
   const res=await fetch('pages/'+key+'.html?v=p1',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(key);
   return [key,await res.text()];
  }))]);
  window.pvStrings=strings;
  const parts=new Map(templates);
  function expand(key){
   return parts.get(key).replace(/<template data-page="([a-z-]+)"><\/template>/g,(_,name)=>expand(name));
  }
  const shell=expand('cerceve');
  document.body.insertAdjacentHTML('beforeend',localStorage.pvLite==='1'?shell.replace(/<img\b(?![^>]*\bloading=)/gi,'<img loading="lazy"'):shell);
  await Promise.all(scripts.map(src=>new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=false;script.src=src;
   script.onload=resolve;script.onerror=reject;document.head.append(script);
  })));
  document.dispatchEvent(new Event('pv-ready'));
  await pvRoute.start();
 }catch(e){console.error(e);window.pvStartError()}
})();
