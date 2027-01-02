// Mount trusted local templates once. Subsequent navigation never fetches the shell.
(async()=>{
 const zoom=document.createElement('script');zoom.src='js/pv-zoom.js?v=px1';zoom.async=false;document.head.append(zoom);
 if(localStorage.pvLite==='1')document.documentElement.classList.add('mb-lite');
 const ui=document.createElement('link');ui.rel='stylesheet';ui.href='assets/refine.css?v=pv26d';document.head.append(ui);const ops=ui.cloneNode();ops.href='assets/pv-ops.css?v=case3';document.head.append(ops);
 const inboxStyle=document.createElement('link');inboxStyle.rel='stylesheet';inboxStyle.href='assets/inbox.css?v=nc1';document.head.append(inboxStyle);
 const ms=inboxStyle.cloneNode();ms.href='assets/member.css?v=mb2';document.head.append(ms);
 const shop=ms.cloneNode();shop.href='assets/shopping.css?v=shop2';document.head.append(shop);
 const clothing=shop.cloneNode();clothing.href='assets/wear.css?v=voyage3';document.head.append(clothing);
 const plus=shop.cloneNode();plus.href='assets/portiva-plus.css?v=fix3';document.head.append(plus);
 const vf=shop.cloneNode();vf.href='assets/voyage-fix.css?v=3';document.head.append(vf);
 const sheet=shop.cloneNode();sheet.href='assets/pv-product.css?v=482';document.head.append(sheet);
 const theme=shop.cloneNode();theme.href='assets/pv47.css?v=47';document.head.append(theme);
 const cards49=shop.cloneNode();cards49.href='assets/cards49.css?v=49';document.head.append(cards49);
 const pages=['cerceve',...["giris", "profil", "siparislerim", "siparis-bagla", "odeme", "ana", "siparis-olustur", "urun", "sepetim", "teslimat", "basarili", "siparis-takip", "hesabim"]], scripts=["portiva-config.js", "vendor/supabase.js", "js/phone-setup.js", "js/payment-status.js", "js/backend.js", "js/wear.js?v=fix3", "js/product-images.js?v=voyage3", "js/catalog.js?v=fix3", "js/cart.js?v=fix3", "js/pv-value.js","js/quote-diff.js?v=9","js/pv-product.js?v=e91","js/offers.js?v=px1", "js/cards49.js","js/payment.js?v=e91", "js/tracking.js?v=e91", "js/account.js?v=fix3", "js/profile.js?v=fix3", "js/referral.js?v=fix3", "js/auth.js?v=fix3", "js/languages.js", "js/orders.js?v=fix3", "js/storefront.js?v=fix3", "js/names.js", "js/password.js", "js/confirmation.js", "js/sync.js?v=fix3", "js/drafts.js?v=fix3", "js/inbox.js?v=fix3","js/member.js?v=fix3","js/hub.js?v=fix3","js/crew.js?v=e91","js/pv-ops.js?v=case3","js/shopping.js?v=fix3","js/portiva-plus.js?v=zoom2","js/router.js?v=e91"];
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
  scripts.forEach((src,i)=>{if(src.startsWith('js/')) scripts[i]=src.split('?')[0]+(/(cards49|payment|payment-status)\.js/.test(src)?'?v=49':'?v=47')});
  for(const src of scripts){
   const link=document.createElement('link');link.rel='preload';link.as='script';link.href=src;document.head.append(link);
  }
  const locales=Promise.all(['tr','en'].map(async lang=>{
   const res=await fetch('locales/'+lang+'.json?v=47',{signal:AbortSignal.timeout?.(20000)});
   if(!res.ok)throw Error(lang);
   return res.json();
  }));
  const [strings,templates]=await Promise.all([locales,Promise.all(pages.map(async key=>{
   const res=await fetch('pages/'+key+'.html?v=47',{signal:AbortSignal.timeout?.(20000)});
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
