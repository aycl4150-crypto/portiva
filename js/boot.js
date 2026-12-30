// Mount trusted local templates once. Subsequent navigation never fetches the shell.
(async()=>{
 if(localStorage.pvLite==='1')document.documentElement.classList.add('mb-lite');
 const ui=document.createElement('link');ui.rel='stylesheet';ui.href='assets/refine.css?v=pv26d';document.head.append(ui);const ops=ui.cloneNode();ops.href='assets/pv-ops.css?v=case3';document.head.append(ops);
 const inboxStyle=document.createElement('link');inboxStyle.rel='stylesheet';inboxStyle.href='assets/inbox.css?v=nc1';document.head.append(inboxStyle);
 const ms=inboxStyle.cloneNode();ms.href='assets/member.css?v=mb2';document.head.append(ms);
 const shop=ms.cloneNode();shop.href='assets/shopping.css?v=shop2';document.head.append(shop);
 const clothing=shop.cloneNode();clothing.href='assets/wear.css?v=voyage3';document.head.append(clothing);
 const pages=['cerceve',...["giris", "profil", "siparislerim", "siparis-bagla", "odeme", "ana", "siparis-olustur", "urun", "sepetim", "teslimat", "basarili", "siparis-takip", "hesabim"]], scripts=["portiva-config.js", "vendor/supabase.js", "js/phone-setup.js", "js/payment-status.js", "js/backend.js", "js/wear.js?v=voyage3", "js/product-images.js?v=voyage3", "js/catalog.js?v=voyage3", "js/cart.js?v=voyage3", "js/offers.js?v=wear1", "js/payment.js?v=mb2", "js/tracking.js?v=voyage3", "js/account.js?v=mb2", "js/profile.js?v=mb2", "js/referral.js?v=ref24", "js/auth.js?v=wear1", "js/languages.js", "js/orders.js?v=mb2", "js/storefront.js?v=voyage3", "js/names.js", "js/password.js", "js/confirmation.js", "js/sync.js?v=mb2", "js/drafts.js?v=shop2", "js/inbox.js?v=ref24","js/member.js?v=ref24","js/hub.js?v=mb2","js/crew.js?v=wear1","js/pv-ops.js?v=case3","js/shopping.js?v=voyage3","js/router.js?v=mb2"];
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
   const res=await fetch('pages/'+key+'.html?v=shop2',{signal:AbortSignal.timeout?.(20000)});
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
