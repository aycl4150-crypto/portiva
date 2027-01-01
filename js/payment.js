let prPayment=null;
const pvPayFlow=(()=>{
 const page=()=>pmBy('shipDemoPayOverlay'),t=(tr,en)=>pmText(tr,en);
 const save=p=>{
  try{sessionStorage.setItem(p.key,JSON.stringify({id:p.id,points:p.points,gifts:p.gifts,token:p.token}));return true}catch{return false}
 };
 async function rpc(p,op){
  const a={no:p.args.p_request_no,phone:p.args.p_phone,rev:p.offer.revision,coupon:p.id,points:p.points,
   gifts:p.gifts,token:p.token,expected:p.net,earned:p.earned,giftpts:p.giftpts};
  const req=supabaseClient.rpc('pv_secure_pay',{op,a});
  const {data,error}=await (req.abortSignal&&AbortSignal.timeout?req.abortSignal(AbortSignal.timeout(22000)):req);
  if(error||!data)throw error||Error();return data
 }
 function close(silent=false){
  const el=page();if(!el||el.style.display==='none')return;
  const p=el.pay;if(p?.busy&&p.current())return;
  if(p){p.version++;p.surface=null;p.ready=false}
  for(const child of el.locked||[])child.inert=false;el.locked=[];
  el.pay=null;el.style.display='none';el.replaceChildren();
  document.body.classList.remove('pvx-checkout','pvx-sending');
  if(!silent)window.pvRoute?.schedule();
  p?.action.querySelector('.pvx-go')?.focus({preventScroll:true})
 }
 function message(p,text){
  if(!p.current())return;
  const note=p.action.querySelector('.pvx-note');if(note){note.textContent=text;note.hidden=false;note.scrollIntoView({block:'center'})}
 }
 async function settle(p,send=false){
  if(p.busy||!p.current()||!p.token)return;
  p.busy=true;document.body.classList.add('pvx-sending');p.action.inert=true;
  const reject=p.action.closest('.track-decision')?.querySelector('.track-reject');if(reject)reject.disabled=true;
  const el=p.surface;
  if(el){el.querySelector('.pvx-content').inert=true;el.querySelector('.pvx-back').disabled=true;
   const b=el.querySelector('[data-demo-submit]');b.disabled=true;b.textContent=t('Kontrol ediliyor…','Checking…')}
  let result;
  try{
   if(send)result=await rpc(p,'finish');
  }catch{}
  if(!result?.done){try{result=await rpc(p,'status')}catch{}}
  p.busy=false;p.action.inert=false;document.body.classList.remove('pvx-sending');
  if(!p.current()||p!==prPayment)return;
  if(typeof result?.done==='boolean'){p.token=null;save(p)}
  if(result?.done){
   try{sessionStorage.removeItem(p.key)}catch{}
   if(el){el.innerHTML=`<div class="pvx-done" role="status"><span>✓</span><strong>${t('Demo ödeme tamamlandı','Demo payment complete')}</strong>${t('Sipariş takibine dönüyorsun.','Returning to your order.')}</div>`;await new Promise(r=>setTimeout(r,850))}
   if(!p.current()||p!==prPayment)return;
   close();p.action.inert=true;await window.pvLookup();window.pvMember?.sync(true);return
  }
  close();const go=p.action.querySelector('.pvx-go');
  go.textContent=p.token?t('Ödeme durumunu kontrol et','Check payment status'):p.label;
  const group=p.action.closest('.track-decision');
  if(group?.querySelector('.track-reject'))group.querySelector('.track-reject').disabled=!!p.token;
  message(p,p.token?t('Ödeme sonucu henüz doğrulanamadı. Yeniden ödeme yapılmayacak.','Payment not confirmed. No automatic retry.'):t('Ödeme tamamlanmadı. Kuponun ve Coin’lerin kullanılmadı.','Payment incomplete. Your coupon and Coins were not spent.'));
  if(!p.token&&!p.action.querySelector('.pvExtra'))void pvCrew.extraOrder(p)
 }
 async function load(action,no,phone,snapshot){
  const owner=shipAccountUser?.id,offer=currentShipShopOffer,args={p_request_no:no,p_phone:phone};
  const current=()=>action.isConnected&&offer===currentShipShopOffer&&owner===shipAccountUser?.id;
  if(!owner){action.textContent=t('Ödeme için giriş yap ve siparişi hesabına bağla.','Sign in and link your order to pay.');return}
  action.innerHTML='<div class="pvx-skel"></div>';
  if(pmDetail.data.quote_decision==='accepted'){
   const {data,error}=snapshot?{data:snapshot}:await supabaseClient.rpc('pv_demo_options',args);
   if(!current())return;
   if(error||!data){action.textContent=t('Durum alınamadı. Siparişi yenile.','Refresh to verify status.');return}
   action.liveState=JSON.stringify(data);
   if(data.done){
    const r=data.receipt;
    action.innerHTML=`<b style="color:#11674e">✓ ${t('Demo ödeme tamamlandı','Demo payment completed')}</b><div class="prBill">${r?.discount?`<div>${t('Kupon indirimi','Coupon')} <b>−${trackMoney(r.discount)}</b></div>`:''}<div>${trackMoney(r?.net||0)}</div></div>`;
    void pvCrew.receipt(action,args,current);return
   }
  }
  const key=['pv:pay',owner,no,offer.revision].join(':');let draft={};
  try{draft=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
  const label=pmDetail.data.quote_decision==='accepted'?t('Ödemeye geç','Continue to payment'):t('Teklifi onayla ve ödemeye geç','Accept and continue to payment');
  const p=prPayment={action,args,offer,key,owner,current,label,version:0,id:window.pvMember?.useCoupon(no)||draft.id||null,points:draft.points||0,gifts:[],token:draft.token||null};
  action.innerHTML=`<p class="pvx-note" role="status" hidden></p><button type="button" class="track-accept pvx-go">${label}</button>`;
  action.querySelector('.pvx-go').onclick=()=>show();
  if(p.token)await settle(p);else await pvCrew.extraOrder(p)
 }
 function show(){
  const p=prPayment;if(!p?.current()||p.busy||p.extraPending||p.surface)return;
  if(!navigator.onLine&&!p.token){message(p,t('Ödemeye geçmek için bağlantını kontrol et.','Reconnect to continue.'));return}
  if(p.token)return settle(p);
  const el=page(),d=pmDetail.data,esc=v=>escapeHTML(String(v??''));
  window.pvRoute?.remember();el.pay=p;p.surface=el;
  el.innerHTML=`<div class="pvx-top"><div><button class="pvx-back" aria-label="${t('Siparişe dön','Back to order')}"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><img src="assets/ui/image-06.svg" alt="PORTIVA"><span>Demo</span></div></div>
  <div class="pvx-content"><div class="pvx-title"><h1 id="pvPayTitle">${t('Ödeme','Payment')}</h1><span>#${esc(d.request_no)}</span></div>
  <div class="pvx-grid"><div class="pay43">
   <style>
   .pvx-grid .pay43{min-width:0;overflow-wrap:anywhere}
   .pay43 .px-card{border:0;border-radius:0;box-shadow:none;margin:0;padding:0}
   .pay43 .px-card+.px-card{border-top:1px solid #e4ebf1}
   .pay43 .px-card button.px-open{padding:14px 0 4px}
   .pay43 .px-copy strong{font-size:17px;line-height:1.35}
   .pay43 .payHd{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:17px;color:#081d32}
   .pay43 .payHd span{background:#edf3f8;color:#39546a;font-size:13px;padding:5px 10px;border-radius:20px}
   .pay43 .voy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px;font-size:15px;color:#112c45}
   .pay43 .voy small{margin:0 0 4px}
   .pay43 .voy b{display:block;font-weight:650}
   .pay43 .pvx-ticket{flex-wrap:wrap}
   .pay43 .pvx-ticket select{min-width:0;max-width:100%;flex:1 1 185px}
   .pay43 .pvx-box,.pay43 .crewPay{box-shadow:0 3px 10px #102e4805}
   .pay43 .ship43 section{margin-bottom:0!important}
   </style>
   <section class="pvx-box"><strong class="payHd">${t('Teklifindeki ürünler','Your items')}<span>${(d.items||[]).reduce((sum,i)=>sum+(+i.quantity||1),0)} ${t('adet','pcs')}</span></strong>
    ${(d.items||[]).map((i,j)=>renderTrackItem(i,j,d.request_no,d.delivery_port)).join('')}</section>
   <section class="pvx-box"><strong class="payHd">${t('Liman teslimatı','Port delivery')}<span>UTC+3</span></strong>
    <div class="voy">${[
     [t('Gemi','Vessel'),d.vessel_name],[t('Liman','Port'),d.delivery_port],
     [t('Varış','Arrival'),d.eta_date?pmDate(d.eta_date)+' '+(/^ETA (\d\d:\d\d)/.exec(d.delivery_note||'')?.[1]||''):''],
     [t('Ayrılış','Departure'),d.pv_departure&&Number.isFinite(Date.parse(d.pv_departure))?new Date(d.pv_departure).toLocaleString(shipLang==='en'?'en-GB':'tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'}):'']
    ].filter(x=>x[1]).map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div><div class="ship43"></div></section>
   <div class="pvx-box pvx-ticket"><label for="pvxCoupon">${t('İndirim kuponu','Discount coupon')}</label><select id="pvxCoupon" disabled><option>…</option></select></div>
   <section class="crewPay" aria-live="polite"></section>
  </div><div>
   <div class="pvx-box"><strong>${t('Ödeme yöntemi','Payment method')}</strong><div class="pvx-card"><i></i><div>PORTIVA ${t('test kartı','test card')}<small>••••   ••••   ••••   4242</small></div><b>✓</b></div>
   <small>${t('Bu bir demo işlemidir. Gerçek ödeme alınmaz.','Simulation only. No real payment is taken.')}</small></div>
   <div class="pvx-box"><strong>${t('Ödeme özeti','Payment summary')}</strong><div class="prBill"><div class="pvx-skel"></div></div></div>
  </div></div></div>
  <div class="pvx-foot"><div><button class="pvx-price"><small>${t('Ödenecek tutar','Total due')} ↗</small><strong>…</strong></button><button type="button" class="track-accept" data-demo-submit disabled>${t('Demoyu tamamla','Complete demo')} →</button></div></div>`;
  el.locked=[...document.body.children].filter(x=>!x.inert&&x!==el&&!x.contains(el)&&x.matches('header,main,footer'));
  for(const child of el.locked)child.inert=true;
  document.body.classList.add('pvx-checkout');el.style.display='flex';window.pvRoute?.schedule();
  const q=s=>el.querySelector(s),pick=q('#pvxCoupon'),bill=q('.prBill');
  q('.pvx-back').onclick=()=>close();q('.pvx-back').focus();q('.pvx-content').scrollTop=0;
  q('.pvx-price').onclick=()=>bill.scrollIntoView({block:'center'});
  el.onkeydown=e=>{if(e.key==='Escape')close();if(e.key==='Tab'){
   const all=[...el.querySelectorAll('button,select,input,summary')].filter(x=>!x.disabled&&x.offsetWidth);
   if(e.target===(e.shiftKey?all[0]:all.at(-1))){e.preventDefault();(e.shiftKey?all.at(-1):all[0])?.focus()}
  }};
  p.calculate=async()=>{pick.disabled=true;save(p);q('.pvx-price strong').textContent='…';bill.innerHTML='<div class="pvx-skel"></div>';const data=await rpc(p,'preview');if(data.done&&p.surface&&p.current()){close();void window.pvLookup()}return data};
  p.problem=()=>{
   if(!p.surface)return;
   if(!navigator.onLine){close();message(p,t('Bağlantın kesildi. Seçimlerin korundu.','Offline. Choices saved.'));return}
   bill.textContent=t('Tutar doğrulanamadı.','Total unavailable.');const panel=q('.crewPay');panel.textContent=t('Kontrol edilemedi. Bağlantını ve teklifin geçerliliğini kontrol et. ','Check your connection and quote validity. ');
   const retry=document.createElement('button');retry.textContent=t('Tekrar dene','Retry');retry.onclick=()=>pvCrew.preview(p);panel.append(retry);
   if(p.id||p.points){const clear=document.createElement('button');clear.textContent=t('İndirimleri sıfırla','Reset discounts');clear.onclick=()=>{p.id=null;p.points=0;pvCrew.preview(p)};panel.append(clear)}
  };
  p.repaint=r=>{
   save(p);pick.replaceChildren(new Option(r.coupons.length?t('Kupon seç','Select coupon'):t('Kullanılabilir kupon yok','No coupons available'),''));
   r.coupons.forEach((c,i)=>pick.add(new Option((c.kind==='campaign'?t('Kampanya','Campaign'):c.kind==='welcome'?t('Hoş geldin','Welcome'):t('Referans','Referral'))+' '+(i+1)+' · %10',c.id)));
   pick.value=p.id||'';pick.disabled=!r.coupons.length;
   pick.onchange=()=>{p.id=pick.value||null;p.points=0;pvCrew.preview(p)};
   const line=(k,v,save=false)=>`<div class="pvx-line${save?' pvx-minus':''}">${k}<b>${save?'−':''}${trackMoney(v)}</b></div>`;
   bill.innerHTML=(+d.quote_total===+r.due?PVValue.breakdown(d.quote_note,r.due,shipLang==='en'):'')+(r.discount||p.points||p.gifts.length?line(t('Ara toplam','Subtotal'),r.due):'')+(p.id?line(t('Kupon indirimi','Coupon'),r.discount,true):'')+(p.points?line('PORTIVA Coin',p.points,true):'')+(p.gifts.length?line(t('Hediye','Gifts')+' × '+p.gifts.length+' · '+p.giftpts+' P',0):'')+line(t('Toplam','Total'),p.net);
   const delivery=bill.querySelector('section');
   if(delivery)q('.ship43').replaceChildren(delivery);
   q('.pvx-price strong').innerHTML=trackMoney(p.net)
  };
  q('[data-demo-submit]').onclick=()=>{
   if(!p.ready||p.busy||p.token||!p.current())return;
   if(!navigator.onLine){close();message(p,t('Çevrimdışısın. Seçimlerin korundu.','Offline. Choices saved.'));return}
   p.token=crypto.randomUUID();
   if(!save(p)){p.token=null;close();message(p,t('Devam etmek için tarayıcı depolamasına izin ver.','Allow browser storage to continue.'));return}
   void settle(p,true)
  };
  p.preview=pvCrew.preview(p)
 }
 addEventListener('online',()=>{if(prPayment?.current()&&prPayment.token)void settle(prPayment)});
 return {show,close,load}
})();
function prLoadPayment(...a){return pvPayFlow.load(...a)}
function showShipDemoPayment(){return pvPayFlow.show()}
function closeShipDemoPayment(silent=false){pvPayFlow.close(silent)}

