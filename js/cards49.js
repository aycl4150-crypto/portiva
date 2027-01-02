// These identifiers refer only to fictional demo instruments.
window.PV49=(()=>{
'use strict';
const defs={
 g:['Garanti BBVA','Visa','4242','#056454','#139774'],
 i:['İş Bankası','Mastercard','5555','#102e5e','#2863a2'],
 z:['Ziraat Bankası','Troy','9797','#971826','#e24749'],
 y:['Yapı Kredi','Visa','1012','#004074','#087cbb'],
 a:['Akbank','Mastercard','3001','#a0061e','#fa3a42'],
 q:['QNB','Visa','6231','#40164b','#884574'],
 p:['PORTIVA','Demo','1923','#071d32','#284761'],
 funds:['PORTIVA','Demo','0002','#5b4433','#9b7146'],
 declined:['PORTIVA','Demo','0005','#622a47','#a95063'],
 timeout:['PORTIVA','Demo','0010','#334858','#738b9d']
};
const t=(a,b)=>document.documentElement.lang==='en'?b:a;
const err=id=>({funds:t('Yetersiz bakiye','Insufficient funds'),declined:t('Banka reddi','Bank declined'),timeout:t('Zaman aşımı','Timeout')})[id];
const valid=id=>Object.hasOwn(defs,id);
const label=id=>valid(id)?defs[id].slice(0,2).join(' · ')+' •••• '+defs[id][2]:'';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const act=(k,text,id='',c='')=>'<button type="button" class="'+c+'" data-cmd="'+k+'" data-id="'+id+'">'+text+'</button>';
const owner=()=>shipAccountUser?.id;
async function rpc(op,a={}){
 const {data,error}=await supabaseClient.rpc('pv49_cards',{op,a});
 if(error)throw error;return data
}
const faces=(id,big=false)=>{
 const [bank,scheme,end,base,shine]=defs[id];
 return '<span aria-hidden="true" class="face49 '+(big?'large49':'')+'" style="--cardA:'+base+';--cardB:'+shine+'">'+(big?'<b>'+bank+'</b><small>DEMO</small>':'')+'<i></i>'+(big?'<span>•••• &nbsp; •••• &nbsp; •••• &nbsp; '+end+'</span><em>PORTIVA TEST</em>':'')+'<strong>'+scheme+'</strong></span>'
};
function checkout(el,p){
 const host=el.querySelector('.cards49'),summary=el.querySelector('.chosen49'),go=el.querySelector('[data-demo-submit]');
 let cards=[],revision=0,selected='',loaded=false,issue='',once=null;
 const current=()=>p.current()&&p.surface===el&&el.pay===p&&p.owner===owner();
 function sync(){
  go.disabled=!(p.ready&&loaded&&selected&&!p.busy&&!p.token);
  summary.textContent=selected?label(selected):t('Kart seç','Select a card');
 }
 function paint(){
  if(!current())return;
  const rows=once?[once,...cards]:cards;
  host.innerHTML='<div class="bar49"><b>'+t('Kayıtlı kartlarım','Saved cards')+'</b>'+act('manage',t('Kartları yönet','Manage cards'))+'</div>'+
   rows.map(c=>'<label class="opt49"><input type="radio" name="pv49" value="'+c.id+'" '+(selected===c.id?'checked':'')+'>'+faces(c.id)+'<span class="id49"><b>'+esc(c.name||defs[c.id][0])+'</b><small>'+(c.name?defs[c.id][0]+' · ':'')+defs[c.id][1]+' •••• '+defs[c.id][2]+'</small>'+(err(c.id)?'<small class="fail49">'+err(c.id)+'</small>':'')+'</span>'+(c===once?'<em>'+t('Tek seferlik','One-time')+'</em>':c===cards[0]?'<em>'+t('Varsayılan','Default')+'</em>':'')+'</label>').join('')+
   (!rows.length?'<p>'+t('Kayıtlı kartın yok. Başlamak için bir demo kart seç.','No saved cards. Select a demo card to start.')+'</p>':'')+
   act('other','＋ '+t('Başka kartla öde','Pay with another card'),'','other49')+
   (issue?'<div role="alert" tabindex="-1" class="error49">'+issue+'</div>':'');
  sync()
 }
 function update(w,id,temporary=false){
  if(!current())return;
  cards=w.cards;revision=w.revision;loaded=true;issue='';
  if(once&&cards.some(c=>c.id===once.id))once=null;
  if(temporary)once={id,name:''};
  selected=id||([once,...cards].some(c=>c?.id===selected)?selected:cards[0]?.id||'');
  paint()
 }
 async function load(){
  host.innerHTML='<p>'+t('Kartlar yükleniyor…','Loading cards…')+'</p>';loaded=false;sync();
  try{const w=await rpc('list');update(w)}
  catch{if(current())host.innerHTML='<p>'+t('Kartlar alınamadı.','Cards unavailable.')+'</p>'+act('retry',t('Tekrar dene','Retry'))}
 }
 host.onchange=e=>{if(e.target.name==='pv49'&&valid(e.target.value)){selected=e.target.value;issue='';host.querySelector('.error49')?.remove();sync()}};
 host.onclick=e=>{
  const b=e.target.closest('button[data-cmd]');if(!b||!current()||p.busy)return;
  if(b.dataset.cmd==='retry')return load();
  openWallet({cards,revision},update,b.dataset.cmd==='other',current)
 };
 load();
 return {sync,choose(){
  if(!loaded||!selected||!current())return null;
  const reason=err(selected);
  if(!reason)return selected;
  issue=reason+' · '+t('Demo ödeme tamamlanmadı. Kuponun ve Coin bakiyen korundu. Başka bir kart seçebilirsin.','Demo payment failed. Your coupon and Coins are unchanged. Try another card.');
  paint();host.querySelector('.error49').focus();return null
 }}
}
async function openWallet(initial,onUpdate,other=false,still=()=>true){
 const user=owner();if(!user||document.querySelector('dialog.wallet49'))return;
 const d=document.createElement('dialog');d.className='wallet49';d.dataset.noTranslate='';d.setAttribute('aria-labelledby','wTitle49');
 d.innerHTML='<header><h2 id="wTitle49"></h2><button type="button" data-cmd="close" aria-label="'+t('Kapat','Close')+'">×</button></header><div class="inner49"></div><div role="alert" class="alert49"></div>';
 document.body.append(d);const box=d.querySelector('.inner49'),alert=d.querySelector('.alert49'),title=d.querySelector('h2');
 let w=initial,busy=false,mode=other?'other':'list',pick='';
 const validSession=()=>user===owner()&&still();
 const timer=setInterval(()=>{if(!validSession())d.close()},400);
 d.onclose=()=>{clearInterval(timer);d.remove()};
 d.oncancel=e=>{if(busy)e.preventDefault()};
 d.showModal();
 function view(next='list',id=''){
  if(!d.open||!validSession())return;
  alert.textContent='';mode=next;pick=id;
  const list=w.cards,find=k=>list.find(x=>x.id===k);
  title.textContent=({list:t('Kartlarım','My cards'),other:t('Başka kartla öde','Pay with another card'),add:t('Demo kart ekle','Add demo card'),edit:t('Kart adını değiştir','Rename card'),remove:t('Kartı sil','Delete card')})[mode];
  const back=act('list','‹ '+t('Kartlarım','My cards'));
  if(mode==='list'){
   box.innerHTML='<div class="bar49"><span>'+list.length+' '+t('kayıtlı demo kart','saved demo cards')+'</span>'+act('add','＋ '+t('Kart ekle','Add card'),'','prime49')+'</div><div class="deck49">'+list.map((c,i)=>'<article>'+faces(c.id,true)+'<b>'+esc(c.name||defs[c.id][0])+'</b>'+(err(c.id)?'<small class="fail49"> · '+err(c.id)+'</small>':'')+'<div class="ops49">'+(!i?'<em>✓ '+t('Varsayılan','Default')+'</em>':act('default',t('Varsayılan yap','Set default'),c.id))+act('edit',t('Adlandır','Rename'),c.id)+act('remove',t('Sil','Delete'),c.id,'red49')+'</div></article>').join('')+'</div>'+(!list.length?'<p>'+t('Henüz kayıtlı kartın yok.','No saved cards yet.')+'</p>':'');
  }else if(mode==='remove'){
   box.innerHTML='<p>'+label(id)+'</p><p>'+t('Bu kart kayıtlı kartlarından silinsin mi? Önceki demo işlemlerin korunur.','Remove this card? Previous demo receipts will remain.')+'</p><div class="bar49">'+act('list',t('Vazgeç','Cancel'))+act('delete',t('Kartı sil','Delete card'),id,'prime49 danger49')+'</div>';
  }else{
   const ids=mode==='edit'?[id]:Object.keys(defs).filter(k=>!find(k));
   pick=ids.includes(id)?id:ids[0];
   if(!pick){box.innerHTML=back+'<p>'+t('Tüm demo kartlar zaten kayıtlı.','All demo cards are saved.')+'</p>';return}
   box.innerHTML=back+'<div class="add49"><div><div class="sample49"></div><p>'+t('Yalnızca temsili test verileri. Gerçek kart bilgisi girilmez.','Sample data only. Real card details are not accepted.')+'</p></div><div>'+
    (mode==='edit'?'':'<label>'+t('Demo kart seç','Select a demo card')+'<select>'+ids.map(k=>'<option value="'+k+'" '+(pick===k?'selected':'')+'>'+defs[k][0]+' · '+defs[k][2]+' · '+(err(k)||t('Başarılı','Success'))+'</option>').join('')+'</select></label>'+act('generate',t('Demo kart oluştur','Generate demo card')))+
    (mode==='other'?'<label class="keep49"><input type="checkbox"> '+t('Sonraki alışverişlerim için kaydet','Save for future orders')+'</label>':'')+
    '<label class="nick49" '+(mode==='other'?'hidden':'')+'>'+t('Kart adı (isteğe bağlı)','Card name (optional)')+'<input type="text" autocomplete="off" maxlength="22" placeholder="'+t('Örn. Seyahat','e.g. Travel')+'" value="'+esc(find(pick)?.name)+'"></label>'+
    act('apply',mode==='other'?t('Bu kartı kullan','Use this card'):t('Kaydet','Save'),'','prime49')+'</div></div>';
   const sample=()=>{box.querySelector('.sample49').innerHTML=faces(pick,true)+'<div class="facts49"><span>'+t('Son kullanma','Expiry')+' · 12/35</span><span>CVV · •••</span></div><b class="'+(err(pick)?'fail49':'')+'">'+(err(pick)||t('Başarılı ödeme','Successful payment'))+'</b>'};
   sample();const select=box.querySelector('select');if(select)select.onchange=()=>{pick=select.value;sample()};
   const keep=box.querySelector('[type=checkbox]');if(keep)keep.onchange=()=>box.querySelector('.nick49').hidden=!keep.checked;
   const nick=box.querySelector('[type=text]');nick.oninput=()=>nick.value=nick.value.replace(/[^ A-Za-zÇĞİÖŞÜçğıöşü-]/g,'');
  }
  box.scrollTop=0
 }
 async function run(op,id,name){
  busy=true;box.inert=true;alert.textContent=t('İşleniyor…','Working…');
  try{
   w=await rpc(op,{id,name,revision:w?.revision});
   if(!validSession()||!d.open)return;
   const select=op==='save'&&mode!=='edit'?id:null;
   onUpdate?.(w,select);
   if(select&&mode==='other'){d.close();return}
   view(op==='list'&&other?'other':'list')
  }catch(e){
   if(e?.message?.includes('PV49_STALE')){view();alert.textContent=t('Kartlar başka bir cihazda değişti. ','Cards changed on another device. ')}
   else alert.textContent=t('İşlem tamamlanamadı. ','Unable to complete. ');
   alert.insertAdjacentHTML('beforeend',act('reload',t('Listeyi yenile','Reload list')))
  }finally{busy=false;box.inert=false}
 }
 d.onclick=e=>{
  const b=e.target.closest('[data-cmd]');if(!b||busy||!validSession())return;
  const {cmd,id}=b.dataset;
  if(cmd==='close')return d.close();
  if(cmd==='reload')return run('list');
  if(cmd==='generate'){const s=box.querySelector('select');s.selectedIndex=(s.selectedIndex+1)%s.options.length;s.onchange();return}
  if(cmd==='apply'){
   if(mode==='other'&&!box.querySelector('[type=checkbox]').checked){onUpdate(w,pick,true);d.close();return}
   return run('save',pick,box.querySelector('[type=text]').value.trim())
  }
  if(cmd==='default'||cmd==='delete')return run(cmd,id);
  view(cmd,id)
 };
 if(initial)view(mode);else await run('list')
}
function receipt(x,admin=false){
 if(!x||!valid(x.card))return '';
 const date=new Date(x.created).toLocaleString(admin?'tr-TR':t('tr-TR','en-GB'),{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'});
 const amount=Number(x.amount).toLocaleString(admin?'tr-TR':t('tr-TR','en-GB'),{style:'currency',currency:'TRY'});
 return '<div class="receipt49"><b>Demo · '+esc(amount)+'</b><span>'+label(x.card)+'</span><span>'+esc(date)+' UTC+3</span><small>'+t('İşlem no','Transaction ID')+' · '+esc(x.ref)+'</small></div>'
}
async function attach(box,no){
 const user=owner();if(!user)return;
 try{const x=await rpc('receipt',{no});if(x&&box.order49===no&&box.isConnected&&owner()===user&&!box.querySelector('.receipt49'))box.insertAdjacentHTML('beforeend',receipt(x))}catch{}
}
document.addEventListener('pv-ready',()=>{
 const target=document.getElementById('pmListBtn');if(!target)return;
 const b=document.createElement('button');b.className='hubAction';b.type='button';b.dataset.noTranslate='';b.setAttribute('aria-haspopup','dialog');
 b.innerHTML='<svg class="pm-i" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h5"/></svg><span></span>';
 const caption=()=>b.lastElementChild.textContent=t('Kartlarım','My cards');caption();
 new MutationObserver(caption).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 b.onclick=()=>openWallet();target.after(b)
});
return {checkout,receipt,attach,openWallet}
})();
