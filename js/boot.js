// Mount trusted local templates once. Subsequent navigation never fetches the shell.
(async()=>{
 const ui=document.createElement('link');ui.rel='stylesheet';ui.href='assets/refine.css?v=pv26d';document.head.append(ui);const ops=ui.cloneNode();ops.href='assets/pv-ops.css?v=case3';document.head.append(ops);
 const inboxStyle=document.createElement('link');inboxStyle.rel='stylesheet';inboxStyle.href='assets/inbox.css?v=nc1';document.head.append(inboxStyle);
 const pages=['cerceve',...["giris", "profil", "siparislerim", "siparis-bagla", "odeme", "ana", "siparis-olustur", "urun", "sepetim", "teslimat", "basarili", "siparis-takip", "hesabim"]], scripts=["portiva-config.js", "vendor/supabase.js", "js/phone-setup.js", "js/payment-status.js", "js/backend.js", "js/catalog.js?v=extra2", "js/cart.js?v=case3", "js/offers.js", "js/payment.js?v=extra2", "js/tracking.js?v=case3", "js/account.js?v=case3", "js/profile.js", "js/referral.js", "js/auth.js", "js/languages.js", "js/orders.js?v=ops1", "js/storefront.js", "js/names.js", "js/password.js", "js/confirmation.js", "js/sync.js", "js/drafts.js?v=extra2", "js/inbox.js?v=nc1","js/hub.js?v=nc1","js/crew.js?v=gift75","js/pv-ops.js?v=case3","js/router.js?v=pv26d"];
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
   const res=await fetch('locales/'+lang+'.json',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(lang);
   return res.json();
  }));
  const [strings,templates]=await Promise.all([locales,Promise.all(pages.map(async key=>{
   const res=await fetch('pages/'+key+'.html?v=case3',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(key);
   return [key,await res.text()];
  }))]);
  window.pvStrings=strings;
  const parts=new Map(templates);
  function expand(key){
   return parts.get(key).replace(/<template data-page="([a-z-]+)"><\/template>/g,(_,name)=>expand(name));
  }
  document.body.insertAdjacentHTML('beforeend',expand('cerceve'));
  await Promise.all(scripts.map(src=>new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=false;script.src=src;
   script.onload=resolve;script.onerror=reject;document.head.append(script);
  })));
  document.dispatchEvent(new Event('pv-ready'));
  await pvRoute.start();
 }catch(e){console.error(e);window.pvStartError()}
})();
