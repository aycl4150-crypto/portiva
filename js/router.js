// GitHub Pages serves one folder per URL. The app keeps a single, stable shell.
function pvUnique(){
 if(crypto.randomUUID)return crypto.randomUUID();
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
}
window.pvRoute=(()=>{
 const $=pmBy,root=new URL(document.baseURI);
 let referral=new URL(location.href).searchParams.get('ref')?.toUpperCase();
 const titles={'portiva-magazasi':['PORTIVA Mağazası','PORTIVA Store'],hesabim:['Hesabım','My account'],
  '':['Ana sayfa','Home'],'siparis-olustur':['Sipariş oluştur','New order'],urun:['Ürün talebi','Product request'],
  sepetim:['Sepetim','My cart'],teslimat:['Teslimat bilgileri','Delivery details'],basarili:['Talebin alındı','Request received'],
  'siparis-takip':['Sipariş takibi','Track order'],'siparis-detayi':['Sipariş detayı','Order details'],odeme:['Ödeme','Payment'],
  giris:['Giriş yap','Log in'],kayit:['Kayıt ol','Sign up'],profil:['Profilim','My profile'],siparislerim:['Siparişlerim','My orders'],
  'siparis-bagla':['Sipariş bağla','Link order'],
  'bildirim-merkezi':['Bildirim Merkezi','Notifications'],kuponlarim:['Kuponlarım','My coupons'],'destek-merkezi':['Destek Merkezi','Support'],'veri-tasarrufu':['Uygulama Ayarları','App settings']
 };
 const english={"portiva-magazasi":"crew-store","siparis-olustur": "create-order", "urun": "product", "sepetim": "cart", "teslimat": "delivery", "basarili": "success", "siparis-takip": "track-order", "siparis-detayi": "order-details", "odeme": "payment", "giris": "login", "kayit": "register", "profil": "profile", "siparislerim": "orders", "siparis-bagla": "link-order", "hesabim": "account", "bildirim-merkezi":"notifications", "kuponlarim":"coupons", "destek-merkezi":"support", "veri-tasarrufu":"data-saver", "": ""};
 const enCats=['electronics','clothing','personal-essentials','technical-supplies','food-and-drinks','other'];
 const cats=['elektronik','giyim','kisisel-ihtiyaclar','teknik-malzemeler','yiyecek-icecek','diger'];
 const names=Object.keys(fields),members=['hesabim','profil','siparislerim','siparis-bagla','bildirim-merkezi','kuponlarim','destek-merkezi','veri-tasarrufu'],auth=['giris','kayit'];
 const ns='pvRoute:'+root.pathname;
 const get=k=>{try{return JSON.parse(sessionStorage.getItem(ns+k))}catch{return null}};
 const set=(k,v)=>{try{sessionStorage.setItem(ns+k,JSON.stringify(v))}catch{}};
 const identity=()=>shipAccountUser?.id||'guest';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const block=id=>$(id).style.display==='block';
 let current=null,ready=false,opening=false,queued=false,replace=false,seq=0,anim=null;
 let offsets=get('positions')||{},privateData=get('views')||{};
 function clearPrivate(){window.pvSuccessPhone='';privateData={};set('views',{})}
 function screen(){
  if(block('crewStore'))return 'portiva-magazasi';
  if(block('shipAccount'))return !shipAccountUser?(shipAccountMode==='register'?'kayit':'giris'):window.pvHubPage?.page()||(window.pvOverview?'hesabim':null)||(pvProfileActive?'profil':pmBinding?'siparis-bagla':'siparislerim');
  if(block('tracking'))return $('shipDemoPayOverlay').style.display==='flex'?'odeme':pmDetail&&currentShipShopOffer?'siparis-detayi':'siparis-takip';
  for(const [id,page] of Object.entries({categories:'siparis-olustur',requestForm:'urun',cartSection:'sepetim',checkoutSection:'teslimat',success:'basarili'}))if(block(id))return page;
  return '';
 }
 function title(){
  if(!current)return;
  const label=titles[current.page]?.[shipLang==='en'?1:0];
  const t=current.page?label+' | PORTIVA':(shipLang==='en'?'PORTIVA | Shopping for seafarers':'PORTIVA | Denizcilerin Alışveriş Noktası');
  if(document.title!==t)document.title=t;
 }
 function url(page){
  const en=shipLang==='en', path=en?'en/'+(english[page]?english[page]+'/':''):page?page+'/':'./';
  const u=new URL(path,root);
  if(page==='urun')u.searchParams.set(en?'category':'kategori',(en?enCats:cats)[names.indexOf(selectedCategory)]);
  return u;
 }
 function remember(){
  if(current&&!opening){offsets[current.key]=Math.round(scrollY);set('positions',offsets)}
 }
 function identify(){
  const p=location.pathname.slice(root.pathname.length).replace(/(?:index\.html)?\/?$/,'').replace(/\/$/,'');
  if(p==='en'||p.startsWith('en/')){
   const part=p.slice(3);
   return Object.keys(english).find(k=>english[k]===part)||'';
  }
  return Object.hasOwn(titles,p)?p:'';
 }
 function rememberView(){
  if(!current||opening&&ready&&current.page!==screen())return;
  let data;
  if(['siparis-detayi','odeme'].includes(current.page)&&currentShipShopOffer){
   const {request_no,phone}=currentShipShopOffer;
   data={request_no,phone,list:pmFromList,choice:prPayment?.id};
  }else if(current.page==='basarili'){
   data={phone:window.pvSuccessPhone,no:$('successRequestNo').textContent,types:Number($('successSummary').dataset.types),units:Number($('successSummary').dataset.units),summary:$('successSummary').innerText};
  }
  if(data){
   privateData[current.key]={...data,owner:identity()};
   set('views',privateData);
  }
 }
 function enter(page,back=false){
  if(reduced.matches||anim||page==='odeme')return;
  const node=members.includes(page)?document.querySelector('.pm-space'):$('home').closest('main');
  node?.animate?.([{opacity:0,transform:'translateX('+(back?-8:8)+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,.68,.35,1)'});
 }
 function commit(force){
  const page=screen(),next=url(page),old=current?.page;
  const path=next.pathname+next.search;
  if(current?.path===path&&!force){title();return}
  if(!force&&page==='siparis-takip'&&pmFromList&&$('trackingButton').disabled)return;
  if(!force&&old==='odeme'&&page==='siparis-detayi'&&current.previous==='siparis-detayi'){
   history.back();return;
  }
  const swap=force||replace||!current||old==='odeme'||(auth.includes(old)&&(auth.includes(page)||members.includes(page)))||(members.includes(old)&&auth.includes(page))||page==='basarili';
  const state={pv:true,page,path,previous:swap?current?.previous:old,index:(current?.index||0)+(swap?0:1),key:swap&&current?current.key:pvUnique()};
  history[swap?'replaceState':'pushState'](state,'',next);
  current=state;rememberView();title();
  if(!force&&!(auth.includes(old)&&auth.includes(page))&&old!=='odeme')enter(page);
 }
 function schedule(replaceOnly=false){
  if(!ready||opening)return;
  replace||=replaceOnly===true;
  if(queued)return;
  queued=true;
  queueMicrotask(()=>{queued=false;if(!opening)commit(false);replace=false});
 }
 function leaving(){
  if(!ready)return;
  remember();pvDraft.flush();schedule();
 }
 async function restore(page,state,back){
  const turn=++seq;
  opening=true;
  const data=privateData[state?.key];
  current=state?.pv?state:null;
  const y=offsets[current?.key]||0;
  const valid=data&&data.owner===identity();
  try{
   if($('pfCrop').open)$('pfCrop').close();
   closeShipDemoPayment();
   if(members.includes(page)&&!shipAccountUser)page='giris';
   if(auth.includes(page)&&shipAccountUser)page='hesabim';
   switch(page){
    case 'siparis-olustur':showCategories();break;
    case 'urun':{
     const q=new URLSearchParams(location.search),c=names[enCats.indexOf(q.get('category'))]||names[cats.indexOf(q.get('kategori'))];
     if(c)selectCategory(c);else showCategories();break;
    }
    case 'sepetim':showCart();break;
    case 'teslimat':showCheckout();break;
    case 'basarili':
     if(!valid||!data.no){showTracking();break}
     hideAll();window.pvSuccessPhone=data.phone||'';$('success').style.display='block';$('successRequestNo').textContent=data.no;
     if(Number.isSafeInteger(data.types)&&Number.isSafeInteger(data.units))pvShowSummary(data.types,data.units);
     else $('successSummary').innerText=data.summary;
     $('copyFeedback').textContent='';break;
    case 'bildirim-merkezi':case 'kuponlarim':case 'destek-merkezi':case 'veri-tasarrufu':window.pvHubPage.restore(page);break;
    case 'portiva-magazasi':pvCrew.show();break;
    case 'hesabim':pvAccountHome();break;
    case 'profil':pvOpenProfile();break;
    case 'siparislerim':showShipAccount(true);break;
    case 'siparis-bagla':showShipAccount(true);pmSwitch(true);break;
    case 'giris':case 'kayit':showShipAccount();shipAuthMode(page==='kayit'?'register':'login');
     if(page==='kayit'&&/^[A-F0-9]{10}$/.test(referral||'')){
      $('prHasCode').checked=true;$('prCode').value=referral;referral=null;pvRefSync(true);pvSizeAuth();
     }break;
    case 'siparis-takip':showTracking();break;
    case 'odeme':case 'siparis-detayi':{
     showTracking();
     if(!valid||!data.request_no)break;
     pmFromList=data.list;
     const legacy=$('trackingNumberLegacy');
     legacy.checked=!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(data.request_no);
     legacy.dispatchEvent(new Event('change'));
     $('trackingNumber').value=data.request_no;$('trackingPhone').value=data.phone;
     await window.pvLookup();
     if(turn!==seq)return;
     if((page==='odeme'||data.choice)&&currentShipShopOffer){
      await window.pvPayLoading;
      if(turn!==seq)return;
      const sel=document.querySelector('.prPick select');
      if(data.choice&&sel&&[...sel.options].some(o=>o.value===data.choice)){
       sel.value=data.choice;document.querySelector('.prPick button').click();
      }
      if(prPayment?.preview)await prPayment.preview;
     if(turn!==seq)return;
     if(page==='odeme'&&prPayment&&(!data.choice||prPayment.id===data.choice))showShipDemoPayment();
     }
     break;
    }
    default:showHome();
   }
   if(turn!==seq)return;
   commit(true);
   const key=current.key;
   requestAnimationFrame(()=>{
    if(current?.key!==key||turn!==seq)return;
    scrollTo(0,y);
    if(y&&page==='siparislerim'&&pmLoading){
     const obs=new MutationObserver(()=>{if(!pmLoading){obs.disconnect();if(current?.key===key)scrollTo(0,y)}});
     obs.observe($('shipOrders'),{childList:true});setTimeout(()=>obs.disconnect(),6000);
    }
   });
   if(ready)enter(page,back);
  }finally{if(turn===seq)opening=false}
 }
 function busy(){
  document.body.classList.toggle('pv-busy',!!(pmLoading&&block('shipAccount')||$('trackingButton').disabled&&block('tracking')||$('checkoutButton').disabled));
 }
 async function start(){
  let session;
  try{session=await supabaseClient.auth.getSession?.()}catch(e){console.warn('Oturum okunamadı',e)}
  if(session?.data?.session?.user&&!shipAccountUser){shipAccountUser=session.data.session.user;shipAccountRender()}
  await pvDraft.start();
  const state=history.state;
  await restore(identify(),state,false);
  ready=true;
  const splash=$('pvLoader');
  document.body.classList.remove('pv-start');
  splash.style.pointerEvents='none';
  if(reduced.matches||!splash.animate||document.hidden)splash.remove();
  else{
   const fade=splash.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-in-out',fill:'forwards'});
   fade.onfinish=fade.oncancel=()=>splash.remove();
  }
  pvSizeAuth();window.pvSync?.();
  const resizeHeader=()=>document.documentElement.style.setProperty('--pv-head',$('pageTop').offsetHeight+'px');
  resizeHeader();new ResizeObserver(resizeHeader).observe($('pageTop'));
  const observer=new MutationObserver(busy);
  for(const id of ['trackingButton','checkoutButton','shipAccount','tracking','shipOrders'])observer.observe($(id),{attributes:true,attributeFilter:['disabled','style'],childList:true});
  busy();
 }
 addEventListener('scroll',()=>{if(!opening&&current)offsets[current.key]=scrollY},{passive:true});
 addEventListener('pagehide',()=>{remember();rememberView()});
 addEventListener('popstate',e=>{
  if(!ready||location.hash)return;
  if(document.body.classList.contains('pv-sending')){
   history.pushState(current,'',current.path);return;
  }
  anim?.skipTransition?.();
  const back=(e.state?.index||0)<(current?.index||0);
  if(current?.page==='odeme'&&e.state?.page==='siparis-detayi'&&pmDetail&&currentShipShopOffer){
   current=e.state;$('shipDemoPayOverlay').style.display='none';rememberView();title();return;
  }
  restore(identify(),e.state,back);
 });
 // The shared header and account sidebar are excluded from the moving region.
 document.addEventListener('click',e=>{
  if(!ready||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const button=e.target.closest('[onclick]');
  const source=button?.getAttribute('onclick')||'';
  if(!/^(showCart|showCategories|showHome|showCheckout|selectCategory|pvBackFromProduct|pvEdit|pvOpenProfile|showShipAccount|pmSwitch|pvOrderNavigation|showTracking|pvGo)\(/.test(source))return;
  if(opening){++seq;opening=false}
  if(source.startsWith("pvGo(")){anim?.skipTransition?.();return;}
  if(!document.startViewTransition||reduced.matches||!button.onclick)return;
  const partial=members.includes(current.page)&&/^(pmSwitch|pvOpenProfile)/.test(source);
  const node=document.querySelector(partial?'.pm-space':'main');
  const backwards=button.matches('.back-button,#pvReturn')||source.startsWith('showHome');
  e.preventDefault();e.stopImmediatePropagation();
  const click=button.onclick;
  anim?.skipTransition();
  document.documentElement.classList.toggle('pv-reverse',backwards);
  document.querySelectorAll('[style*="view-transition-name"]').forEach(n=>n.style.viewTransitionName='');
  node.style.viewTransitionName='pvcontent';
  const header=$('pageTop');header.style.viewTransitionName='pvheader';
  const vt=document.startViewTransition(()=>{if(anim===vt&&button.isConnected)click.call(button,e)});
  anim=vt;
  vt.ready.catch(()=>{});
  const cleanup=()=>{if(anim===vt){node.style.viewTransitionName='';header.style.viewTransitionName='';anim=null}};
  vt.finished.then(cleanup,cleanup);
 },true);
 return {start,leaving,schedule,title,clearPrivate,rememberView,remember};
})();
