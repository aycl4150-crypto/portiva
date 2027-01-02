// Preserve the existing Supabase item, draft and voyage contracts.
const psModel=(()=>{
 const ports=[
  ['Ambarlı','İstanbul'],['Haydarpaşa','İstanbul'],['Tuzla','İstanbul'],['Mersin','Mersin'],
  ['İskenderun','Hatay'],['Aliağa','İzmir'],['Alsancak','İzmir'],['Gemlik','Bursa'],
  ['Evyapport','Kocaeli'],['Yarımca','Kocaeli'],['Diliskelesi','Kocaeli'],['Derince','Kocaeli'],
  ['İzmit','Kocaeli'],['Safiport','Kocaeli'],['Asyaport','Tekirdağ'],['Tekirdağ','Tekirdağ'],
  ['Çanakkale','Çanakkale'],['Bandırma','Balıkesir'],['Samsun','Samsun'],['Trabzon','Trabzon'],
  ['Hopa','Artvin'],['Ereğli','Zonguldak'],['Zonguldak','Zonguldak'],['Karasu','Sakarya'],
  ['Ceyhan','Adana'],['Antalya','Antalya'],['Kuşadası','Aydın'],['Bodrum','Muğla'],['Marmaris','Muğla']
 ];
 const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim().replace(/\s+(limani|port)$/,'');
 const matches=q=>ports.filter(p=>key(p.join(' ')).includes(key(q)));
 const city=q=>ports.find(p=>key(p[0])===key(q))?.[1];
 function url(v){
  if(!v)return '';
  const s=/^www\./i.test(v)?'https://'+v:v;
  if(!/^https?:\/\/[^\s/]/i.test(s))return null;
  try{
   const u=new URL(s);
   return u.hostname&&!u.username&&!u.password&&!/\s/.test(s)?s:null;
  }catch{return null}
 }
 function split(note){
  const [first,...rest]=(note||'').split('\n'),link=url(first);
  return link?{link,text:rest.join('\n')}:{link:'',text:note||''};
 }
 const description=(link,text)=>[url(link),text].filter(Boolean).join('\n')||null;
 const delivery=(time,note)=>[time&&'ETA '+time+' (UTC+3)',note].filter(Boolean).join('\n')||null;
 const today=(now=Date.now())=>new Date(now+10800000).toISOString().slice(0,10);
 function schedule(day,time,dep,now=Date.now()){
  const start=day?Date.parse(day+'T'+(time||'00:00')+'+03:00'):null;
  const end=dep?Date.parse(dep+'+03:00'):null;
  const errors={};
  if(time&&!day)errors.eta_date='missing';
  if(day&&(!Number.isFinite(start)||day<today(now)))errors.eta_date='past';
  else if(day&&time&&start<now)errors.eta_time='past';
  if(dep&&(!Number.isFinite(end)||end<=now))errors.pv_departure='past';
  else if(day&&dep&&(end<start||time&&end===start))errors.pv_departure='sequence';
  const minutes=day&&time&&dep&&!Object.keys(errors).length?Math.round((end-start)/60000):null;
  return {errors,minutes};
 }
 // Local wall-clock inputs. This is guidance only, not a carrier promise.
 function outsideHours(arrival,departure,mode){
  if(mode===2||!arrival||!departure)return false;
  const a=Date.parse(arrival+'Z'),b=Date.parse(departure+'Z');
  if(!(a<b))return false;
  const midnight=Date.parse(arrival.slice(0,10)+'T00:00:00Z');
  for(let i=0;i<(mode===1?1:3);i++){
   const d=midnight+i*86400000;
   if(new Date(d).getUTCDay()!==0 && Math.max(a,d+9*36e5)<Math.min(b,d+17*36e5))return false;
  }
  return true;
 }
 return {url,split,description,delivery,schedule,today,matches,city,outsideHours};
})();

window.pvShop=(()=>{
 'use strict';
 const by=pmBy, t=pmText, esc=escapeHTML, icon=pmIcon;
 const names=Object.keys(fields),form=by('productForm'),delivery=by('checkoutForm');
 const field=(f,n)=>f.elements.namedItem(n), val=(f,n)=>field(f,n)?.value.trim()||'';
 const sheet=by('psSheet'),body=by('psContent'),port=field(delivery,'delivery_port'),list=by('psPorts');
 const all=(s,p=document)=>Array.from(p.querySelectorAll(s));
 const active=id=>by(id).style.display==='block';
 const change=f=>f.dispatchEvent(new Event('input',{bubbles:true}));
 Object.assign(pmPaths,{
  cart:'M2 3h3l3.3 13h11l2.3-9H6M11 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  camera:'M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  gallery:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 3 3 5-6 5 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  ruler:'M2 16 16 2l6 6-14 14zM6 12l3 3m1-7 2 2m2-6 3 3',
  color:'M20 15a9 9 0 1 0-8 6q3 0 2-3t3-3zM7 12h.3M10 7h.3M15 8h.3M17 11h.3',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  edit:'m4 15 12-12 5 5L9 20l-6 1zM13 6l5 5M14 21h7',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  list:'M5 5h2m10 0h2v16H5V5M9 3h6v4H9zM9 12h6M9 16h4',
  clip:'M21 10 11 20A6 6 0 0 1 3 12L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l9-9',
  cross:'M6 6l12 12M6 18 18 6', minus:'M5 12h14'
 });
 function icons(root){for(const n of all('[data-ps-icon]',root))n.innerHTML=icon(n.dataset.psIcon)}
 icons(document);
 function steps(){
  const labels=[t('Ürün seçimi','Products'),t('Sepet','Cart'),t('Teslimat','Delivery'),t('Tamamlandı','Complete')];
  for(const el of all('.journey')){
   const current=+el.dataset.step-1;
   el.dataset.noTranslate='';
   el.setAttribute('role','navigation');
   el.innerHTML=labels.map((title,i)=>{
    const complete=i<current, link=complete&&current!==3;
    const content=`<b>${icon(complete?'check':['package','cart','ship','done'][i])}</b><span>${title}</span>`;
    const attr=`class="ps-step ${complete?'ps-done':i===current?'ps-now':''}" ${current===i?'aria-current="step"':''}`;
    return link?`<button type="button" ${attr} onclick="${i===0?'showCategories':'showCart'}()">${content}</button>`:`<span ${attr}>${content}</span>`;
   }).join('');
  }
 }
 const back=document.createElement('button');
 back.type='button';back.className='ps-head-back';
 back.setAttribute('data-tr-label','Geri dön');back.setAttribute('data-en-label','Go back');
 back.setAttribute('aria-label',t('Geri dön','Go back'));back.innerHTML=icon('left');
 back.onclick=()=>{
  if(active('checkoutSection'))return showCart();
  if(active('requestForm'))return pvBackFromProduct();
  if(active('cartSection'))return showCategories();
  if(window.pvCrew?.choosing)return by('categories').querySelector('.pvOrderContext button')?.click();
  showHome();
 };
 by('mobileMenuToggle').after(back);
 let lastScroll=0;
 function header(){
  const y=Math.max(0,scrollY),d=y-lastScroll;
  if(Math.abs(d)<9&&y>80)return;
  lastScroll=y;
  const canFold=['categories','requestForm','cartSection','checkoutSection'].some(active)&&!by('quickForm').contains(document.activeElement);
  by('pageTop').classList.toggle('ps-fold',canFold&&y>95&&d>0);
 }
 window.addEventListener('scroll',header,{passive:true});
 by('quickForm').addEventListener('focusin',()=>by('pageTop').classList.remove('ps-fold'));
 function keyboard(){
  const v=window.visualViewport;
  document.documentElement.classList.toggle('ps-typing',!!v&&innerHeight-v.height>120&&document.activeElement?.matches('input,textarea'));
 }
 window.visualViewport?.addEventListener('resize',keyboard);
 document.addEventListener('focusin',keyboard);
 document.addEventListener('focusout',keyboard);
 let release;
 function clearSheet(){
  if(release)release();
  release=null;body.replaceChildren();
 }
 function close(){
  if(sheet.open)sheet.close();
  clearSheet();
 }
 sheet.onclose=()=>{if(!sheet.open)clearSheet()};
 by('psClose').onclick=close;
 sheet.onclick=e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 };
 function modal(title,html){
  clearSheet();by('psSheetTitle').textContent=title;body.innerHTML=html;
  sheet.showModal();sheet.scrollTop=0;
 }
 function changeCategory(){
  modal(t('Kategori seç','Select category'),'<div class="ps-options">'+names.map((c,i)=>
   `<button type="button" data-index="${i}" aria-pressed="${selectedCategory===c}"><span class="pv-photo cat-photo p${i}"></span>${esc(shipKnownCategory(c))}${selectedCategory===c?icon('done'):''}</button>`).join('')+'</div>');
  for(const b of all('[data-index]',body))b.onclick=()=>{
   close();const select=by('pvCategory');select.value=names[+b.dataset.index];
   select.dispatchEvent(new Event('change'));
  };
 }
 function setPhoto(file){
  if(!file)return;
  try{
   validatePhoto(file);retainedPhoto=file;by('psFileError').hidden=true;
  }catch(e){
   by('psFileError').hidden=false;by('psFileError').textContent=e.message;
  }
  photoInput.value='';by('psCamera').value='';updatePhotoPreview();
  window.pvDraft.flush();
  if(!by('psFileError').hidden)photoDrop.scrollIntoView({block:'center'});
 }
 function pick(camera=false){(camera?by('psCamera'):photoInput).click()}
 by('psCamera').onchange=e=>setPhoto(e.target.files[0]);
 photoInput.onchange=e=>setPhoto(e.target.files[0]);
 photoDrop.addEventListener('drop',e=>{e.preventDefault();setPhoto(e.dataTransfer?.files?.[0])});
 function quick(mode){
  if(mode==='link'){
   if(!window.pvCrew?.choosing)pvDraft.fresh();
   selectCategory('Diğer');
   const link=field(form,'product_url');link.focus({preventScroll:true});link.scrollIntoView({block:'center'});return;
  }
  modal(t('Ürün fotoğrafı','Product photo'),`<div class="ps-file-buttons"><button class="ps-soft">${icon('camera')}${t('Fotoğraf çek','Take photo')}</button><button class="ps-soft">${icon('gallery')}${t('Galeriden seç','Choose from gallery')}</button></div>`);
  all('button',body).forEach((b,i)=>b.onclick=()=>{
   close();if(!window.pvCrew?.choosing)pvDraft.fresh();
   selectCategory('Diğer');pick(!i);
  });
 }
 async function paste(){
  const el=field(form,'product_url'),prev=el.value;
  try{
   const text=(await navigator.clipboard.readText()).trim();
   if(!active('requestForm')||el.value!==prev)return;
   if(!text)throw Error('empty');
   el.value=text;change(el);validate(el,true);
  }catch{setError(el,t('Bağlantıyı bu alana elle yapıştırabilirsin.','Paste your link here manually.'))}
  el.focus();
 }
 function sizes(){for(const s of all('[data-ps-size]',form))s.setAttribute('aria-pressed',String(val(form,'size').toUpperCase()===s.dataset.psSize.toUpperCase()))}
 by('categoryFields').addEventListener('click',e=>{
  const button=e.target.closest('[data-ps-size]');if(!button)return;
  const input=field(form,'size');
  input.value=button.getAttribute('aria-pressed')==='true'?'':button.dataset.psSize;change(input);
 });
 function editor(){
  by('psCategory').textContent=shipKnownCategory(selectedCategory);
  pvWear.sync(form);icons(by('categoryFields'));sizes();
  by('psFileError').hidden=true;
  for(const input of all('.ps-input input,.ps-input textarea',form))validate(input,false);
 }
 function fillLink(note){
  const {link,text}=psModel.split(note);
  field(form,'product_url').value=link;field(form,'description').value=text;
 }
 function showPicture(item){
  modal(item.product_name,`<div class="ps-zoom">${pvCartPhoto(item)}</div>`);
  if(item.photo){
   const url=URL.createObjectURL(item.photo),img=new Image();
   img.alt=item.product_name;img.src=url;
   body.querySelector('.ps-zoom').replaceChildren(img);release=()=>URL.revokeObjectURL(url);
  }
 }
 function added(item){
  const count=cart.length;
  showCategories();
  modal(t('Sepetine eklendi','Added to your cart'),`<div class="ps-added">
    <span class="ps-burst">${icon('check')}</span>
    <strong>${esc(item.product_name)} × ${item.quantity}</strong>
    <p>${esc(pvWear.rows(item).slice(0,6).map(([,v])=>v).filter(Boolean).join(' · '))}</p>
    <small>${t('Sepetinde '+count+' ürün çeşidi var.',count+' product'+(count===1?'':'s')+' in your cart.')}</small>
    <button type="button" class="ps-primary">${t('Sepetime git','Go to cart')}${icon('right')}</button>
    <button type="button" class="ps-soft">${t('Alışverişe devam et','Continue shopping')}</button>
   </div>`);
  body.querySelector('.ps-primary').onclick=()=>{close();showCart()};
  body.querySelector('.ps-soft').onclick=close;
 }

 function countText(){
  const qty=cart.reduce((sum,x)=>sum+x.quantity,0);
  return t(cart.length+' çeşit · '+qty+' adet',cart.length+' product'+(cart.length===1?'':'s')+' · '+qty+' item'+(qty===1?'':'s'));
 }
 function counts(){
  by('cartSummaryTypes').textContent=cart.length;
  by('cartSummaryQuantity').textContent=cart.reduce((sum,x)=>sum+x.quantity,0);
  by('psCounts').textContent=countText();
 }
 function itemCard(item,i){
  const {link,text}=psModel.split(item.description);
  const rows=[
   ...pvWear.rows(item),
   [t('Paket','Pack size'),item.package_preference],[t('Not','Note'),text]
  ].filter(([,v])=>v&&String(v).trim());
  const compact=rows.filter(([k])=>k!==t('Not','Note')).slice(0,item.category==='Giyim'?4:3);
  const details=link||rows.length>compact.length||rows.some(([,v])=>v.length>20);
  return `<article class="ps-card ps-item">
   <div class="ps-overview">
    <button type="button" class="cart-item-index" data-zoom="${i}" aria-label="${t('Görseli büyüt','Enlarge image')} · ${esc(item.product_name)}">${pvCartPhoto(item)}</button>
    <div><small>${esc(shipKnownCategory(item.category))}</small>
    <h3>${esc(item.product_name)}</h3>
    ${compact.length?`<div class="ps-meta">${compact.map(([k,v])=>`<span>${esc(k)} · <b>${esc(String(v).length>20?String(v).slice(0,20)+'…':v)}</b></span>`).join('')}</div>`:''}</div>
   </div>
   ${details?`<details class="ps-details"><summary><span>${t('Tüm detayları göster','View all details')}</span><span>${t('Detayları gizle','Hide details')}</span>${icon('down')}</summary>
     ${rows.map(([k,v])=>`<div><b>${esc(k)}</b> ${esc(v)}</div>`).join('')}
     ${link?`<a rel="noopener noreferrer" target="_blank" href="${esc(link)}">${icon('link')}${t('Ürün bağlantısını aç','Open product link')}</a>`:''}</details>`:''}
   <div class="ps-tools">
    <div class="ps-counter" data-cart-index="${i}">
     <button type="button" data-delta="-1" ${item.quantity<=1?'disabled':''} aria-label="${t('Adedi azalt','Decrease quantity')}">${icon('minus')}</button>
     <output>${item.quantity}</output>
     <button type="button" data-delta="1" ${item.quantity>=10000?'disabled':''} aria-label="${t('Adedi artır','Increase quantity')}">${icon('plus')}</button>
    </div>
    <button type="button" class="ps-plain" onclick="pvEdit(${i})">${icon('edit')}${t('Düzenle','Edit')}</button>
    <button type="button" class="ps-icon" aria-label="${t('Kaldır','Remove')} · ${esc(item.product_name)}" onclick="removeCartItem(${i})">${icon('trash')}</button>
   </div>
  </article>`;
 }
 function paintCart(){
  const box=by('cartItems');
  by('cartSection').classList.toggle('pv-cart-empty',!cart.length);
  by('psAdd').hidden=!cart.length;
  by('finishShopping').disabled=!cart.length;
  box.innerHTML=cart.length?cart.map(itemCard).join(''):`<div class="ps-card ps-empty">${icon('cart')}<h3>${t('Sepetin henüz boş','Your cart is empty')}</h3><p>${t('İhtiyaçlarını ekle, tek seferde fiyat teklifi al.','Add the items you need and request one quote.')}</p><button type="button" class="ps-primary" onclick="showCategories()">${t('Ürün seç','Choose products')}${icon('right')}</button></div>`;
  counts();pvFillPhotos(box);
 }
 by('cartItems').addEventListener('click',e=>{
  const zoom=e.target.closest('[data-zoom]');
  if(zoom&&cart[zoom.dataset.zoom])showPicture(cart[zoom.dataset.zoom]);
 });
 let removed,timeout;
 function clearUndo(){
  clearTimeout(timeout);removed=null;by('psToast').hidden=true;
 }
 function remove(index){
  if(!cart[index])return;
  clearUndo();pvDraft.discardEdits();
  removed={index,item:cart.splice(index,1)[0],owner:shipAccountUser?.id};
  updateCartCount();paintCart();
  by('psToast').hidden=false;timeout=setTimeout(clearUndo,7000);
 }
 function undo(){
  const last=removed;clearUndo();
  if(!last||!active('cartSection')||last.owner!==shipAccountUser?.id||cart.length>=60)return;
  cart.splice(last.index,0,last.item);updateCartCount();paintCart();
 }
 // Contact and vessel details are local to this request.
 const groups={1:['customer_name','phone'],2:['vessel_name','imo_number']};
 function summary(k,expanded){
  const [a,b]=groups[k].map(n=>val(delivery,n)),button=by('psEdit'+k);
  const canClose=!!shipAccountUser&&!!a&&(k===2||!!b);
  expanded=!!expanded||!canClose;
  const meta=shipAccountUser?.user_metadata;
  const job=k===2&&a===meta?.portiva_vessel?meta.portiva_job:'';
  const details=k===1?b.replace(/\d(?=(?:\D*\d){4})/g,'•'):[b&&'IMO '+b,job].filter(Boolean).join(' · ');
  by('psSaved'+k).innerHTML=`<strong>${esc(a)}</strong><span>${esc(details)}</span>`;
  by('psSaved'+k).hidden=expanded;
  by('psFields'+k).hidden=!expanded;
  button.hidden=!canClose;
  button.dataset.noTranslate='';
  button.setAttribute('aria-expanded',String(expanded));
  button.textContent=expanded?t('Tamam','Done'):t('Düzenle','Edit');
 }
 function toggle(k){
  const open=by('psFields'+k).hidden;
  if(!open){
   const bad=groups[k].map(n=>field(delivery,n)).find(f=>!validate(f,true));
   if(bad){bad.focus();return}
  }
  summary(k,open);
  if(open)field(delivery,groups[k][0]).focus();
 }
 let choices=[],current=-1;
 function hidePorts(){
  list.hidden=true;current=-1;port.removeAttribute('aria-activedescendant');
  port.setAttribute('aria-expanded','false');
 }
 function findPorts(){
  const q=port.value.trim();current=-1;
  port.removeAttribute('aria-activedescendant');
  choices=psModel.matches(q).slice(0,8);
  if(!choices.length){hidePorts();return}
  list.innerHTML=choices.map(([name,city],i)=>`<div id="psOpt${i}" role="option" data-port="${i}" aria-selected="false">${icon('pin')}${esc(name)}<small>${esc(city)}</small></div>`).join('');
  list.hidden=false;list.scrollTop=0;port.setAttribute('aria-expanded','true');
 }
 function selectPort(i){
  if(!choices[i])return;
  port.value=choices[i][0];change(port);hidePorts();
 }
 port.addEventListener('focus',findPorts);
 port.addEventListener('click',findPorts);
 port.addEventListener('input',findPorts);
 port.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==port)hidePorts()},180));
 list.addEventListener('mousedown',e=>e.preventDefault());
 list.addEventListener('click',e=>{const option=e.target.closest('[data-port]');if(option)selectPort(+option.dataset.port)});
 port.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hidePorts();return}
  if(e.key==='Enter'&&!list.hidden){e.preventDefault();if(current>=0)selectPort(current);else hidePorts();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(list.hidden)findPorts();if(!choices.length)return;
  current=current<0?(e.key==='ArrowDown'?0:choices.length-1):(current+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;
  all('[role=option]',list).forEach((n,i)=>n.setAttribute('aria-selected',String(i===current)));
  const option=by('psOpt'+current);port.setAttribute('aria-activedescendant',option.id);
  option.scrollIntoView({block:'nearest'});
 });
 const routeData=()=>{const [day,time='']=val(delivery,'eta_date').split('T');return [day,time,val(delivery,'pv_departure')]};
 const modes=['Standart','Aynı gün','Ekspres'];
 const options=document.createElement('fieldset');
 options.className='ps-wide pv-speed47';options.dataset.noTranslate='';
 options.style.cssText='border:0;padding:6px 0;margin:0;min-width:0;width:100%';
 field(delivery,'delivery_note').closest('.ps-field').before(options);
 const advisory=document.createElement('aside');
 advisory.className='hours47';advisory.hidden=true;advisory.setAttribute('aria-live','polite');advisory.dataset.noTranslate='';
 options.after(advisory);
 function adviseHours(){
  const mode=Number(options.querySelector(':checked')?.value);
  const [day,time,dep]=routeData();
  const show=day&&time&&dep&&psModel.outsideHours(day+'T'+time,dep,mode);
  advisory.hidden=!show;
  if(!show){advisory.replaceChildren();return}
  const msg=mode===1
   ?t('Varış gününde 09.00–17.00 arasında uygun teslimat saati yok.','There is no delivery slot on your arrival day between 09:00 and 17:00.')
   :t('Geminin limanda kalacağı saatler standart teslimat saatlerinin dışında.','Your port call falls outside standard delivery hours.');
  if(advisory.firstChild?.textContent===msg)return;
  const hint=document.createElement('span'),action=document.createElement('button');
  hint.textContent=msg;action.type='button';action.textContent=t('Ekspres seç','Choose Express');
  action.onclick=()=>{
   const radio=options.querySelector('input[value="2"]');radio.click();radio.focus({preventScroll:true})
  };
  advisory.replaceChildren(hint,action)
 }
 function shippingOptions(){
  const current=options.querySelector(':checked')?.value||'0';
  options.innerHTML='<legend style="font-weight:700;color:#102a42;font-size:15px">'+t('Teslimat tercihin','Delivery preference')+'</legend><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0 10px">'+
   modes.map((n,i)=>'<label style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:1px solid #d7dfe7;border-radius:11px;min-height:66px;cursor:pointer;font-size:13px;font-weight:650"><input style="appearance:auto;width:16px;height:16px;accent-color:#e74b14;margin:0;padding:0" type="radio" name="pv3speed" value="'+i+'" '+(+current===i?'checked':'')+'>'+t(n,['Standard','Same day','Express'][i])+'</label>').join('')+'</div><div style="color:#506579;font-size:13px;line-height:1.5" aria-live="polite"></div>';
  options.onchange=()=>{
   const i=+options.querySelector(':checked').value;
   options.querySelectorAll('label').forEach((l,j)=>{l.style.background=i===j?'#fff5ef':'white';l.style.borderColor=i===j?'#ee774a':'#d7dfe7'});
   options.lastElementChild.textContent=[
    t('Pazartesi–cumartesi 09.00–17.00 arasında ilk uygun zamanda.','Next available slot, Mon–Sat 09:00–17:00.'),
    t('Ürün hazır ve gemi limandaysa aynı gün 17.00’ye kadar. Pazar günleri yalnızca Ekspres.','By 17:00 on the day both product and vessel are ready. Express only on Sundays.'),
    t('Gece ve pazar dahil 7/24. Ekspres için ayrı ek ücret yok.','Available 24/7 including Sundays, with no separate express surcharge.')
   ][i]+' '+t('Süre ve ücret teklifinde netleşir.','Your quote confirms timing and cost.');
   adviseHours();
  };options.onchange()
 }
 shippingOptions();
 const note=()=>psModel.delivery(routeData()[1],[val(delivery,'delivery_note'),'Teslimat tercihi: '+modes[+(options.querySelector(':checked')?.value||0)]].filter(Boolean).join('\n'));
 function itinerary(){
  adviseHours();
  const [day,time,dep]=routeData(),{minutes}=psModel.schedule(day,time,dep);
  const name=port.value.trim(),city=psModel.city(name),vessel=val(delivery,'vessel_name');
  const route=by('psRoute');
  route.hidden=!(name||day||dep);
  const stamp=(date,hour)=>{
   if(!date)return '—';
   const value=new Date(date+'T12:00:00+03:00');
   return (isNaN(value)?'—':value.toLocaleDateString(t('tr-TR','en-GB'),{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Istanbul'}))+(hour?' · '+hour:'');
  };
  const slot=(date,hour)=>stamp(date,'')+(hour?'<b>'+esc(hour)+'</b>':'');
  const units=minutes?[Math.floor(minutes/1440)&&Math.floor(minutes/1440)+t(' gün','d'),Math.floor(minutes%1440/60)&&Math.floor(minutes%1440/60)+t(' sa','h'),minutes%60&&minutes%60+t(' dk','m')].filter(Boolean).join(' '):'';
  const location=[name,city&&city!==name&&city].filter(Boolean).join(' · ');
  route.innerHTML=`<strong>${icon('ship')}${esc(location||t('Liman ziyareti','Port call'))}</strong>
    <div class="ps-times"><div><small>${t('Varış','Arrival')} · ETA</small>${slot(day,time)}</div><div><small>${t('Ayrılış','Departure')} · ETD</small>${slot(...dep.split('T'))}</div></div>
    ${units?`<div class="ps-duration">${icon('clock')}${t('Limanda kalış','Time in port')} · ${units}</div>`:''}`;
  by('psDestination').innerHTML=`<div>${icon('ship')}${esc(vessel||t('Gemi adı gerekli','Vessel name required'))}</div><div>${icon('pin')}${esc(location||t('Liman seç veya yaz','Choose or enter port'))}</div>
    ${day?'<div>'+icon('date')+'ETA · '+stamp(day,time)+'</div>':''}${dep?'<div>'+icon('clock')+'ETD · '+stamp(...dep.split('T'))+'</div>':''}
    <button type="button" class="ps-link">${t('Teslimatı düzenle','Edit delivery')}${icon('edit')}</button>`;
  by('psDestination').querySelector('button').onclick=()=>{
   port.focus({preventScroll:true});port.scrollIntoView({block:'center'});
  };
 }
 function checkout(refresh=false){
  shippingOptions();
  const departure=field(delivery,'pv_departure');
  departure.required=true;
  departure.labels[0].textContent=t('Ayrılış tarihi ve saati (ETD) *','Departure date and time (ETD) *');
  hidePorts();
  const today=psModel.today();
  field(delivery,'eta_date').min=today+'T00:00';
  by('ps-eta_date').labels[0].textContent=t('Varış tarihi ve saati (ETA) *','Arrival date and time (ETA) *');
  field(delivery,'pv_departure').min=today+'T00:00';
  for(const f of all('input,textarea',delivery))validate(f,false);
  for(const k of [1,2])summary(k,refresh&&!by('psFields'+k).hidden||groups[k].some(n=>problem(field(delivery,n))));
  pvReviewCart();
  by('checkoutSummary').textContent=countText();
  by('checkoutMessage').className='message';
  itinerary();
 }


 function description(){return psModel.description(val(form,'product_url'),val(form,'description'))}
 function problem(el){
  const v=el.value.trim();
  if(el.validity?.badInput)return t('Geçerli bir değer gir.','Enter a valid value.');
  if(el.required&&!v)return t('Bu alanı doldur.','Complete this field.');
  if(el.maxLength>0&&v.length>el.maxLength)return t('En fazla '+el.maxLength+' karakter yazabilirsin.','Use up to '+el.maxLength+' characters.');
  if(el.name==='phone'&&(!/^\+?[\d\s().-]+$/.test(v)||v.replace(/\D/g,'').length<7))return t('Geçerli bir telefon numarası gir.','Enter a valid phone number.');
  if(el.name==='imo_number'&&v&&!/^\d{7}$/.test(v))return t('IMO numarası 7 rakam olmalı.','Enter a 7-digit IMO number.');
  if(el.name==='product_url'&&psModel.url(v)===null)return t('http:// veya https:// ile başlayan bir bağlantı gir.','Enter a link starting with http:// or https://.');
  if(el.name==='description'&&description()?.length>2000)return t('Bağlantı ve not toplam 2.000 karakteri aşamaz.','Link and note can contain up to 2,000 characters combined.');
  if(el.name==='delivery_note'&&note()?.length>1000)return t('Varış saati ve teslimat tercihiyle birlikte not 1.000 karakteri aşamaz.','Note and arrival time must fit within 1,000 characters.');
  if(['eta_date','pv_departure'].includes(el.name)){
   const errors=psModel.schedule(...routeData()).errors;
   const code=errors[el.name]||(el.name==='eta_date'&&errors.eta_time);
   if(el.validity.badInput)return t('Tarih ve saati birlikte gir.','Enter both date and time.');
   if(code==='sequence')return t('Ayrılış, varıştan sonra olmalı.','Departure must be after arrival.');
   if(code==='missing')return t('Varış saati için tarih de seç.','Select a date for the arrival time.');
   if(code)return t('Türkiye saatine göre geçmiş bir zaman seçemezsin.','Select a future date or time in Türkiye.');
  }
  return '';
 }
 function setError(input,msg){
  const wrap=input.closest('.ps-field');if(!wrap)return;
  const err=wrap.querySelector('.ps-error');
  err.dataset.noTranslate='';err.id=input.id+'-error';err.hidden=!msg;err.textContent=msg;
  input.setAttribute('aria-invalid',String(!!msg));
  if(msg)input.setAttribute('aria-describedby',err.id);else input.removeAttribute('aria-describedby');
  wrap.classList.toggle('ps-invalid',!!msg);
 }
 function validate(input,reveal){
  const msg=problem(input);
  setError(input,reveal?msg:'');
  input.closest('.ps-field')?.classList.toggle('ps-valid',!msg&&!!input.value.trim());
  return !msg;
 }
 function validateAll(root){
  const errors=all('.ps-input input,.ps-input textarea',root).filter(input=>!validate(input,true));
  if(errors.length){
   const bad=errors[0];
   for(const k of [1,2])if(groups[k].includes(bad.name))summary(k,true);
   bad.focus({preventScroll:true});bad.scrollIntoView({block:'center'});return false;
  }
  return true;
 }
 for(const root of [form,delivery]){
  root.addEventListener('focusout',e=>{if(e.target.matches('.ps-input input,.ps-input textarea'))validate(e.target,true)});
  root.addEventListener('input',e=>{
   const input=e.target;
   if(!input.matches('.ps-input input,.ps-input textarea'))return;
   validate(input,input.getAttribute('aria-invalid')==='true');
   if(root===delivery){
    if(['eta_date','pv_departure'].includes(input.name)){
     for(const n of ['eta_date','pv_departure','delivery_note'])validate(field(delivery,n),true);
    }
    if(!['phone','customer_name','delivery_note','imo_number'].includes(input.name))itinerary();
   }else{
    if(input.name==='size')sizes();
    if(input.name==='product_url')validate(field(form,'description'),true);
   }
  });
 }
 function leave(){
  const gallery=form.querySelector('.pw-view');
  if(gallery?.open)gallery.close();
  close();hidePorts();clearUndo();
  by('pageTop').classList.remove('ps-fold');
 }
 function locale(){
  steps();
  if(active('requestForm')){editor();window.pvCrew?.setupExtra()}
  if(active('cartSection'))paintCart();
  if(active('checkoutSection')&&!by('checkoutButton').disabled)checkout(true);
 }
 steps();
 new MutationObserver(locale).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 return {leave,editor,quick,changeCategory,pick,paste,added,paintCart,remove,undo,counts,checkout,toggle,validateAll,note,description,fillLink};
})();
