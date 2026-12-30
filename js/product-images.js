/* PORTIVA · product previews. Optional approved WooCommerce Store API origins only.
   Configure with supplier permission. Never put credentials in this file. */
window.pvPictures=(()=>{
 'use strict';
 const stores=[]; // e.g. [{origin:'https://store.example',images:['https://cdn.example']}]
 const {t,clean,normalize,data}=pvWear;
 const brandSku=['cap','beanie','mask','keys','shirt','flask','bag','neck'];
 const cats=['Elektronik','Giyim','Kişisel İhtiyaçlar','Teknik Malzemeler','Yiyecek ve İçecek','Diğer'];
 const shelf=[
  [0,/\b(power ?bank|tasinabilir sarj cihazi)\b/],[0,/\b(airpods|earbuds|kablosuz kulaklik)\b/],
  [2,/\b(termos|flask|thermos)\b/],[1,/\b(gunes gozlugu|sunglasses)\b/],
  [3,/\b(multimetre|multimeter|voltmetre)\b/],[0,/\b(hoparlor|speaker)\b/],
  [1,/\b(sirt cantasi|backpack)\b/],[2,/\b(tiras makinesi|shaver)\b/],
  [0,/\bssd\b/],[0,/\b(projeksiyon|projektor|projector)\b/],[0,/\b(sarj aleti|sarj adaptoru|charger)\b/],
  [5,/\b(kitap|book|roman)\b/],[0,/\b(tv box|medya oynatici|media player)\b/]
 ];
 function productLink(item){
  try{
   const raw=(item.description||'').split('\n')[0].trim();
   const url=new URL(/^www\./i.test(raw)?'https://'+raw:raw);
   if(/^https?:$/.test(url.protocol)&&!url.username&&!url.password)return url;
  }catch{}
 }
 // Tone only local catalogue photographs. Read once on load and leave alpha, trim and surroundings intact.
 const masters=new Set([4,6,7,8,66,68,69,100,101]);
 const uppers=new Set([12,27,28,44,45,54,55,57,58,59,60]);
 const leather=new Set([0,1,13,16,42,54,55,56,57,64,65,90,91,92]);
 const stripes=new Set([33,36,37,39]);
 const fixed=new Set([3,13,22,30,41,43,47,48,49,50,51,52,53,76,77,78,79,80,81,82,83,84,85,86,87,88,89,93,95,96,99]);
 function tonePlan(pick,item){
  const n=pick.index;
  if(pick.guided&&n!=null&&!item.photo_path&&!item.photo&&!item.offer_image_url){
   const dye=pvWear.shade(item.color);if(dye)return {idx:n,hex:dye[2].slice(1),src:pick.src};
  }
  if(n==null||item.category!=='Giyim'||item.photo_path||item.photo||item.offer_image_url||fixed.has(n))return;
  const dye=pvWear.shade(item.color);
  if(n===12&&(!dye||dye[2]==='#ffffff'))return;
  const extra=pvWear.parseChoices(pvWear.data(item).extra);
  const idx=n===5?4:n===12?28:n===69&&extra.hood!=='Kapüşonlu'?100:n===8&&extra.sleeves==='Kısa'?101:n;
  if(!dye&&!masters.has(idx))return;
  return {idx,hex:dye?.[2]?.slice(1)||'',src:masters.has(idx)?'assets/tones/'+idx+'.webp':pick.src};
 }
 const seams={
 12:[24,165,48,172,94,174,130,170,180,151,232,133],
 28:[15,151,34,166,64,174,105,176,131,172,174,152,211,148,229,137],
 27:[20,152,49,170,79,175,120,175,196,156,230,143],
 57:[15,174,40,181,97,184,134,180,181,158,246,139],
 54:[12,193,39,201,104,201,149,195,175,179,197,163,244,144],
 44:[19,148,55,155,89,166,120,181,163,182,189,178,222,157,239,158],
 45:[28,174,83,183,123,200,173,204,229,187],
 58:[12,162,44,178,95,188,121,186,161,165,197,151,239,139],
 59:[15,174,47,194,103,201,136,199,162,181,203,164,241,151],
 60:[29,191,66,204,97,208,126,205,159,188,221,168]
 };
 function soleHeight(n,x){
  const points=seams[n===55?54:n];x*=256;
  for(let i=2;i<points.length;i+=2){
   if(points[i]>=x)return points[i-1]+(points[i+1]-points[i-1])*(x-points[i-2])/(points[i]-points[i-2]);
  }
  return points.at(-1);
 }
 function tint(data,w,h,n,hex){
  const cotton=masters.has(n),shoe=uppers.has(n),gloss=leather.has(n),stripe=stripes.has(n);
  const rgb=hex.match(/../g).map(x=>parseInt(x,16));
  const mask=new Uint8ClampedArray(w*h),gray=new Uint8ClampedArray(w*h),hist=new Uint32Array(256);
  let count=0;
  for(let p=0,i=0;p<mask.length;p++,i+=4){
   if(!data[i+3])continue;
   const r=data[i],g=data[i+1],b=data[i+2],lo=Math.min(r,g,b),hi=Math.max(r,g,b);
   const lum=(r*3+g*5+b)>>3,x=(p%w)/w,y=Math.floor(p/w)/h;
   let a=cotton?255:(254-lo)*34;
   if(!cotton&&hi-lo<12&&lum>208)a=Math.min(a,(245-lum)*10);
   if(!cotton&&lum>180&&hi-lo<10&&y>.77)a=Math.min(a,(249-lum)*16);
   if(n>=200&&n<210)a=Math.min(a,(b-r-5)*12,(b-g-2)*16);
   if(n===100&&Math.abs(x-.513)<.006&&y>.1)a=0;
   if(n===101&&y>.18&&Math.hypot(x-.497,y-.201-Math.round((y-.201)/.118)*.118)<.008)a=0;
   if(n===69&&Math.abs(x-.499)<.008&&y>.32)a=0;
   if(n===8&&y>.23&&Math.hypot(x-.504,y-.26-Math.round((y-.26)/.114)*.114)<.0075)a=0;
   if(stripe&&(hi-lo<32&&lum>95))a=0;
   if([36,40,71,26,20,24,25].includes(n)&&hi-lo<32)a=0;
   if(gloss&&lum>140&&hi-lo<25)a=Math.min(a,(194-lum)*5);
   if(shoe){
    // Limit the dyed region to the upper. Preserve soles, hardware and contrast laces.
    const sole=soleHeight(n,x)/256;
    if(y>sole||((n===44||n===45||n===58||n===59)&&hi-lo>46))a=0;
    if([27,28].includes(n)&&lum>142&&hi-lo<20)a=0;
    if([44,45,58,59,60].includes(n)&&lum>196)a=0;
    if(n===57&&hi-lo<38)a=0;
    if([54,55].includes(n)&&hi-lo>45&&y<.43&&x>.66)a=0;
   }
   if(!cotton&&![7,12,22,25,30,39,40,75].includes(n)&&lum>222)a=Math.min(a,(244-lum)*12);
   mask[p]=a;gray[p]=lum;
   if(a>130){hist[lum]++;count++}
  }
  if(!count)return;
  if(n===39||n===40||n===75){
   for(let p=0;p<mask.length;p++){
    if(gray[p]<205||gray[p]>=254)continue;
    if(mask[p-4]&&mask[p+4]&&mask[p-w*4]&&mask[p+w*4])mask[p]=255;
   }
  }
  function quantile(p){let sum=0;for(let k=0;k<256;k++){sum+=hist[k];if(sum>=p*count)return k}return 255}
  const mid=quantile(.57),low=quantile(.09),high=quantile(.96);
  const span=Math.max(18,mid-low),light=Math.max(14,high-mid);
  const lut=new Uint8ClampedArray(768);
  for(let i=0;i<256;i++){
   const delta=i-mid;
   const v=delta<0?delta/span:delta/light;
   for(let j=0;j<3;j++){
    const target=rgb[j];
    const shadow=Math.exp(v*(cotton?.24:gloss?.5:.37));
    const lifted=target+(255-target)*(1-Math.exp(-v*(gloss?.25:.092)))+v*target*.068;
    const result=v<0?target*shadow:lifted;
    lut[i*3+j]=result>244?244+11*(1-Math.exp((244-result)/11)):result;
   }
  }
  for(let p=0;p<mask.length;p++){
   const a=mask[p]/255;if(!a)continue;
   for(let j=0;j<3;j++){
    const i=p*4+j;
    data[i]+=(lut[gray[p]*3+j]-data[i])*a;
   }
  }
 }
 document.addEventListener('load',ev=>{
  const img=ev.target,hex=img.dataset?.pwDye;
  if(!hex||!img.matches?.('img.pw-auto')||!img.isConnected)return;
  const n=Number(img.dataset.pwStyle);
  try{
   const canvas=document.createElement('canvas');
   const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(img,0,0);
   const pic=ctx.getImageData(0,0,w,h);
   tint(pic.data,w,h,n,hex);ctx.putImageData(pic,0,0);
   canvas.className='pw-dyed';canvas.setAttribute('aria-hidden','true');
   img.replaceWith(canvas);
  }catch{img.removeAttribute('data-pw-dye')}
 },true);
 function local(item){
  if(clean(item.brand)==='portiva'){
   const idx=brandSku.indexOf(String(item.model||'').split('-')[0]);
   if(idx>=0)return {src:'assets/crew/'+idx+'.webp'+(idx===7?'?v=2':''),exact:true};
  }
  let slug='';
  try{slug=decodeURIComponent(productLink(item)?.pathname.split('/').filter(Boolean).pop()||'')}catch{}
  const idx=cats.indexOf(item.category);
  const {audience,fabric}=data(item);
  const request=[fabric,item.product_name,item.model].filter(Boolean).join(' ');
  let requested=pvWear.classify(request,audience,item.color);
  const matched=pvWear.matchProduct(item.product_name,item.category);
  if(matched?.id==='o16'||idx===3&&matched&&matched.cat===3&&requested!==48)requested=null;
  const preferences=pvWear.parseChoices(data(item).extra);
  if([6,68,69].includes(requested)){
   const hood=preferences.hood?preferences.hood==='Kapüşonlu':requested===6;
   const zip=preferences.zip?preferences.zip==='Fermuarlı':requested===69;
   requested=zip?69:hood?6:68;
  }
  if(preferences.sleeves&&[4,5,67].includes(requested))requested=preferences.sleeves==='Uzun'?67:4;
  if(preferences.reflect&&[32,33,34,35,36,38,39].includes(requested)){
   const reflective=preferences.reflect==='Reflektörlü';
   requested=requested<35?(reflective?33:32):requested<38?(reflective?36:35):(reflective?39:38);
  }
  // Never override discreet intimate-apparel previews with supplier pictures.
  const privateItem=requested>=78&&requested<=89;
  for(const candidate of [privateItem?'':slug,request]){
   const name=clean(candidate);if(!name)continue;
   const n=candidate===request?requested:pvWear.classify(name,audience,item.color);
   if(n!=null&&(idx===1||idx===5||idx===-1||(idx===3&&n>=32&&n<=53)||
       (idx===0&&[51,93].includes(n))||(idx===2&&n>=78))){
    return {index:n,src:'assets/styles/'+String(n).padStart(2,'0')+'.webp',discreet:privateItem||(n>=78&&n<=89)};
   }
   const product=matched;
   if(product){
    const tintId=['e7','e10','p16','t8','o4','o24','t16','o0','e5','o5'].indexOf(product.id);
    return {guided:true,src:'assets/goods/'+product.id+'.webp',index:tintId<0?null:(tintId>=8?210:200)+tintId};
   }
   const id=shelf.findIndex(([k,re])=>idx===k&&re.test(name));
   if(id!==-1)return {product:id};
  }
  return {};
 }
 const lite=()=>{try{return localStorage.pvLite==='1'}catch{return true}};
 const pool=new Map(),pending=new Map();
 const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const origin=raw=>{try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.origin:''}catch{return ''}};
 const allowed=stores.filter(s=>origin(s.origin)&&origin(s.origin)===s.origin).slice(0,3);
 const compact=s=>String(s||'').replace(/[^\p{L}\p{N} +.-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100);
 function rank(product,item,link){
  const url=productLink({description:product.permalink});
  if(link&&url&&url.origin===link.origin&&url.pathname.replace(/\/$/,'')===link.pathname.replace(/\/$/,''))return 100;
  const words=new Set(clean(product.name).split(' '));
  const matches=v=>clean(v).split(' ').every(k=>words.has(k));
  if(!matches(item.product_name))return -1;
  const {audience,fit}=data(item);
  if((audience==='Erkek'&&words.has('kadin'))||(audience==='Kadın'&&words.has('erkek')))return -1;
  if(['Erkek','Kadın','Unisex'].includes(audience)&&words.has('cocuk'))return -1;
  if(item.brand&& !matches(item.brand))return -1;
  if(item.model&& !matches(item.model))return -1;
  return [audience,item.color,fit].reduce((n,v)=>n+Number(Boolean(v&&matches(v))),0);
 }
 async function lookup(item){
  const link=productLink(item),exact=allowed.find(s=>s.origin===link?.origin);
  const list=exact?[exact,...allowed.filter(s=>s!==exact)]:allowed;
  for(const store of list){
   if(lite())return;
   const slug=store===exact?link.pathname.split('/').filter(Boolean).pop():'';
   const base=store.origin+'/wp-json/wc/store/v1/products';
   const urls=[slug&&/^[a-z0-9_-]{2,160}$/i.test(slug)&&base+'/'+slug,
    base+'?per_page=12&search='+encodeURIComponent(compact(item.product_name))].filter(Boolean);
   for(const url of urls){
    if(lite())return;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3200);
    try{
     const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
     if(!res.ok||Number(res.headers?.get('Content-Length'))>2000000)continue;
     const results=await res.json();
     const valid=[store.origin,...(store.images||[])];
     const best=[].concat(results).filter(x=>x?.name&&x?.images?.length).slice(0,12)
      .map(x=>({score:rank(x,item,link),src:x.images[0].thumbnail||x.images[0].src}))
      .filter(x=>x.score>=0&&valid.includes(origin(x.src))).sort((a,b)=>b.score-a.score)[0];
     if(best)return best.src;
    }catch{}finally{clearTimeout(timer)}
   }
  }
 }
 function look(item){
  if(!allowed.length||lite()||clean(item.brand)==='portiva'||item.photo||item.photo_path||item.offer_image_url||!item.product_name)return '';
  if(local(item).discreet)return '';
  const key=JSON.stringify([pvWear.query(item),productLink(item)?.origin,productLink(item)?.pathname,item.category]);
  if(pool.has(key))return pool.get(key).id;
  while(pool.size>=180)pool.delete(pool.keys().next().value);
  const id=String(++sequence),entry={id};
  pool.set(key,entry);pending.set(id,entry);
  entry.ready=lookup(item).catch(()=>undefined).then(url=>{entry.url=url;return url});
  if(pending.size>180)pending.delete(pending.keys().next().value);
  return id;
 }
 let sequence=0;
 function attach(node){
  const entry=pending.get(node.dataset.pwLookup);
  if(!entry)return;
  entry.ready.then(url=>{
   if(!url||lite()||!node.isConnected){
    if(node.dataset.pwUnknown)node.querySelector('.pw-caption')?.remove();
    return;
   }
   const image=new Image();image.decoding='async';image.alt='';image.referrerPolicy='no-referrer';
   image.onload=()=>{
    if(!node.isConnected||lite())return;
    node.querySelector('.pw-frame')?.replaceChildren(image);
   };
   image.src=url;
  });
 }
 if(allowed.length)new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(node.matches('[data-pw-lookup]'))attach(node);
   node.querySelectorAll('[data-pw-lookup]').forEach(attach);
  }
 }).observe(document.documentElement,{subtree:true,childList:true});
 function fallback(item){
  return '<span aria-hidden="true" class="pv-photo cat-photo p'+Math.max(0,cats.indexOf(item.category))+'"></span>';
 }
 function html(raw,art){
  const item=normalize(raw);
  if(item.photo)return art||fallback(item);
  const pick=local(item),id=pick.exact?'':look(item),base=art||fallback(item);
  const plan=tonePlan(pick,item);
  const dye=plan?.hex?'data-pw-dye="'+plan.hex+'" data-pw-style="'+plan.idx+'"':'';
  const picture=pick.src?`<img class="pw-auto" loading="lazy" ${dye} src="${plan?.src||pick.src}" alt="" decoding="async" referrerpolicy="no-referrer">`:
    pick.product!=null?`<span aria-hidden="true" class="pv-photo prod-photo p${pick.product}"></span>`:base;
  if(!pick.src&&pick.product==null&&!id)return base;
  return `<span class="pw-preview" data-no-translate ${!pick.src&&pick.product==null?'data-pw-unknown="1"':''} ${id?'data-pw-lookup="'+id+'"':''}><span class="pw-frame">${picture}${pick.src?'<span class="pw-backup" hidden>'+base+'</span>':''}</span>${pick.exact?'':'<span class="pw-caption">'+t('Temsili görsel','Illustration')+'</span>'}</span>`;
 }
 document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.matches?.('.pw-auto'))return;
  const parent=img.closest('.pw-preview'),backup=parent?.querySelector('.pw-backup');
  if(backup){parent.querySelector('.pw-frame').replaceChildren(backup.firstElementChild);parent.querySelector('.pw-caption')?.remove()}
 },true);
 // Keep the most recent order's private uploads in this tab only. Never make the bucket public.
 let last;
 function forget(){
  if(last)for(const row of last.photos)if(row.url)URL.revokeObjectURL(row.url);
  last=undefined;
 }
 function remember(code,items){
  forget();
  try{last={code,photos:items.map(it=>({name:it.product_name,url:it.photo?URL.createObjectURL(it.photo):null}))}}catch{last=undefined}
 }
 function detail(item,index,code){
  if(/^https:\/\//i.test(item.offer_image_url||''))return '';
  const own=code&&code===last?.code&&last.photos[index];
  const art=own?.url&&own.name===item.product_name?`<img src="${escape(own.url)}" alt="">`:html(item);
  return `<div class="pw-detail">${art}</div>`;
 }
 function admin(raw){
  const item=normalize(raw);
  if(/^https:\/\//i.test(item.offer_image_url||''))return `<img src="${escape(item.offer_image_url)}" class="photo" referrerpolicy="no-referrer" alt="Teklif görseli" loading="lazy">`;
  if(item.photo_path)return '';
  return `<div class="pw-admin">${html(item)}</div>`;
 }
 return {html,local,canDye:(pick,item)=>!!tonePlan(pick,item)?.hex||(pick.index===12&&pvWear.shade(item.color)?.[2]==="#ffffff"),detail,admin,remember,forget,look};
})();
