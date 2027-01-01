let pvProfileActive=false,pvProfileOwner=null,pvAvatarValue='',pvAvatarSeq=0;
const profileUI=(()=>{
 const $=pmBy,t=pmText,form=$('pvProfileForm'),dlg=$('pfCrop'),canvas=$('pfCanvas'),slider=$('pfRange'),file=$('pvAvatar'),save=$('pvProfileSave');
 let photo=null,rot=0,x=0,y=0,zoom=1,baseline='',busy=false,edit=0;
 const points=new Map();
 const avatar=m=>typeof m.portiva_avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.portiva_avatar)?m.portiva_avatar:'';
 const values=()=>({portiva_vessel:$('pvVessel').value.trim(),portiva_imo:$('pvIMO').value.trim(),portiva_job:$('pvJob').value.trim(),portiva_avatar:pvAvatarValue});
 function message(str,cls=''){const s=$('pvProfileStatus');s.className=cls;s.textContent=str}
 function preview(){
  const img=$('pvAvatarPreview');
  img.hidden=$('pvAvatarRemove').hidden=!pvAvatarValue;
  $('pfLetters').hidden=!!pvAvatarValue;
  if(pvAvatarValue)img.src=pvAvatarValue;else img.removeAttribute('src');
  $('pfUpload').querySelector('span').textContent=pvAvatarValue?t('Fotoğrafı değiştir','Change photo'):t('Fotoğraf seç','Choose photo');
 }
 function localize(){
  const en=t(false,true);
  for(const node of document.querySelectorAll('#pvProfilePane [data-en]')){
   node.dataset.tr??=node.textContent;node.textContent=en?node.dataset.en:node.dataset.tr;
  }
  for(const [id,tr,eng] of [['pfTurn','Sağa döndür','Rotate right'],['pfMinus','Uzaklaştır','Zoom out'],['pfPlus','Yakınlaştır','Zoom in'],['pfFace','Profil fotoğrafı seç','Choose profile photo'],['pfClose','Kapat','Close'],['pfRange','Yakınlaştırma','Zoom'],['pfCanvas','Kare kırpma alanı','Square crop area'],['pfRound','Profil önizlemesi','Profile preview']]){
   $(id).ariaLabel=$(id).title=t(tr,eng);
  }
  $('pvJob').placeholder=t('Örn. İkinci kaptan','e.g. Chief officer');
  $('pvVessel').placeholder=t('Örn. M/V KARAN','e.g. M/V KARAN');
  $('pvIMO').placeholder=t('7 haneli numara','7 digits');
  preview();
 }
 function reset(){
  ++edit;++pvAvatarSeq;form.classList.remove('mb-edit','mb-dirty');
  if(dlg.open)dlg.close();
  photo=null;points.clear();file.value='';
  const u=shipAccountUser,m=u?.user_metadata||{};
  $('pvVessel').value=m.portiva_vessel||'';$('pvIMO').value=m.portiva_imo||'';$('pvJob').value=m.portiva_job||'';
  $('pfLetters').textContent=String(m.full_name||u?.email||'P').trim().split(/\s+/).slice(0,2).map(v=>Array.from(v)[0]).join('').toLocaleUpperCase('tr');
  pvAvatarValue=avatar(m);baseline=JSON.stringify(values());$('pfUndo').hidden=true;
  $('pvIMO').removeAttribute('aria-invalid');$('pfFeedback').textContent='';message('');preview();save.disabled=busy;
 }
 function change(){
  const dirty=baseline!==JSON.stringify(values());form.classList.toggle('mb-dirty',dirty);$('pfUndo').hidden=!dirty;message(dirty?t('Kaydedilmemiş değişiklikler','Unsaved changes'):'','pending');
 }
 function paint(){
  const user=shipAccountUser,id=user?.id||null;
  if(id!==pvProfileOwner){pvProfileOwner=id;pvProfileActive=false;reset()}
  const a=avatar(user?.user_metadata||{}),el=$('pmInitial');
  el.classList.toggle('pvx-loading',!!a);
  if(a){const im=new Image();im.onload=im.onerror=()=>{if(a===avatar(user?.user_metadata||{}))el.classList.remove('pvx-loading')};im.src=a}
  el.style.backgroundImage=a?'url("'+a+'")':'';el.style.backgroundSize='cover';el.style.backgroundPosition='center';el.textContent=a?'':$('pfLetters').textContent;
  localize();
 }
 $('pfUndo').onclick=reset;
 $('pfFace').onclick=$('pfUpload').onclick=()=>file.click();
 $('pvAvatarRemove').onclick=()=>{++pvAvatarSeq;pvAvatarValue='';save.disabled=busy;preview();change()};
 function bounds(v,max){return Math.max(-max,Math.min(max,v))}
 function draw(){
  if(!photo)return;
  const w=photo.naturalWidth,h=photo.naturalHeight,scale=zoom/Math.min(w,h);
  x=bounds(x,((rot%2?h:w)*scale-1)/2);y=bounds(y,((rot%2?w:h)*scale-1)/2);
  slider.value=zoom;
  const ctx=canvas.getContext('2d'),n=canvas.width;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);ctx.save();ctx.translate(n*(.5+x),n*(.5+y));ctx.rotate(rot*Math.PI/2);
  ctx.drawImage(photo,-w*scale*n/2,-h*scale*n/2,w*scale*n,h*scale*n);ctx.restore();
  $('pfRound').getContext('2d').drawImage(canvas,0,0,120,120);
 }
 function scaleAt(z,px=0,py=0,dx=0,dy=0){
  const next=Math.min(5,Math.max(1,z));x=px+(x-px)*next/zoom+dx;y=py+(y-py)*next/zoom+dy;zoom=next;draw();
 }
 slider.oninput=()=>scaleAt(+slider.value);
 $('pfPlus').onclick=()=>scaleAt(zoom+.25);$('pfMinus').onclick=()=>scaleAt(zoom-.25);
 $('pfTurn').onclick=()=>{rot=(rot+1)%4;[x,y]=[-y,x];draw()};
 function coords(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5]}
 function gesture(){
  const [a,b=a]=points.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
 }
 canvas.onpointerdown=e=>{if(points.size>=2||e.button!==0)return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,coords(e))};
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  const [a,b,len]=gesture();points.set(e.pointerId,coords(e));const [c,d,len2]=gesture();scaleAt(len>.01?zoom*len2/len:zoom,a,b,c-a,d-b);
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>points.delete(e.pointerId);
 canvas.addEventListener('wheel',e=>{e.preventDefault();scaleAt(zoom*(e.deltaY>0?.92:1.08),...coords(e))},{passive:false});
 canvas.onkeydown=e=>{const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(step){e.preventDefault();x+=.025*step[0];y+=.025*step[1];draw()}};
 $('pfClose').onclick=()=>dlg.close();
 dlg.onclose=()=>{if(dlg.open)return;photo=null;points.clear();for(const c of [canvas,$('pfRound')])c.getContext('2d').clearRect(0,0,c.width,c.height)};
 file.onchange=async()=>{
  const f=file.files[0];if(!f||!shipAccountUser)return;
  file.value='';const seq=++pvAvatarSeq;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5242880){save.disabled=busy;message(t('En fazla 5 MB boyutunda JPG, PNG veya WebP seç.','Choose a JPG, PNG or WebP up to 5 MB.'),'bad');return}
  save.disabled=true;const url=URL.createObjectURL(f);
  try{
   const im=new Image();im.src=url;await im.decode();
   if(seq!==pvAvatarSeq||!pvProfileActive||!form.getClientRects().length)return;
   photo=im;rot=x=y=0;zoom=1;points.clear();draw();dlg.showModal();canvas.focus({preventScroll:true});
  }catch{if(seq===pvAvatarSeq)message(t('Fotoğraf açılamadı. Başka bir dosya seç.','Cannot open photo. Choose another file.'),'bad')}
  finally{URL.revokeObjectURL(url);if(seq===pvAvatarSeq)save.disabled=busy}
 };
 $('pfApply').onclick=()=>{
  if(!photo)return;
  // Keep the existing Supabase metadata format and bound the size of the session.
  const result=document.createElement('canvas'),ctx=result.getContext('2d');
  for(const size of [224,192,160,128,96,80,64]){
   result.width=result.height=size;ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,size,size);
   for(const quality of [.88,.75,.62,.5]){
    const encoded=result.toDataURL('image/jpeg',quality);
    if(encoded.length<=4600){pvAvatarValue=encoded;preview();change();dlg.close();return}
   }
  }
  dlg.close();message(t('Fotoğraf küçültülemedi.','Could not resize photo.'),'bad');
 };
 const imo=$('pvIMO');
 function validate(){
  const failed=!imo.validity.valid;
  imo.setAttribute('aria-invalid',String(failed));$('pfFeedback').textContent=failed?t('IMO numarası 7 rakam olmalı.','Enter 7 digits for the IMO number.'):'';
 }
 imo.onpaste=e=>{
  const raw=e.clipboardData?.getData('text')?.trim();
  if(!raw||!/^(?:imo\s*)?[\d -]+$/i.test(raw))return;
  const digits=raw.replace(/\D/g,'');
  if(digits.length===7){e.preventDefault();imo.value=digits;validate();change()}
 };
 imo.oninvalid=e=>{e.preventDefault();validate();imo.focus()};imo.onblur=validate;
 form.oninput=e=>{if(e.target===imo){imo.value=imo.value.replace(/[^0-9]/g,'');if(imo.getAttribute('aria-invalid')==='true')validate()}if(e.target!==file)change()};
 form.onsubmit=async e=>{
  e.preventDefault();const owner=shipAccountUser?.id,id=edit;if(!owner||busy||save.disabled)return;
  busy=true;save.disabled=true;form.inert=true;message(t('Kaydediliyor…','Saving…'),'pending');
  try{
   const {data,error}=await supabaseClient.auth.updateUser({data:values()});if(error||data?.user?.id!==owner)throw error;
   if(shipAccountUser?.id!==owner||edit!==id)return;
   shipAccountUser=data.user;reset();shipAccountRender();message(t('Profilin kaydedildi.','Profile saved.'));
  }catch{if(edit===id)message(t('Profil kaydedilemedi. Tekrar dene.','Could not save profile. Try again.'),'bad')}
  finally{busy=false;save.disabled=false;form.inert=false}
 };
 return {paint,reset};
})();
const pvSettings=(()=>{
 const $=pmBy,t=pmText,contact=$('pvContactSettings'),security=$('pvSecuritySettings');
 let owner=null,busy=false;
 function reset(){const u=shipAccountUser,m=u?.user_metadata||{};owner=u?.id||null;contact.classList.remove('mb-edit');contact.reset();security.reset();$('pvSettingsName').value=m.full_name||m.customer_name||m.name||'';$('pvSettingsPhone').value=m.phone||m.phone_number||u?.phone||'';$('pvSettingsEmail').value=u?.email||'';$('pvSettingsStatus').textContent='';}
 function paint(){if(owner!==(shipAccountUser?.id||null))reset();}
 async function save(form,payload){const id=shipAccountUser?.id;if(!id||busy)return;const before=shipAccountUser.user_metadata||{};busy=true;form.inert=true;const status=$('pvSettingsStatus');status.textContent=t('Kaydediliyor…','Saving…');try{const {data,error}=await supabaseClient.auth.updateUser(payload);if(error||data?.user?.id!==id)throw error||Error('Account changed');if(shipAccountUser?.id!==id)return;shipAccountUser=data.user;
 if(form===contact){
  contact.classList.remove('mb-edit');
  const x=pvDeliveryForm.elements,old=before;
  if(!x.customer_name.value||x.customer_name.value===(old.full_name||old.name||old.customer_name))x.customer_name.value=payload.data.full_name;
  if(!x.phone.value||x.phone.value===(old.phone||old.phone_number))x.phone.value=payload.data.phone;
 }
 shipAccountRender();if(form===security)security.reset();status.textContent=t('Değişiklikler kaydedildi.','Changes saved.');}catch(e){
 if(shipAccountUser?.id!==id)return;
 if(form===security&&e?.code==='reauthentication_needed'){
  const response=await supabaseClient.auth.reauthenticate().catch(()=>({error:true}));
  if(shipAccountUser?.id!==id)return;
  if(!response.error){const line=security.querySelector('.mb-nonce');line.hidden=false;line.querySelector('input').required=true;status.textContent=t('Şifreyi değiştirmek için e-postana gönderilen kodu gir.','Enter the code sent to your email to change your password.');return}
 }
 if(shipAccountUser?.id===id)status.textContent=t('İşlem tamamlanamadı. Tekrar dene veya yeniden giriş yap.','Could not complete the update. Try again or sign in again.');}finally{busy=false;form.inert=false;}}
 contact.onsubmit=e=>{e.preventDefault();const name=$('pvSettingsName').value.trim(),phone=$('pvSettingsPhone').value.trim();if(!name)return;if(phone&&!/^\+?[0-9 ()-]{7,32}$/.test(phone)){$('pvSettingsStatus').textContent=t('Geçerli bir telefon gir.','Enter a valid phone number.');return;}void save(contact,{data:{full_name:name,phone}});};
 security.onsubmit=e=>{e.preventDefault();const password=$('pvNewPassword').value;if(password!==$('pvRepeatPassword').value){$('pvSettingsStatus').textContent=t('Şifreler eşleşmiyor.','Passwords do not match.');return;}const nonce=security.querySelector('.mb-nonce input')?.value.trim();void save(security,{password,...(nonce?{nonce}:{})});};
 return {paint,reset};
})();
function pvProfilePaint(){profileUI.paint();pvSettings.paint();window.pvMember?.profile()}
function pvOpenProfile(){
 window.pvOverview=false;
 if(!shipAccountUser)return showShipAccount();
 const already=pvProfileActive&&pmBy('shipAccount').style.display==='block';
 hideAll();pmBy('shipAccount').style.display='block';pvProfilePaint();pvProfileActive=true;pmBinding=false;
 if(!already){profileUI.reset();pvSettings.reset();window.pvMember?.profile()}
 shipAuthMsg('');pmTab();window.scrollTo(0,0);
}
