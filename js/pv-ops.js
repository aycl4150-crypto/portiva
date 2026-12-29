/* PORTIVA · Customer, operations and courier workspace */
window.pvOps=(()=>{
'use strict';
const by=id=>document.getElementById(id), staff=!!by('opsAdmin'), rider=!!by('dash')&&!!by('detail'), shop=!staff&&!rider;
const api=staff?db:rider?client:supabaseClient;
const t=(tr,en)=>shop&&typeof pmText==='function'?pmText(tr,en):tr;
const locale=()=>t('tr-TR','en-GB'),money=n=>Number(n||0).toLocaleString(locale(),{style:'currency',currency:'TRY',maximumFractionDigits:2});
const stamp=v=>v?new Date(v).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Istanbul'}):'—';
const join=(...s)=>s.filter(Boolean).join(' · ');
const states={ready:'Müsait',busy:'Meşgul',off:'Çevrimdışı'};
const types=()=>({cancel:t('İptal','Cancellation'),return:t('İade','Return'),failed:'Başarısız teslimat',reschedule:'Yeni teslimat tarihi',done:'Teslim edildi'});
const progress=()=>({open:t('İnceleniyor','In review'),approved:t('Onaylandı','Approved'),rejected:t('Reddedildi','Declined'),closed:t('Kapatıldı','Closed'),withdrawn:t('Geri çekildi','Withdrawn')});
const colors={ready:'mint',approved:'mint',done:'mint',open:'amber',busy:'amber',failed:'red',rejected:'red'};
let timer,epoch=0,screen='',refresh,reportRefresh,lastCounts,bar,watch,seenUser='';
const el=(p,tag,cls='',value)=>{
 const x=document.createElement(tag);if(cls)x.className=cls;
 if(value!=null)x.textContent=value;if(p)p.append(x);return x;
};
const box=(p,c='')=>el(p,'div',c),stack=p=>box(p,'po-stack'),line=p=>box(p,'po-line'),row=p=>box(p,'po-row'),card=p=>box(p,'po-card po-stack');
const title=(p,s)=>el(p,'h3','po-title',s),info=(p,s)=>el(p,'p','po-info',s),hint=(p,s)=>el(p,'div','po-hint',s);
const chip=(p,s,k)=>el(p,'span','po-chip '+(colors[k]||k||''),s);
const root=p=>{const x=box(p,'po po-stack');x.dataset.noTranslate='';return x};
function icon(p,key){
 const paths={camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',chat:'M4 4h16v13H9l-5 4z M8 9h8M8 13h5',map:'M21 3 3 11l7 3 3 7z',chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',warn:'M12 3 2 21h20zM12 10v4m0 3v.1',award:'M3 6l5 5 4-8 4 8 5-5-2 12H5zM6 21h12',add:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6'};
 if(!paths[key])return;
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))s.setAttribute(k,v);
 path.setAttribute('d',paths[key]);s.append(path);p.prepend(s);
}
function button(p,label,fn,kind='',sym){
 const b=el(p,'button','po-btn '+kind,label);b.type='button';icon(b,sym);b.onclick=()=>fn(b);return b;
}
function field(p,label,kind='text',init='',limit=1000){
 const l=el(p,'label','po-field');el(l,'span','',label);
 const opts=typeof kind==='object',i=el(l,opts?'select':kind==='area'?'textarea':'input','po-input');
 if(opts){for(const [v,s] of Object.entries(kind))i.add(new Option(s,v))}
 else{if(kind!=='area')i.type=kind;i.maxLength=limit}
 i.value=init??'';return i;
}
function status(p){const x=el(p,'div','po-status');x.setAttribute('role','status');return x}
function warn(p,s){p.textContent=s;p.classList.add('po-err')}
function fail(e){
 const msg=e?.message||'';
 if(/duplicate key|23505/i.test(msg)||e?.code==='23505')return t('Bu kayıt zaten var. Listeyi tekrar kontrol et.','This record already exists. Check the list.');
 if(e?.local||(!shop&&/^[A-ZİŞĞÜÖÇ]/.test(msg)&&!/(fetch|network|schema|json|SQL|table|column|function)/i.test(msg)))return msg;
 return t('İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.','Unable to complete this action. Check your connection and try again.');
}
function invalid(msg){throw Object.assign(Error(msg),{local:true})}
async function call(op,a={}){
 const token=epoch,{data,error}=await api.rpc('pv_ops',{op,a});
 if(token!==epoch)throw Error('session');
 if(error)throw error;return data;
}
async function run(b,out,fn){
 if(b.disabled)return;b.disabled=true;out.textContent='';out.classList.remove('po-err');
 try{await fn()}catch(e){warn(out,fail(e))}finally{b.disabled=false}
}
function dialog(heading){
 const d=el(document.body,'dialog','po po-dialog');d.dataset.noTranslate='';d.setAttribute('aria-label',heading);
 const top=box(d,'po-dhead');title(top,heading);
 const close=button(top,'',()=>d.close(),'po-x','close');close.ariaLabel=t('Kapat','Close');
 const p=box(d,'po-body po-stack');d.onclose=()=>d.remove();d.showModal();return {d,p};
}
function loader(host,fn){
 let seq=0;
 async function draw(quiet=false){
  const id=++seq,token=epoch,stage=stack(null);
  if(!quiet)host.replaceChildren(info(null,t('Yükleniyor…','Loading…')));
  try{await fn(stage)}catch(e){stage.replaceChildren();warn(status(stage),fail(e));button(stage,t('Tekrar dene','Retry'),()=>draw())}
  if(id===seq&&token===epoch)host.replaceChildren(stage);
 }
 return draw;
}
function search(p,label,fn){
 const form=el(p,'form','po-find'),q=field(form,label,'search','',160);
 const b=button(form,'Ara',()=>{});b.type='submit';b.onclick=null;
 form.onsubmit=e=>{e.preventDefault();fn(q.value.trim())};q.onsearch=()=>{if(!q.value)fn('')};return q;
}
function pages(p,items,n,go){
 if(!n&&items.length<=25)return;
 const l=line(p);button(l,'‹ Önceki',()=>go(n-1)).disabled=!n;
 chip(l,(n+1)+'. sayfa');button(l,'Sonraki ›',()=>go(n+1)).disabled=items.length<=25;
}
function pills(p,items,change){
 const nav=box(p,'po-pills'+(Object.keys(items).length===5?' po-periods':''));
 for(const [v,s] of Object.entries(items)){
  const b=button(nav,s,()=>{for(const k of nav.children)k.setAttribute('aria-pressed',String(k===b));change(v)});
  b.setAttribute('aria-pressed',String(nav.children.length===1));
 }
}
function stats(p,items){
 const r=box(p,'po-stats');
 for(const [label,v] of items){const cell=box(r);el(cell,'strong','',v??'—');el(cell,'span','',label)}
}
function localDate(ts){
 if(!ts)return '';
 const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short',hour12:false}).format(new Date(ts));
 return parts.replace(' ','T');
}
function future(i){
 const d=new Date(i.value+'+03:00');if(!(d>Date.now()))invalid('İleri bir tarih ve saat seçin.');return d.toISOString();
}
// Registered ships, planned calls and port departure windows.
let vessels=[],shipOwner='',shipSeq=0,chosen='',chooser=null,manual=false;
const vesselForm=shop?by('checkoutForm'):null;
async function voyage(op,a={}){
 const token=epoch,{data,error}=await api.rpc('pv_voyage',{op,a});
 if(error||token!==epoch)throw error||Error('session');return data;
}
const visitDate=v=>new Date(v.arrival+'T12:00:00+03:00').toLocaleDateString(locale(),{dateStyle:'medium',timeZone:'Europe/Istanbul'});
const ahead=s=>(s.visits||[]).filter(v=>v.departure?Date.parse(v.departure)>Date.now():v.arrival>=localDate(Date.now()).slice(0,10)).sort((a,b)=>a.arrival.localeCompare(b.arrival));
function mountShips(){
 const cover=document.querySelector('#shipAuthMember .pm-cover');if(!cover)return;
 let strip=by('poShips');
 if(!strip){strip=root(null);strip.id='poShips';cover.after(strip)}
 strip.lang=locale();strip.replaceChildren();
 const current=vessels.find(s=>s.preferred);
 const b=button(strip,'',shipList,'po-ship-button');
 const col=box(b);el(col,'strong','',t('Gemim','My vessels'));
 const trip=current&&ahead(current)[0];
 info(col,current?join(current.name,trip?.port,trip&&visitDate(trip)):t('Gemilerini ve liman ziyaretlerini yönet','Manage vessels and port calls'));
 el(b,'span','po-chevron','›');
}
async function loadShips(uid){
 const n=++shipSeq;
 const data=await voyage('list');
 if(shipSeq!==n||uid!==shipAccountUser?.id)return;
 shipOwner=uid;vessels=data;mountShips();paintChooser();
}
function shipList(){
 const {p}=dialog(t('Gemim','My vessels'));
 const draw=loader(box(p),async list=>{
  await loadShips(shipAccountUser.id);
  button(list,t('Gemi ekle','Add vessel'),()=>shipEdit({},draw),'po-main','add');
  if(!vessels.length)hint(list,t('İlk gemin varsayılan olarak seçilir. Sipariş verirken başka bir gemi de seçebilirsin.','Your first vessel is the default. You can choose another at checkout.'));
  for(const s of vessels){
   const v=card(list),l=line(v);title(l,s.name);
   if(s.preferred)chip(l,t('Varsayılan','Default'),'mint');
   const desc=join(s.imo&&'IMO '+s.imo,s.flag,s.duty);if(desc)info(v,desc);
   const trips=ahead(s);
   if(trips.length){
    const visits=box(v,'po-calls');el(visits,'strong','',t('Yaklaşan limanlar','Upcoming port calls'));
    for(const trip of trips){const item=box(visits,'po-call');el(item,'b','',trip.port);info(item,join(visitDate(trip),trip.departure&&t('Ayrılış ','Departure ')+stamp(trip.departure)+' UTC+3'))}
   }else info(v,t('Yaklaşan liman ziyareti yok.','No upcoming port calls.'));
   const actions=row(v),out=status(v);
   button(actions,t('Düzenle','Edit'),()=>shipEdit(s,draw));
   for(const op of (s.preferred?['remove']:['default','remove'])){
    button(actions,op==='remove'?t('Sil','Delete'):t('Varsayılan yap','Make default'),b=>run(b,out,async()=>{
     if(op==='remove'&&!confirm(s.name+' · '+t('Gemiyi ve kayıtlı ziyaretlerini silmek istiyor musun? Mevcut siparişlerin değişmez.','Delete this vessel and its calls? Existing orders will not change.')))return;
     await voyage(op,{id:s.id});draw();
    }),op==='remove'?'po-risk':'po-light');
   }
  }
 });draw();
}
function shipEdit(s,after){
 const {p,d}=dialog(s.id?t('Gemiyi düzenle','Edit vessel'):t('Gemi ekle','Add vessel'));
 const m=(!s.id&&!vessels.length?shipAccountUser?.user_metadata:null)||{};
 const name=field(p,t('Gemi adı *','Vessel name *'),'text',s.name||m.portiva_vessel||'',150);
 const imo=field(p,t('IMO numarası · İsteğe bağlı','IMO number · Optional'),'text',s.imo||m.portiva_imo||'',7);imo.inputMode='numeric';
 const pair=box(p,'po-pair'),flag=field(pair,t('Bayrak ülkesi','Flag state'),'text',s.flag||'',80),duty=field(pair,t('Görevin','Role on board'),'text',s.duty||m.portiva_job||'',100);
 title(p,t('Liman ziyaretleri','Port calls'));
 info(p,t('Saatleri Türkiye saatine göre gir. Değişiklikler mevcut siparişlerini etkilemez.','Use Türkiye time (UTC+3). Existing orders will not change.'));
 const list=stack(p),visits=new Map();
 function add(v={}){
  const part=box(list,'po-visit po-stack');
  const port=field(part,t('Liman *','Port *'),'text',v.port||'',150);
  const arrival=field(part,t('Varış tarihi *','Arrival date *'),'date',v.arrival||'');
  const departure=field(part,t('Ayrılış · TSİ','Departure · UTC+3'),'datetime-local',localDate(v.departure));
  visits.set(part,{port,arrival,departure});
  button(part,t('Ziyareti kaldır','Remove call'),()=>{visits.delete(part);part.remove()},'po-risk');
  if(!v.port)port.focus();
 }
 (s.visits||[]).forEach(add);
 button(p,t('Liman ziyareti ekle','Add port call'),()=>add(),'po-light','add');
 const out=status(p);
 button(p,t('Kaydet','Save'),b=>run(b,out,async()=>{
  if(!name.value.trim()||(imo.value&&!/^\d{7}$/.test(imo.value)))invalid(t('Gemi adı zorunludur. IMO girersen 7 rakam yaz.','Enter a vessel name and, if provided, a 7-digit IMO.'));
  if(visits.size>30)invalid(t('En fazla 30 ziyaret kaydedebilirsin.','Save up to 30 calls.'));
  const data=Array.from(visits.values(),v=>{
   if(!v.port.value.trim()||!v.arrival.value||(v.departure.value&&v.departure.value.slice(0,10)<v.arrival.value)||!v.departure.validity.valid)invalid(t('Limanı, varış tarihini ve ayrılış sırasını kontrol et.','Check the port and date order.'));
   return {port:v.port.value.trim(),arrival:v.arrival.value,departure:v.departure.value?new Date(v.departure.value+'+03:00').toISOString():null};
  });
  await voyage('save',{id:s.id,name:name.value.trim(),imo:imo.value,flag:flag.value.trim(),duty:duty.value.trim(),visits:data});
  d.close();after();
 }),'po-main');
}
function paintChooser(){
 if(!shop||!vesselForm)return;
 const form=vesselForm.elements,grid=form.vessel_name.closest('.field-grid');
 const dep=by('poDepLabel');if(dep)dep.textContent=t('Geminin ayrılışı · TSİ (isteğe bağlı)','Vessel departure · UTC+3 (optional)');
 if(!chooser){chooser=root(null);chooser.id='poChooser';grid.prepend(chooser)}
 chooser.hidden=!shipAccountUser||shipOwner!==shipAccountUser.id;
 chooser.replaceChildren();if(chooser.hidden)return;
 if(!vessels.length){button(chooser,t('Gemi ve liman kaydet','Save vessels and ports'),shipList,'po-light','add');return}
 let ship=manual?null:vessels.find(v=>v.id===chosen);
 if(!ship&&!manual){
  if(pvVesselEdits.size)ship=vessels.find(s=>s.name===form.vessel_name.value&&(s.imo||'')===form.imo_number.value);
  else ship=vessels.find(s=>s.preferred);
 }
 function setVisit(v){
  form.delivery_port.value=v?.port||'';form.eta_date.value=v?.arrival||'';form.pv_departure.value=localDate(v?.departure);
  form.delivery_port.dispatchEvent(new Event('input',{bubbles:true}));
 }
 const options=Object.fromEntries(vessels.map(v=>[v.id,join(v.name,v.imo&&'IMO '+v.imo)]));
 const pick=field(chooser,t('Kayıtlı gemilerim','Saved vessels'),{'':t('Elle gir','Enter manually'),...options},ship?.id||'');
 if(ship&&!pvVesselEdits.size){form.vessel_name.value=ship.name;form.imo_number.value=ship.imo||''}
 pick.onchange=()=>{
  chosen=pick.value;manual=!chosen;const s=vessels.find(v=>v.id===chosen);
  form.vessel_name.value=s?.name||'';form.imo_number.value=s?.imo||'';
  pvVesselEdits.add('vessel_name');pvVesselEdits.add('imo_number');setVisit();paintChooser();
 };
 if(ship){
  const calls=ahead(ship);
  if(calls.length){
   const options={'':t('Liman ve tarihi elle gir','Enter port and dates manually')};
   calls.forEach((v,i)=>options['v'+i]=join(v.port,visitDate(v),v.departure&&localDate(v.departure).slice(11)));
   const sel=field(chooser,t('Liman ziyareti','Port call'),options);
   const n=calls.findIndex(v=>v.port===form.delivery_port.value&&v.arrival===form.eta_date.value&&localDate(v.departure)===form.pv_departure.value);
   if(n>=0)sel.value='v'+n;
   sel.onchange=()=>setVisit(sel.value?calls[Number(sel.value.slice(1))]:null);
  }
 }
}
if(shop){
 vesselForm.addEventListener('reset',()=>{chosen='';manual=false;setTimeout(paintChooser,0)});
 vesselForm.addEventListener('input',e=>{
  const key=e.target.name;
  if(key==='vessel_name'||key==='imo_number'){
   manual=true;chosen='';pvVesselEdits.add('imo_number');pvVesselEdits.add('vessel_name');paintChooser();
  }
  if(['delivery_port','eta_date','pv_departure'].includes(key)&&chooser?.querySelectorAll('select')[1]){
   const pick=chooser.querySelectorAll('select')[1];if(e.isTrusted)pick.value='';
  }
 });
}
function departureValue(form){
 const raw=form.elements.pv_departure.value;
 if(!raw)return null;
 const d=new Date(raw+'+03:00');
 if(!(d>Date.now())||(form.elements.eta_date.value&&raw.slice(0,10)<form.elements.eta_date.value))invalid(t('Ayrılış saati gelecekte ve varıştan sonra olmalı.','Departure must be after arrival and in the future.'));
 return d.toISOString();
}
async function customerDeparture(result,no){
 if(!shipAccountUser)return;
 const col=result.querySelector('.pm-route');if(!col)return;
 try{
  const date=await voyage('detail',{no});
  if(date&&col.isConnected)hint(root(col),t('Geminin ayrılışı · ','Vessel departure · ')+stamp(date)+' UTC+3');
 }catch{}
}
function urgency(date){
 const h=(Date.parse(date)-Date.now())/3600000;
 return !Number.isFinite(h)?5:h<=0?4:h<6?0:h<24?1:h<72?2:3;
}
function priority(p,date){
 if(!date)return;
 const badge=el(p,'div','po-deadline');badge.dataset.dep=date;paintTime(badge);
}
function paintTime(x){
 const v=x.dataset.dep,h=Math.ceil((Date.parse(v)-Date.now())/60000),level=urgency(v);
 if(level===5)return;
 x.dataset.level=level;
 const left=h<=0?'Ayrılış saati geçti':h<60?h+' dk kaldı':Math.floor(h/60)+' sa '+h%60+' dk kaldı';
 const txt=join(['Kritik','Acil','Öncelikli','Normal','Kontrol gerekli'][level],left,'Ayrılış '+stamp(v)+' TSİ');
 if(x.textContent!==txt)x.textContent=txt;
}
function sortOrders(rows){
 const rank=r=>['Teklif Reddedildi','İptal Edildi','İade Edildi','Tamamlandı','Teslim Edildi'].includes(r.status)?null:r.pv_departure;
 rows.sort((a,b)=>urgency(rank(a))-urgency(rank(b))||Date.parse(rank(a))-Date.parse(rank(b))||0);
}
async function jobDates(rows){
 let data;
 try{data=await voyage('jobs')}catch{return}
 const dict=new Map(data.map(k=>[k.rid,k])),groups=new Map();
 for(const j of rows){
  const e=dict.get(j.rid);j.departure=e?.departure;
  if(!e?.stop)continue;
  const key=JSON.stringify(e.stop);if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(j);
 }
 for(const g of groups.values())if(g.length>1)for(const j of g)j.batch=g.map(o=>o.no);
 rows.sort((a,b)=>urgency(a.departure)-urgency(b.departure)||Date.parse(a.departure)-Date.parse(b.departure)||0);
}
function jobLabel(p,j){
 priority(p,j.departure);
 if(j.batch)el(p,'span','po-batch',j.batch.length+' sipariş · Aynı gemi');
}
async function matchOrders(p,r){
 const data=await voyage('matches',{rid:r.id});
 if(!p.isConnected||!data.some(j=>j.rid===r.id)||data.length<2)return;
 const v=root(p);v.classList.add('po-combine');
 title(v,'Aynı gemiye toplu teslimat');
 info(v,'Aynı liman ve tarih için eşleşen siparişleri kontrol edin. Seçtikleriniz tek kuryeye atanır. Her teslimat kendi koduyla tamamlanır.');
 if(!r.imo_number)hint(v,'IMO yok. Atamadan önce gemi adını ve liman ziyaretini doğrulayın.');
 for(const j of data){
  const l=el(v,'label','po-choice'),i=el(l,'input');i.type='checkbox';i.value=j.rid;i.checked=i.disabled=j.rid===r.id;
  const b=box(l);el(b,'b','',join(j.no,j.ship));info(b,join(j.port,j.imo&&'IMO '+j.imo,j.arrival&&'Varış '+j.arrival,j.departure&&'Ayrılış '+stamp(j.departure)+' TSİ'));
 }
}
function bundle(el){
 return Array.from(el.querySelectorAll('.po-choice input:checked')).map(i=>i.value);
}
if(!shop)setInterval(()=>{if(!document.hidden)document.querySelectorAll('.po-deadline').forEach(paintTime)},30000);

async function account(){
 if(document.hidden)return;
 try{
  const {data}=await api.auth.getSession(),uid=data?.session?.user?.id;
  if(!uid){if(seenUser)clear();paintChooser();return}
  if(seenUser&&seenUser!==uid)clear();seenUser=uid;
  const m=await call('member');if(seenUser!==uid)return;
  if(m.blocked){clear();await api.auth.signOut({scope:'local'});return}
  if(shipOwner!==uid){mountShips();await loadShips(uid)}else if(by('poShips')?.lang!==locale()) {mountShips();paintChooser()}by('poRequests')?.check?.();
 }catch{}
}
function history(p,c){
 const x=box(p,'po-record'),r=line(x);
 el(r,'strong','',types()[c.kind]);chip(r,progress()[c.state],c.state);
 info(x,join(stamp(c.created),c.reason));if(c.note)info(x,c.note);
 if(c.proposed)info(x,(c.state==='approved'?'Onaylanan saat · ':'Önerilen saat · ')+stamp(c.proposed)+' TSİ');
 if(c.decision)hint(x,c.decision);if(c.decided)info(x,'İşlem zamanı · '+stamp(c.decided));
 return x;
}
function requestPanel(kind,id,after){
 const customer=kind==='cancel'||kind==='return',schedule=kind==='reschedule';
 const {d,p}=dialog(({cancel:t('İptal talebi','Request cancellation'),return:t('İade talebi','Request return'),failed:'Teslimat gerçekleştirilemedi',reschedule:'Yeniden planlama talebi'})[kind]);
 hint(p,customer?t('Talebin siparişin tamamını kapsar. İnceleme sonuçlanana kadar sipariş durumun değişmez.','Your request covers the entire order. Its status stays unchanged until review.'):join(id.no,id.port));
 const opts=({cancel:['Vazgeçtim','Teslimat planım değişti','Yanlış sipariş verdim'],return:['Hasarlı ürün','Yanlış ürün','Eksik ürün','Ürün beklentimi karşılamadı'],failed:['Alıcıya ulaşılamadı','Gemi ayrıldı','Limana giriş sağlanamadı','Paket hasarlı','Teslimat reddedildi'],reschedule:['Gemi varış saati değişti','Alıcı talebi','Liman yoğunluğu','Araç arızası']})[kind];
 opts.push('Diğer');
 const eng=kind==='cancel'?['Changed my mind','Delivery plans changed','Ordered by mistake','Other']:['Damaged item','Wrong item','Missing item','Item did not meet expectations','Other'];
 const reason=field(p,t('Neden','Reason'),Object.fromEntries([['',t('Seçin','Choose a reason')],...opts.map((k,i)=>[k,t(k,eng[i])])]));
 const when=customer?null:field(p,'Önerilen tarih ve saat (TSİ)'+(schedule?'':' · İsteğe bağlı'),'datetime-local');
 const note=field(p,t('Açıklama','Details'),'area');note.placeholder=t('Gerekli bilgileri yazın. Teslimat kodu paylaşmayın.','Add details. Do not include delivery codes.');
 if(!customer)info(p,'Yönetim ekibine bildirilir. Teslimat açık kalır. Önerilen tarih yönetici onayıyla kesinleşir.');
 const out=status(p);
 button(p,t('Talebi gönder','Send request'),b=>run(b,out,async()=>{
  if(!reason.value)invalid(t('Bir neden seçin.','Select a reason.'));
  if(reason.value==='Diğer'&&note.value.trim().length<3)invalid(t('Lütfen nedenini açıklayın.','Please specify a reason.'));
  await call(customer?'request':'issue',{kind,...(customer?{no:id}:{rid:id.rid}),reason:reason.value,note:note.value.trim(),eta:when&&(schedule||when.value)?future(when):undefined});
  d.close();after();
 }),'po-main');
}
function order(result,no,state){
 void customerDeparture(result,no);
 const target=result.querySelector('#shipConversation')||result.querySelector('.pm-column');if(!target)return;
 const x=root(null);x.classList.add('po-card');target.before(x);
 title(x,t('İptal ve iade','Cancellations and returns'));
 if(!shipAccountUser){info(x,t('Talep açmak için siparişini hesabına bağla.','Link this order to your account to submit a request.'));return}
 const list=box(x);let key;
 const draw=loader(list,async p=>{
  const entries=await call('mine',{no});
  key=JSON.stringify(entries);
  if(!entries){info(p,t('Talep açmak için bu siparişin bağlı olduğu hesaba giriş yap.','Sign in with the account linked to this order.'));return}
  const pending=entries.find(c=>c.state==='open');
  if(pending){
   history(p,pending);
   const out=status(p);
   button(p,t('Talebimi geri çek','Withdraw request'),b=>run(b,out,async()=>{
    if(!confirm(t('Talebini geri çekmek istiyor musun?','Withdraw your request?')))return;
    await call('withdraw',{id:pending.id});draw();
   }));
  }else if(!['İptal Edildi','İade Edildi','Teklif Reddedildi'].includes(state)){
   const done=['Tamamlandı','Teslim Edildi'].includes(state);
   button(p,done?t('İade talebi oluştur','Request a return'):t('İptal talebi oluştur','Request cancellation'),()=>requestPanel(done?'return':'cancel',no,draw));
  }else hint(p,t('Bu sipariş kapandı.','This order is closed.'));
  const old=entries.filter(c=>c!==pending);
  if(old.length){const past=el(p,'details');el(past,'summary','',t('Talep geçmişi','Request history')+' · '+old.length);past.open=!pending;old.forEach(c=>history(past,c))}
 });
 const owner=shipAccountUser.id;
 x.id='poRequests';
 x.check=async()=>{
  if(!x.getClientRects().length||owner!==shipAccountUser?.id||document.querySelector('dialog[open]')||!key)return;
  try{
   const entries=await call('mine',{no});
   if(JSON.stringify(entries)!==key&&x.isConnected)draw(true);
  }catch{}
 };
 draw();
}

const stages={pickup:'Paketi alırken',dropoff:'Teslim ederken'};
function viewPicture(c){
 const {p}=dialog(stages[c.stage]);
 info(p,stamp(c.taken)+' TSİ');
 loader(box(p),async x=>{
  const img=el(x,'img','po-image');img.alt=stages[c.stage];
  img.src='data:image/jpeg;base64,'+(await call('picture',{id:c.id})).replace(/\s/g,'');
 })();
}
async function shrink(file){
 if(!file?.type.startsWith('image/')||file.size>25000000)invalid('25 MB altında bir fotoğraf seçin.');
 const url=URL.createObjectURL(file),img=new Image();
 try{
  img.src=url;await img.decode();
  const c=document.createElement('canvas');let size=1280;
  while(size>=420){
   const scale=Math.min(1,size/Math.max(img.width,img.height));
   c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const data=c.toDataURL('image/jpeg',.82).split(',')[1];
   if(data&&data.length<=650000)return data;
   size*=.72;
  }
  invalid('Daha küçük bir fotoğraf seçin.');
 }finally{URL.revokeObjectURL(url)}
}
function upload(j,kind,exists,after){
 const {d,p}=dialog(stages[kind]);
 hint(p,join(j.no,j.port));info(p,'Yalnızca paketi fotoğraflayın. Yüz, kimlik ve teslimat kodu görünmemeli.');
 const image=el(p,'img','po-image');image.hidden=true;image.alt='Paket önizlemesi';
 const input=el(p,'input','po-native');input.type='file';input.accept='image/*';input.hidden=true;
 const pick=button(p,'Fotoğraf seç veya çek',()=>input.click(),'','camera'),out=status(p);
 let data='';
 if(exists)info(p,'Kaydettiğinizde bu aşamadaki önceki fotoğrafınız değişir.');
 const save=button(p,'Fotoğrafı kaydet',b=>run(b,out,async()=>{
  if(!data)return;
  pick.disabled=true;
  try{await call('upload',{rid:j.rid,kind,image:data});d.close();after()}finally{pick.disabled=false}
 }),'po-main');
 save.disabled=true;
 input.onchange=()=>run(pick,out,async()=>{
  if(!input.files.length)return;
  data='';save.disabled=true;image.hidden=true;
  const file=input.files[0];input.value='';
  data=await shrink(file);image.src='data:image/jpeg;base64,'+data;image.hidden=false;save.disabled=false;
 });
}
function proofs(p,j){
 const draw=loader(p,async x=>{
  const data=await call('proof',{rid:j.rid});
  const grid=box(x,'po-pair');
  for(const [kind,label] of Object.entries(stages)){
   const cell=box(grid,'po-stage'),photos=data.photos.filter(k=>k.stage===kind);
   el(cell,'strong','',label);
   if(!photos.length)info(cell,'Fotoğraf yok');
   for(const k of photos)button(cell,stamp(k.taken),()=>viewPicture(k),'po-light','camera');
   if(rider)button(cell,photos.length?'Değiştir':'Fotoğraf ekle',()=>upload(j,kind,photos.length,draw),'','camera');
  }
  if(rider){
   const pending=data.issues.find(k=>k.state==='open');
   if(!pending){
    const buttons=box(x,'po-actions');
    button(buttons,'Teslimat gerçekleştirilemedi',()=>requestPanel('failed',j,draw),'po-risk','warn');
    button(buttons,'Yeniden planlama iste',()=>requestPanel('reschedule',j,draw),'','time');
   }else{history(x,pending);info(x,'Yönetim ekibinin yanıtı bekleniyor.')}
   if(data.issues.some(k=>k!==pending)){
    const old=el(x,'details');el(old,'summary','','Önceki bildirimler');for(const k of data.issues)if(k!==pending)history(old,k);
   }
  }else{
   if(data.issues.length)title(x,'Talep geçmişi');
   data.issues.forEach(c=>history(x,c));
  }
 });
 draw();return draw;
}
function proofDialog(rid,no){
 const {p}=dialog('Teslimat kayıtları');hint(p,no);proofs(box(p),{rid,no});
 if(screen!=='cases')button(p,'Talepleri incele',()=>{
  document.querySelectorAll('dialog.po[open]').forEach(x=>x.close());
  setActiveTab('cases');const input=by('opsAdmin').querySelector('input[type=search]');input.value=no;input.form.requestSubmit();
 },'po-main');
}
function adminOrder(p,r){
 if(!r.id)return;
 const x=root(p);x.classList.add('po-order');
 button(x,'Fotoğraflar ve talep geçmişi',()=>proofDialog(r.id,r.request_no),'po-light','camera');
}
function delivery(j){
 const form=by('verify');if(!form)return;
 const x=root(null);form.before(x);x.classList.add('po-tools');
 if(j.port){
  const a=el(x,'a','po-btn po-main','Navigasyonu başlat');icon(a,'map');
  a.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(j.port);
  a.target='_blank';a.rel='noopener noreferrer';info(x,'Haritada limanı ve terminal girişini doğrulayın.');
 }
 button(x,'Yönetime yaz',()=>chat({uid:activeUid},j.no),'','chat');
 priority(x,j.departure);
 if(j.batch)hint(x,'Aynı gemiye '+j.batch.length+' teslimat · '+j.batch.join(' / ')+'. Her paketi kendi teslimat koduyla doğrulayın.');
 title(x,'Teslimat fotoğrafları');info(x,'Fotoğrafları kodla teslimi tamamlamadan önce ekleyin.');
 watch=proofs(box(x),j);
}
function chat(c,no){
 const {p,d}=dialog(staff?c.name:'Yönetim ekibi');
 info(p,'Yalnızca kurye ve yönetim ekibi görebilir. Teslimat kodu paylaşmayın.');
 const past=button(p,'Önceki mesajlar',()=>read(true));past.hidden=true;
 const feed=box(p,'po-feed');feed.setAttribute('role','log');
 const note=field(p,'Mesaj','area',no?'#'+no+' · ':'');note.placeholder='Mesajınızı yazın…';
 const out=status(p),messages=new Map();let reading=false,again=false,first=true;
 async function read(older=false){
  if(document.hidden||!d.open)return;
  if(reading){again=true;return}
  reading=true;past.disabled=true;
  try{
   const rows=await call('thread',{uid:c.uid,before:older?Math.min(...messages.keys()):undefined});
   if(!d.open)return;
   const keep=feed.scrollHeight-feed.scrollTop,atEnd=keep-feed.clientHeight<68;
   const count=messages.size;rows.forEach(m=>messages.set(m.id,m));
   if(older||first)past.hidden=rows.length<50;
   if(first||count!==messages.size){
    feed.replaceChildren();
    if(!messages.size)info(feed,'Henüz mesaj yok. İlk mesajı siz gönderin.');
    for(const m of [...messages.values()].sort((a,b)=>a.id-b.id)){
     const bubble=box(feed,'po-msg'+(m.staff===staff?' po-me':''));
     el(bubble,'small','',join(m.staff?'Yönetim':'Kurye',stamp(m.created)));el(bubble,'div','',m.msg);
    }
    if(older)feed.scrollTop=feed.scrollHeight-keep;
    else if(atEnd||first)feed.scrollTop=feed.scrollHeight;
    tick();
   }
   first=false;
  }catch(e){warn(out,fail(e))}finally{reading=false;past.disabled=false;if(again){again=false;read()}}
 }
 button(p,'Gönder',b=>run(b,out,async()=>{
  const msg=note.value.trim();if(!msg)invalid('Mesajınızı yazın.');
  await call('send',{uid:c.uid,note:msg});if(note.value.trim()===msg)note.value='';
  feed.scrollTop=feed.scrollHeight;read();
 }),'po-main','chat');
 read();const interval=setInterval(read,7000);
 d.addEventListener('close',()=>{clearInterval(interval);if(staff&&reportRefresh)reportRefresh(true);tick()});
}
const periods={day:'Günlük',week:'Haftalık',month:'Aylık',year:'Yıllık',all:'Genel'};
function breakdown(c,period){
 const {p}=dialog(join(c.name,periods[period]));let n=0;
 const draw=loader(box(p),async x=>{
  const items=await call('log',{uid:c.uid,period,page:n});
  if(!items.length)hint(x,'Bu dönemde hareket yok.');
  for(const m of items.slice(0,25)){
   const r=box(x,'po-record'),l=line(r);el(l,'strong','',m.no);chip(l,types()[m.event],m.event);
   info(r,join(m.port,stamp(m.ts)));if(m.reason)info(r,m.reason);
   if(staff)button(r,'Teslimat kayıtları',()=>proofDialog(m.id,m.no),'po-light');
  }
  pages(x,items,n,i=>{n=i;draw()});
 });draw();
}
function reports(p,inbox=false){
 let period='day';
 if(!inbox)pills(p,periods,k=>{period=k;draw()});
 const draw=loader(box(p),async x=>{
  const range=period,items=await call('report',{period:range});
  if(!items.length){hint(x,'Aktif kurye bulunamadı.');return}
  if(inbox)items.sort((a,b)=>b.unread-a.unread);
  else{
   info(x,({day:'Bugün',week:'Bu hafta',month:'Bu ay',year:'Bu yıl',all:'Tüm dönemler'})[range]+' · Türkiye saati');
   if(staff){
    const sum=k=>items.reduce((n,c)=>n+Number(c[k]),0);
    const banner=box(x,'po-banner');
    stats(banner,[['Teslim edildi',sum('done')],['Başarısız deneme',sum('failed')],['Plan talebi',sum('reschedule')],['Aktif kurye',items.length]]);
   }
  }
  const cards=box(x,'po-grid');
  for(const c of items){
   const v=card(cards),l=line(v);title(l,c.name);chip(l,states[c.state],c.state);
   info(v,'Şu anda '+c.assigned+' aktif teslimat');
   if(!inbox)stats(v,[['Teslim edildi',c.done],['Ort. süre',c.minutes==null?'—':c.minutes+' dk'],['Başarısız deneme',c.failed],['Plan talebi',c.reschedule]]);
   const actions=row(v);
   if(!inbox)button(actions,'Ayrıntılar',()=>breakdown(c,range),'','chart');
   if(staff)button(actions,c.unread?c.unread+' yeni mesaj':'Mesaj yaz',()=>chat(c),c.unread?'po-main':'','chat');
  }
  if(!inbox)info(x,'Süre, çıkıştan kodla liman teslimine kadar geçen ortalama zamandır. Başarısız denemeler ve plan talepleri ayrı sayılır.');
 });
 if(staff)reportRefresh=draw;draw();
}

function openOrder(no,state){
 const tab=['new','review','quotes','orders','completed'].find(k=>matchesTab({status:state},k));
 if(!tab)return;
 document.querySelectorAll('dialog.po[open]').forEach(d=>d.close());
 setActiveTab(tab);by('search').value=no;renderRequests();
}
function decide(c,after){
 const finance=['cancel','return'].includes(c.kind);
 const {p,d}=dialog(join(c.request_no,types()[c.kind]));
 history(p,c);
 const choices=finance?{approved:'Talebi onayla',rejected:'Talebi reddet'}:{approved:'Teslimatı yeniden planla',closed:'Planı değiştirmeden kapat',rejected:'Talebi reddet'};
 if(finance&&+c.paid!==0){hint(p,'Net ödeme '+money(c.paid)+'. Onay için Ödeme Takibi bölümündeki iade kaydını tamamlayın.');delete choices.approved}
 const state=field(p,'Karar',{'':'Karar seçin',...choices});
 const when=field(p,'Yeni tarih ve saat (TSİ)','datetime-local',localDate(c.proposed));
 const msg=hint(p,finance?'Onay tüm siparişi kapatır. Bu işlem para transferi yapmaz.':'Mevcut kurye ile yeni tarih kesinleşir.');
 const sync=()=>{msg.hidden=state.value!=='approved';when.parentNode.hidden=finance||msg.hidden};sync();state.onchange=sync;
 const note=field(p,finance?'Müşteriye iletilecek açıklama':'Kuryeye iletilecek açıklama','area');
 const out=status(p);
 button(p,'Kararı kaydet',b=>run(b,out,async()=>{
  if(!state.value||note.value.trim().length<3)invalid('Karar seçip gerekçeyi yazın.');
  const eta=!when.parentNode.hidden?future(when):undefined;
  if(!confirm(c.request_no+' · '+choices[state.value]+' işlemini onaylıyor musunuz?'))return;
  await call('decide',{id:c.id,state:state.value,note:note.value.trim(),eta});d.close();after();tick();void loadRequests();
 }),'po-main');
}
function cases(p){
 let state='open',q='',n=0;
 pills(p,{open:'Açık',past:'Sonuçlanan',all:'Tümü'},v=>{state=v;go(0)});
 const form=box(p,'po-filters');
 const kind=field(form,'Talep türü',{'':'Tüm talepler',cancel:'İptal',return:'İade',failed:'Başarısız teslimat',reschedule:'Yeni teslimat tarihi'});
 kind.onchange=()=>go(0);
 search(form,'Talep no, müşteri, gemi veya liman',v=>{q=v;go(0)});
 const go=i=>{n=i;draw()};
 const draw=loader(box(p),async x=>{
  const items=await call('cases',{state,kind:kind.value||undefined,q,page:n});
  if(!items.length)hint(x,state==='open'?'İncelenecek talep yok.':'Bu filtrelere uygun kayıt yok.');
  for(const c of items.slice(0,25)){
   const customer=['cancel','return'].includes(c.kind),closed=['İptal Edildi','İade Edildi'].includes(c.status);
   const v=card(x),l=line(v);title(l,c.request_no);chip(l,c.status);
   info(v,join(c.customer_name,c.vessel_name,c.delivery_port));
   if(!customer)info(v,join('Kurye',c.courier));
   history(v,c);
   if(customer)info(v,join('Teklif '+money(c.quote_total),'Net tahsilat '+money(c.paid),c.demo?'Demo ödeme':''));
   const actions=row(v);
   if(c.state==='open'){
    if(!customer||managementRole==='superadmin')button(actions,'Değerlendir',()=>decide(c,draw),'po-main');
    else info(v,'Karar için ana yönetici yetkisi gerekir.');
   }
   if(!closed)button(actions,'Siparişi aç',()=>openOrder(c.request_no,c.status));
   button(actions,'Teslimat kayıtları',()=>proofDialog(c.rid,c.request_no),'po-light','camera');
  }
  pages(x,items,n,go);
 });refresh=draw;draw();
}
function access(c,d,after){
 const {p,d:panel}=dialog(c.blocked?'Hesabı etkinleştir':'Hesabı askıya al');
 title(p,c.email);
 hint(p,c.blocked?'Müşteri yeniden giriş yapabilir.':'Giriş ve hesap üzerinden yeni sipariş işlemleri engellenir. Açık siparişler otomatik iptal edilmez.');
 const note=field(p,'İşlem gerekçesi','area');const out=status(p);
 button(p,c.blocked?'Erişimi geri ver':'Askıya al',b=>run(b,out,async()=>{
  if(note.value.trim().length<5)invalid('En az 5 karakterlik bir gerekçe yazın.');
  const {error,data}=await db.functions.invoke('pv-access',{body:{uid:c.id,state:c.blocked?'restore':'block',note:note.value.trim()}});
  if(error||data?.message!=='ok')invalid('Hesap güncellenemedi. Yetkinizi ve pv-access işlevini kontrol edin.');
  panel.close();d.close();after();
 }),c.blocked?'po-main':'po-danger');
}
function customer(c,after){
 const {p,d}=dialog(c.name||'Müşteri profili');
 info(p,join(c.email,c.phone));stats(p,[['Son 12 ay',money(c.amount)],['Sipariş',c.orders]]);
 info(p,join('Kayıt '+stamp(c.created_at),'Son giriş '+stamp(c.last_sign_in_at)));
 button(p,c.blocked?'Hesabı etkinleştir':'Hesabı askıya al',()=>access(c,d,after),c.blocked?'':'po-risk');
 title(p,'Siparişler');
 loader(box(p),async x=>{
  const items=await call('customer',{uid:c.id});
  if(!items.length)hint(x,'Henüz sipariş yok.');
  for(const m of items){
   const v=box(x,'po-record'),l=line(v);
   el(l,'strong','',m.no);chip(l,m.status);
   info(v,join(stamp(m.at),m.ship,m.port,m.price!=null?money(m.price):''));
   if(['İptal Edildi','İade Edildi'].includes(m.status))button(v,'Talep geçmişi',()=>proofDialog(m.id,m.no),'po-light');
   else button(v,'Siparişi aç',()=>openOrder(m.no,m.status),'po-light');
  }
 })();
}
function customers(p){
 if(managementRole!=='superadmin'){hint(p,'Müşteri hesaplarını yalnızca ana yönetici görebilir.');return}
 let state='all',q='',n=0;
 const go=i=>{n=i;draw()};
 pills(p,{all:'Tüm müşteriler',blocked:'Askıya alınanlar'},v=>{state=v;go(0)});
 search(p,'Ad, telefon, e-posta veya talep numarası',v=>{q=v;go(0)});
 const draw=loader(box(p),async x=>{
  const records=await call('customers',{state,q,page:n});
  if(!records.length)hint(x,'Bu ölçütlerle müşteri bulunamadı.');
  const grid=box(x,'po-grid');
  for(const c of records.slice(0,25)){
   const v=card(grid),l=line(v);title(l,c.name||'İsimsiz müşteri');chip(l,c.blocked?'Askıda':'Aktif',c.blocked?'red':'mint');
   info(v,join(c.email,c.phone));stats(v,[['Sipariş',c.orders],['Son 12 ay',money(c.amount)]]);
   button(v,'Profili incele',()=>customer(c,draw));
  }
  pages(x,records,n,go);
 });draw();
}
function vendorForm(c,after){
 const {d,p}=dialog(c.id?'Tedarikçiyi düzenle':'Yeni tedarikçi');
 const name=field(p,'Firma adı','text',c.name,140);
 if(c.quotes)info(p,'Firma adını değiştirseniz de geçmiş teklifler bu kayıtta kalır.');
 const grid=box(p,'po-pair'),category=field(grid,'Ürün grubu','text',c.category,120),contact=field(grid,'Yetkili','text',c.contact,140);
 const phone=field(grid,'Telefon','tel',c.phone,40),email=field(grid,'E-posta','email',c.email,200);
 const note=field(p,'Satın alma notları','area',c.note),active=c.id?field(p,'Durum',{active:'Aktif',archive:'Arşivde'},c.active?'active':'archive'):null;
 const out=status(p);
 button(p,'Kaydet',b=>run(b,out,async()=>{
  if(name.value.trim().length<2)invalid('Firma adını yazın.');
  if(!email.checkValidity())invalid('E-posta adresini kontrol edin.');
  await call('vendor',{id:c.id,name:name.value.trim(),category:category.value.trim(),contact:contact.value.trim(),phone:phone.value.trim(),email:email.value.trim(),note:note.value.trim(),active:!active||active.value==='active'});
  d.close();after();
 }),'po-main');
}
async function directory(){
 const items=await call('vendors');
 const list=by('opsSource')||el(document.body,'datalist');list.id='opsSource';
 list.replaceChildren(...items.filter(v=>v.active).map(v=>new Option(v.category||'',v.name)));
 return items;
}
function vendors(p){
 const edit=['superadmin','sales'].includes(managementRole);
 const top=line(p);let archived=false,query='';
 pills(top,{a:'Aktif',b:'Arşiv'},v=>{archived=v==='b';filter()});
 if(edit)button(top,'Yeni tedarikçi',()=>vendorForm({},draw),'po-main','add');
 const q=field(p,'Firma, yetkili veya ürün grubu','search');q.oninput=()=>{query=q.value.trim().toLocaleLowerCase('tr');filter()};
 const host=box(p);let items=[];
 function filter(){
  host.replaceChildren();const grid=box(host,'po-grid');
  for(const c of items.filter(v=>v.active!==archived&&join(v.name,v.category,v.contact,v.phone).toLocaleLowerCase('tr').includes(query))){
   const v=card(grid),r=line(v);title(r,c.name);if(c.category)chip(r,c.category);
   if(c.contact||c.email||c.phone)info(v,join(c.contact,c.phone,c.email));
   stats(v,[['Teklif',c.quotes],['Seçilen',c.chosen],['Ort. birim',c.avg==null?'—':money(c.avg)]]);
   if(c.note)hint(v,c.note);if(edit)button(v,'Düzenle',()=>vendorForm(c,draw));
  }
  if(!grid.childElementCount)hint(host,'Bu görünümde tedarikçi yok.');
 }
 async function draw(){
  try{items=await directory();filter()}catch(e){host.replaceChildren();warn(status(host),fail(e));button(host,'Tekrar dene',draw)}
 }
 draw();
}
function page(tab){
 const host=by('opsAdmin');if(!host)return false;
 screen=tab;refresh=reportRefresh=null;
 const fn={cases,customers,vendors,riders:p=>reports(p),dispatch:p=>reports(p,true)}[tab];
 host.hidden=!fn;host.replaceChildren();
 if(!fn)return false;
 fn(stack(host));return true;
}
function toolbar(){
 const x=root(null);bar=x;by('empty').before(x);x.id='poBar';x.classList.add('po-card');
 const head=line(x),s=field(head,'Müsaitlik durumu',states,'ready'),now=el(s.previousElementSibling,'i','po-dot');s.disabled=true;
 const out=status(x);let previous='ready';
 const show=v=>{previous=s.value=v||'ready';now.className='po-dot '+previous};
 s.onchange=()=>run(s,out,async()=>{
  const v=s.value;
  try{await call('availability',{state:v});show(v);out.textContent=v==='ready'?'Yeni teslimatlar alabilirsiniz.':'Yeni atamalar durduruldu. Mevcut teslimatlar devam eder.'}catch(e){show(previous);throw e}
 });
 const grid=box(x,'po-pair');
 button(grid,'Teslimat özeti',()=>reports(dialog('Teslimat özeti').p),'po-main','chart');
 const contact=button(grid,'Mesajlar',()=>chat({uid:activeUid}),'po-main','chat');
 contact.title='Yönetim ekibiyle iletişim';const badge=el(contact,'span','po-badge');
 for(const b of document.querySelectorAll('#dash>.hubAction')){grid.append(b);b.classList.add('po-btn')}
 x.sync=data=>{
  if(!x.initial)out.textContent='';if(!s.disabled&&s!==document.activeElement||!x.initial){show(data.state);s.disabled=false;x.initial=true}
  badge.textContent=data.messages||'';badge.hidden=!data.messages;
 };
 x.err=()=>{if(!x.initial)warn(out,'Müsaitlik okunamadı. Otomatik tekrar denenecek.')};
}
let fetching=false;
async function tick(){
 if(!timer||document.hidden||fetching)return;
 fetching=true;
 try{
  const a=await call('counts'),prev=lastCounts;lastCounts=a;
  if(staff){
   for(const [id,num] of [['ops-cases',a.cases],['ops-dispatch',a.messages]]){
    const x=by(id);x.hidden=!num;x.textContent=num||'';
   }
   if(prev&&(a.cases!==prev.cases||a.revision!==prev.revision))refresh?.(true);
   if(reportRefresh&&!document.querySelector('dialog.po[open]')&&!by('opsAdmin').contains(document.activeElement))reportRefresh(true);
  }else{
   bar?.sync(a);
   if(prev&&(a.cases!==prev.cases||a.revision!==prev.revision))watch?.(true);
  }
 }catch{bar?.err()}finally{fetching=false}
}
function start(){
 if(timer)return;
 if(rider)toolbar();
 if(staff)directory().catch(()=>{});
 timer=setInterval(tick,localStorage.pvLite==='1'?60000:15000);tick();
}
function clear(){
 ++epoch;seenUser='';watch=refresh=reportRefresh=lastCounts=null;
 clearInterval(timer);timer=null;bar?.remove();bar=null;
 by('opsSource')?.remove();by('poShips')?.remove();++shipSeq;vessels=[];chosen=shipOwner='';manual=false;if(chooser){chooser.remove();chooser=null}
 if(staff){page('');for(const id of ['ops-cases','ops-dispatch']){by(id).textContent='';by(id).hidden=true}}
 for(const d of document.querySelectorAll('dialog.po'))d.close();
}
if(staff&&!by('adminSection').classList.contains('hidden'))start();
if(rider&&!by('dash').hidden){start();const current=jobs.find(j=>j.rid===selected);if(current&&by('verify'))delivery(current)}
if(shop){
 api.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')clear();else setTimeout(account,0)});
 new MutationObserver(()=>{paintChooser();account()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 setInterval(account,60000);account();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)shop?account():tick()});
return {page,start,clear,delivery,adminOrder,order,paintChooser,departureValue,sortOrders,priority,jobDates,jobLabel,matchOrders,bundle,voyage,roster:()=>call('roster').catch(()=>[])};
})();
