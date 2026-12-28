// Mount trusted local templates once. Subsequent navigation never fetches the shell.
(async()=>{
 const pages=['cerceve',...["giris", "profil", "siparislerim", "siparis-bagla", "odeme", "ana", "siparis-olustur", "urun", "sepetim", "teslimat", "basarili", "siparis-takip", "hesabim"]], scripts=["portiva-config.js", "vendor/supabase.js", "js/phone-setup.js", "js/payment-status.js", "js/backend.js", "js/catalog.js", "js/cart.js", "js/offers.js", "js/payment.js", "js/tracking.js", "js/account.js", "js/profile.js", "js/referral.js", "js/auth.js", "js/orders.js", "js/languages.js", "js/storefront.js", "js/names.js", "js/password.js", "js/confirmation.js", "js/sync.js", "js/drafts.js", "js/router.js"];
 const loader=document.getElementById('pvLoader');
 window.pvStartError=()=>{
  loader.innerHTML='PORTIVA yüklenemedi. Bağlantını kontrol et. <button type="button">Tekrar dene</button>';
  loader.querySelector('button').onclick=()=>location.reload();
 };
 try{
  for(const src of scripts){
   const link=document.createElement('link');link.rel='preload';link.as='script';link.href=src;document.head.append(link);
  }
  const parts=new Map(await Promise.all(pages.map(async key=>{
   const res=await fetch('pages/'+key+'.html',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(key);
   return [key,await res.text()];
  })));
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
