window.pvEditor=(()=>{
 const {parse,detail,unpack,load,safe,h}=pvProduct;
 const sets={'Elektronik':'Model|Renk|Depolama|RAM|Ekran|İşlemci|Batarya','Giyim':'Renk|Beden|Kalıp|Kumaş|Kim için','Teknik Malzemeler':'Model|Ölçü|Malzeme|Güç|Ağırlık','Yiyecek ve İçecek':'Gramaj|Paket|İçerik|Alerjenler','Kişisel İhtiyaçlar':'Tür|Hacim|İçerik|Paket'};
 async function rpc(op,a){const {data,error}=await db.rpc('pv_product_admin',{op,a});if(error)throw Error(error.message);return data}
 async function compress(file){
  if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>5242880)throw Error('JPG, PNG veya WebP seç. Her dosya en fazla 5 MB olabilir.');
  const image=new Image(),src=URL.createObjectURL(file);image.src=src;
  try{
   await image.decode();const c=document.createElement('canvas'),r=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
   c.width=Math.max(1,Math.round(image.naturalWidth*r));c.height=Math.max(1,Math.round(image.naturalHeight*r));
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);
   const out=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.91));
   if(!out||out.size>5242880)throw Error();return out
  }catch{throw Error('Fotoğraf hazırlanamadı. Daha küçük bir görsel dene.')}finally{URL.revokeObjectURL(src)}
 }
 function mount(row,it,order){
  const item=pvWear.normalize(it),category=item.category||'Diğer',parent=row.querySelector('.offer-editor'),note=parent.querySelector('.offer-description'),link=parent.querySelector('.offer-link'),prior=parse(note.value);
  note.value=prior.raw;note.parentElement.firstChild.nodeValue='Teklife özel not';note.placeholder='Yalnızca bu siparişe ait açıklama';
  pvDiff.mount(row,item);
  for(const c of ['.offer-image','.offer-file'])parent.querySelector(c).parentElement.remove();
  parent.querySelector('.offer-preview').remove();
  const shell=document.createElement('div');shell.className='pe';parent.prepend(shell);
  const input=(k,name,max=180,area=false)=>`<label>${name}${area?`<textarea data-f="${k}" rows="3" maxlength="${max}"></textarea>`:`<input data-f="${k}" maxlength="${max}">`}</label>`;
  shell.innerHTML=`<div class="pe-top"><strong>Ürün sunumu</strong><button type="button" data-do="lib">Kütüphaneden al</button></div>
   <div class="pe-lib" hidden><input placeholder="Ürün adına göre ara" aria-label="Kütüphanede ara"><div></div></div>
   <fieldset><div class="pe-duo">${input('brand','Marka',80)}${input('title','Teklif edilen ürünün tam adı *')}</div>
   <small>Talep · ${h(item.product_name)}. Müşteriye gösterilecek tam ürün adını ve doğruladığın özellikleri gir.</small>
   <div class="pe-duo pe-core"></div>
   <div class="pe-top"><strong>Fotoğraflar</strong><span class="pe-num"></span></div>
   <div class="pe-photos"></div>
   <label class="pe-file">＋ Fotoğraf yükle<input type="file" accept="image/jpeg,image/webp,image/png" multiple></label>
   <div class="pe-url"><input type="url" aria-label="Fotoğraf adresi" placeholder="https://… görsel adresi" maxlength="1800"><button type="button" data-do="url">Ekle</button></div>
   <small>İlk fotoğraf kapaktır. En fazla 10 fotoğraf, dosya başına 5 MB. Yalnızca paylaşılabilir ürün bilgisi ve görseli ekle.</small>
   ${input('about','Ürün hakkında',3500,true)}
   <details><summary>${h(category)} · Ürün özellikleri</summary><small>Yalnızca doğruladığın değerleri yaz. İlk dört dolu özellik öne çıkar.</small><div class="pe-spec"></div><button type="button" data-do="spec">＋ Özellik ekle</button></details>
   <details><summary>Kutu, garanti ve iade</summary>${input('condition','Ürün durumu')}${input('box','Kutu içeriği',900,true)}${input('warranty','Garanti',600)}${input('invoice','Fatura')}${input('returns','İade koşulları',900,true)}</details>
   </fieldset><div class="pe-top"><button type="button" data-do="save">Kütüphaneye kaydet</button><button type="button" data-do="preview">Müşteri önizlemesi</button></div><p role="status"></p>`;
  const q=s=>shell.querySelector(s),act=k=>q(`[data-do="${k}"]`),fields=[...shell.querySelectorAll('[data-f]')],spec=q('.pe-spec'),status=q('[role=status]'),url=q('.pe-url input'),lib=q('.pe-lib'),file=q('input[type=file]');
  let photos=[],ready=false,busy=false,last='',id='';
  const change=()=>{row.dispatchEvent(new Event('input',{bubbles:true}))};

  function add(k='',v=''){
   const l=document.createElement('div');l.innerHTML=`<input aria-label="Özellik" placeholder="Özellik" maxlength="60" value="${h(k)}"><input aria-label="Teklif edilen değer" placeholder="Değer" maxlength="240" value="${h(v)}"><button type="button" aria-label="Özelliği sil">×</button>`;
   l.lastChild.onclick=()=>{l.remove();change()};spec.append(l)
  }
  const core=q('.pe-core');
  function coreField(k,v){
   const l=document.createElement('label');l.textContent=k;
   const f=document.createElement('input');f.maxLength=240;f.dataset.key=k;f.value=v||'';
   l.append(f);core.append(l)
  }
  function paint(){
   q('.pe-num').textContent=photos.length+' / 10';
   const box=q('.pe-photos');box.replaceChildren();
   photos.forEach((a,i)=>{
    const el=document.createElement('div');el.innerHTML=`<img referrerpolicy="no-referrer" alt="Fotoğraf ${i+1}" src="${h(a.src)}"><div><button type="button" aria-label="Öne taşı" ${i?'':'disabled'}>‹</button><button type="button" aria-label="Sil">×</button><button type="button" aria-label="Arkaya taşı" ${i===photos.length-1?'disabled':''}>›</button></div>`;
    el.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{photos.splice(i,1);if(n!==1)photos.splice(i+n-1,0,a);else if(a.blob)URL.revokeObjectURL(a.src);paint();change()});box.append(el)
   })
  }
  function fill(data){
   fields.forEach(f=>f.value=data[f.dataset.f]||'');spec.replaceChildren();
   core.replaceChildren();
   const keys=(sets[category]||'Model|Renk|Malzeme|Ölçü').split('|').slice(0,category==='Elektronik'?4:2);
   for(const k of keys)coreField(k,data.spec?.find(r=>r[0]===k)?.[1]);
   for(const [k,v] of data.spec||[])if(!keys.includes(k))add(k,v);
   for(const k of (sets[category]||'Model|Renk|Malzeme|Ölçü').split('|'))if(!keys.includes(k)&&!data.spec?.some(r=>r[0]===k))add(k);
   for(const a of photos)if(a.blob)URL.revokeObjectURL(a.src);
   photos=(data.photos||[]).filter(safe).map(src=>({src}));url.value='';paint()
  }
  function check(){if(!ready)throw Error('Önce mevcut ürün bilgilerini yükle.');if(busy)throw Error('Fotoğraf işlemi sürüyor.');if(url.value.trim())throw Error('Görsel adresini Ekle ile onayla veya temizle.')}
  function read(){
   const data={category,photos:photos.map(p=>p.src),spec:[]};fields.forEach(f=>data[f.dataset.f]=f.value.trim());
   for(const f of core.querySelectorAll('input'))if(f.value.trim())data.spec.push([f.dataset.key,f.value.trim()]);
   if(!data.title)data.title=data.spec.find(([k])=>k==='Model')?.[1]||'';
   if(!data.title)throw Error('Teklif edilen ürün adını yaz.');
   for(const l of spec.children){const [k,v]=[...l.querySelectorAll('input')].map(f=>f.value.trim());
    if(!v)continue;if(!k||data.spec.some(([s])=>s.toLocaleLowerCase('tr')===k.toLocaleLowerCase('tr')))throw Error('Özellik adlarını kontrol et.');
    data.spec.push([k,v])
   }
   if(data.spec.length>40)throw Error('En fazla 40 özellik ekleyebilirsin.');
   return data
  }
  async function upload(){
   for(const p of photos)if(p.blob){
    const store=db.storage.from('shipshop-offer-images'),path=order.id+'/'+item.id.split(':')[0]+'/'+crypto.randomUUID()+'.jpg';
    const {error}=await store.upload(path,p.blob,{contentType:'image/jpeg',upsert:false});if(error)throw error;
    URL.revokeObjectURL(p.src);p.src=store.getPublicUrl(path).data.publicUrl;delete p.blob;paint()
   }
  }
  const run=async fn=>{if(busy)return;busy=true;shell.inert=true;status.textContent='';try{await fn()}catch(e){status.textContent=e.message||'İşlem başarısız.'}finally{busy=false;shell.inert=false}};
  file.onchange=()=>run(async()=>{const files=[...file.files];file.value='';if(files.length+photos.length>10)throw Error('En fazla 10 görsel ekleyebilirsin.');
   for(const f of files){const blob=await compress(f);photos.push({blob,src:URL.createObjectURL(blob)});paint();change()}});
  act('url').onclick=()=>run(()=>{const src=url.value.trim();if(!safe(src)||photos.length>=10)throw Error('HTTPS adresini ve fotoğraf sayısını kontrol et.');photos.push({src});url.value='';paint();change()});
  act('spec').onclick=()=>{add();spec.lastChild.firstChild.focus()};
  function draft(){
   const raw=row.vfRead(),p=read(),diff=pvDiff.parse(raw)?.d||[];
   const norm=x=>String(x||'').toLocaleLowerCase('tr').replace(/\s/g,'');
   const original=pvDiff.fields(item);
   for(const [k,v] of [...p.spec,['Marka',p.brand]]){
    const orig=original.get(k);
    if(!orig||!v||PVValue.same(k,v,orig)||diff.some(([n])=>norm(n)===norm(k)))continue;
    if(k==='Marka'&&confirm('Marka eşleşmesi belirsiz. “'+orig+'” ve “'+v+'” aynı marka mı? Yanlışsa iptal edip alternatif belirt.'))continue;
    throw Error(k+' talepteki değerden farklı. “Alternatif ürün sun” bölümünde farkı belirt.');
   }
   for(const [k,a,v] of diff){
    if(a&&/^(Depolama|RAM|Hacim|Gramaj)$/i.test(k)&&norm(p.title).includes(norm(a))&&!norm(p.title).includes(norm(v)))throw Error('Ürün adında eski '+k+' değeri var. Başlığı kontrol et.');
    const key=k.toLocaleLowerCase('tr'),entry=p.spec.find(([n])=>n.toLocaleLowerCase('tr')===key);
    if(entry&&!PVValue.same(k,entry[1],v))throw Error(k+' için ürün özellikleri ve alternatif teklif uyuşmuyor.');
    if(key==='marka'&&p.brand&&!PVValue.same(k,p.brand,v))throw Error('Teklif edilen markayı kontrol et.');
    if(key==='ürün')p.title=v;
    else if(key==='marka')p.brand=v;
    else if(entry)entry[1]=v;else p.spec.push([k,v])
   }
   if(pvProduct.generic(p.title)&&!p.spec.some(([k,v])=>k==='Model'&&!pvProduct.generic(v)))throw Error('Ürünün tam adını veya modelini yaz. Örneğin iPhone 18 Pro Max.');
   if(p.title.length>180||p.spec.length>40)throw Error('Ürün adını veya özellik sayısını azalt.');
   return {raw,p}
  }
  act('preview').onclick=()=>{try{check();const {raw,p}=draft();detail({...unpack({...item,offer_description:raw,sale_price:row.querySelector('.sale-price').value,offer_product_url:link.value.trim()},order.delivery_port),...p},true)}catch(e){status.textContent=e.message}};
  act('save').onclick=()=>run(async()=>{if(!ready||url.value.trim())throw Error('Ürün yüklemesini ve görsel adresini kontrol et.');draft();await upload();await rpc('save',{sheet:draft().p});status.textContent='Ürün kaydedildi. Fiyat, teklif notu ve teslimat bilgisi kütüphaneye alınmadı.'});
  let seq=0;
  async function list(){
   const n=++seq,box=lib.querySelector('div');box.textContent='Yükleniyor…';
   try{const values=await rpc('list',{category,q:lib.querySelector('input').value.trim()});if(n!==seq)return;
    box.textContent=values.length?'':'Bu kategoride eşleşen ürün yok.';
    for(const rec of values){
     const line=document.createElement('div');line.innerHTML=`<button type="button">${h(rec.sheet.title)} · ${new Date(rec.created).toLocaleDateString('tr-TR')}</button><button type="button" aria-label="Kütüphaneden sil">×</button>`;
     line.firstChild.onclick=()=>{if(!confirm('Ürün bilgileri ve fotoğraflar değişecek. Fiyatı, alternatifleri ve notları kontrol et. Devam edilsin mi?'))return;fill(rec.sheet);link.value='';lib.hidden=true;change();status.textContent='Güncel fiyatı, özellikleri ve varsa alternatifleri doğrula.'};
     line.lastChild.onclick=()=>run(async()=>{if(confirm('Bu kaydı kütüphaneden silmek istiyor musun? Gönderilen teklifler korunur.')){await rpc('remove',{id:rec.id});await list()}});box.append(line)
    }
   }catch(e){box.textContent=e.message}
  }
  act('lib').onclick=()=>{lib.hidden=!lib.hidden;if(!lib.hidden)list()};
  let timer;lib.querySelector('input').oninput=()=>{clearTimeout(timer);timer=setTimeout(list,240)};
  function init(){run(async()=>{
   if(prior.key){status.textContent='Ürün bilgileri yükleniyor…';const data=await load(prior.key);fill(data);id=prior.key;last=JSON.stringify(read())}
   else fill({title:"",photos:[item.offer_image_url]});
   ready=true;status.textContent=''
  }).then(()=>{if(!ready){const retry=document.createElement('button');retry.type='button';retry.textContent='Tekrar yükle';retry.onclick=init;status.append(retry)}})}
  init();
  row.pxPublish=async()=>{
   check();if(link.value.trim()&&!safe(link.value.trim()))throw Error('Ürün bağlantısı HTTPS olmalı.');
   draft();
   busy=true;shell.inert=true;
   try{
    await upload();const {raw,p}=draft(),encoded=JSON.stringify(p);
    if(!prior.key&&!p.photos.length&&!p.spec.length&&p.title===item.product_name&&!p.brand&&!p.about&&!p.warranty&&!p.invoice&&!p.condition&&!p.returns&&!p.box)return {description:raw,image:'',link:link.value.trim()};
    if(raw.length+p.title.length+44>1500)throw Error('Teklif notunu veya alternatif açıklamasını kısalt.');
    if(!id||last!==encoded){id=await rpc('publish',{sheet:p});last=encoded}
    return {image:p.photos[0]||'',link:link.value.trim(),description:'PVX2:'+id+' '+p.title+'\n'+raw}
   }finally{busy=false;shell.inert=false}
  }
 }
 return {mount}
})();
