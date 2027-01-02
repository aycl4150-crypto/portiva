let prPayment=null;
const pvPayFlow=(()=>{
 const page=()=>pmBy('shipDemoPayOverlay'),t=(tr,en)=>pmText(tr,en);
 const save=p=>{
  try{sessionStorage.setItem(p.key,JSON.stringify({id:p.id,points:p.points,gifts:p.gifts,token:p.token}));return true}catch{return false}
 };
 async function rpc(p,op){
  const a={no:p.args.p_request_no,phone:p.args.p_phone,rev:p.offer.revision,coupon:p.id,points:p.points,
   gifts:p.gifts,token:p.token,expected:p.net,earned:p.earned,giftpts:p.giftpts};
  const req=op==='finish'?supabaseClient.rpc('pv49_cards',{op,a:{id:p.card49,pay:a}}):supabaseClient.rpc('pv_secure_pay',{op,a});
  const {data,error}=await (req.abortSignal&&AbortSignal.timeout?req.abortSignal(AbortSignal.timeout(22000)):req);
  if(error||!data)throw error||Error();return data
 }
 function close(silent=false){
  const el=page();if(!el||el.style.display==='none')return;
  const p=el.pay;if(p?.busy&&p.current())return;
  if(p){p.version++;p.surface=null;p.ready=false}
  for(const child of el.locked||[])child.inert=false;el.locked=[];
  el.release46?.();el.release46=null;el.pay=null;el.style.display='none';el.replaceChildren();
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
   if(el){el.innerHTML=`<div class="pvx-done" role="status"><span>✓</span><strong>${t('Demo ödeme tamamlandı','Demo payment complete')}</strong>${t('Sipariş takibine dönüyorsun.','Returning to your order.')}</div>`;await new Promise(r=>setTimeout(r,1150))}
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
  const el=page(),d={...pmDetail.data,pv_departure:pmDetail.departure47||pmDetail.data.pv_departure},esc=v=>escapeHTML(String(v??''));
  window.pvRoute?.remember();el.pay=p;p.surface=el;
  const count45=(d.items||[]).reduce((n,i)=>n+(Number(i.quantity)||1),0);
  const date45=(v,timed)=>new Date(v).toLocaleString(shipLang==='en'?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',year:'numeric',...(timed?{hour:'2-digit',minute:'2-digit'}:{})});
  el.innerHTML=`<div class="pvx-top" ><div><button class="pvx-back" aria-label="${t('Siparişe dön','Back to order')}"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><img src="assets/ui/image-06.svg" alt="PORTIVA"><span>Demo</span></div></div>
  <div class="pvx-content"><div class="pvx-title"><h1 id="pvPayTitle">${t('Ödeme','Payment')}</h1><span><span class="ref46">${t("Sipariş","Order")} </span>#${esc(d.request_no)}</span></div>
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

   .pvx-grid.pay45{align-items:start;gap:12px 20px;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr)}
   .pay45>.pvx-box{margin:0;padding:16px;min-width:0}
   .pay45 .method45{grid-column:1;grid-row:1}
   .pay45 .benefit45{grid-column:1;grid-row:2}
   .pay45 .total45{grid-column:2;grid-row:1/3}
   .pay45 .pay43{grid-column:1/-1}
   .pay45 .pvx-box>strong{cursor:default}
   .pay45 .pvx-card{padding:10px 12px;margin:10px 0 6px;gap:12px}
   .pay45 .pvx-card i{flex:none}
   .pay45 .pvx-ticket{gap:6px 12px;padding:12px 0;border-bottom:1px solid #e3eaf0}
   .pay45 .pvx-ticket label,.pay45 .crewLine strong{font-size:14px;font-weight:600;color:#284258}
   .pay45 .pvx-ticket span{font-size:13px;color:#556b7d}
   .pay45 [hidden]{display:none!important}
   .pay45 .crewPay{padding:12px 0 0;border:none;box-shadow:none;margin:0;border-radius:0}
   .pay45 .crewLine{display:flex;align-items:center;justify-content:space-between;margin:0}
   .pay45 .crewLine b{font-size:14px;font-variant-numeric:tabular-nums}
   .pay45 .crewPay p{margin:10px 0 0;background:#eaf8f2;color:#096249;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:700;line-height:1.4}
   .pay45 .crewPay p small{color:#245d50;margin-top:3px;font-size:13px;line-height:1.4}
   .pay45 .crewInput{display:flex;gap:8px;flex-wrap:wrap}
   .pay45 .crewInput input{min-width:0;flex:1 1 95px}
   .pay45 .crewInput button{min-height:42px}
   .pay45 .crewPay summary{font-size:13px;color:#476075;font-weight:500;margin-top:7px}
   .pay45 .pay43>summary{display:flex;align-items:center;justify-content:space-between;gap:14px;list-style:none}
   .pay43>summary::-webkit-details-marker{display:none}
   .pay43>summary:after{content:'';width:9px;height:9px;flex:none;border:solid #18364b;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 6px 5px}
   .pay43[open]>summary:after{transform:rotate(225deg);margin-top:9px}
   .pay43 .voy45{margin-top:16px;border-top:1px solid #dfe7ee;padding-top:14px}
   .pay43 .px-card .px-meta{gap:4px 10px;font-size:13px}
   .pay43 .px-meta span+span:before{content:none}
   .pay43 .px-open{grid-template-columns:clamp(82px,23vw,110px) minmax(0,1fr)}
   .pay43 .px-copy strong{font-size:16px}
   .pay45 .pvx-line b,.sheet45 b{white-space:nowrap}
   .sheet45{position:fixed;inset:auto 0 0;margin:0 auto;padding:18px 20px calc(22px + env(safe-area-inset-bottom));width:min(100%,540px);max-width:100%;max-height:84dvh;background:white;color:#081d32;border:0;border-radius:22px 22px 0 0;overflow:auto}
   .sheet45::backdrop{background:#071b30a8}
   .sheet45 .head45{display:flex;align-items:center;justify-content:space-between;background:white;color:inherit;position:static;padding:0}
   .sheet45 button{width:44px;height:44px;background:#eff4f8;border:none;border-radius:50%;font-size:22px;color:inherit}
   @media(max-width:720px){
    .pvx-content>.pvx-title{padding:12px 0}
    .pvx-content>.pvx-title h1{font-size:23px}
    .pay45>.pvx-box{padding:14px;margin-bottom:10px}
    .pay45 .pvx-ticket select{flex-basis:100%;width:100%}
    .pay45 .pvx-line,.sheet45 .pvx-line{gap:8px;font-variant-numeric:tabular-nums}
    .pay45 .pvx-card small{font-size:12px}
   }

   .mark46,.ref46{display:none}
   @media(min-width:721px) and (max-width:880px){
    .pvx-grid.pay45{display:block;max-width:660px}
    .pay45>.pvx-box{margin-bottom:12px}
    .pvx-content>.pvx-title,.pvx-top>div,.pvx-foot>div{max-width:660px}
   }
   @media(min-width:881px){
    #shipDemoPayOverlay.pvx-page{background:#f3f6fa}
    .pvx-top>div,.pvx-content>.pvx-title,.pvx-grid.pay45{width:min(100% - 72px,1112px)}
    .pvx-top>div{min-height:72px}
    .pvx-top img{width:150px}
    .pvx-content>.pvx-title{padding:clamp(20px,4vh,42px) 0 22px}
    .pvx-title h1{font-size:34px;letter-spacing:-1px}
    .pvx-title>span{font-size:15px;color:#354e65}
    .pvx-title .ref46{display:inline;color:#63788a;font-weight:450}
    .pvx-grid.pay45{grid-template-columns:minmax(0,1.39fr) minmax(350px,1fr);gap:18px 26px;align-items:start;padding-bottom:36px}
    .pay45>.pvx-box{padding:clamp(20px,2vw,28px);border:1px solid #dce5ee;border-radius:18px;box-shadow:0 3px 8px #0a294205}
    .pay45>.pvx-box>strong{display:flex;gap:11px;align-items:center;font-size:20px;letter-spacing:-.35px}
    .mark46{display:block;color:#d8470d}
    .pay45 .pvx-card{margin:19px 0 10px;border:1px solid #c5d6e5;border-radius:12px;padding:17px 18px;background:#f5f9fc;gap:16px;font-size:16px}
    .pay45 .pvx-card i{width:64px;height:43px;box-shadow:0 3px 7px #122a4421}
    .pay45 .pvx-card i:before{top:12px;left:9px;width:14px;height:10px}
    .pay45 .pvx-card b{background:#13765a;color:white;border-radius:50%;width:23px;height:23px;display:grid;place-items:center;font-size:14px}
    .pay45 .pvx-card small{font-size:15px;letter-spacing:1.1px}
    .pay45 .method45>small{font-size:14px}
    .pay45 .pvx-ticket{padding:19px 0;font-size:16px}
    .pay45 .pvx-ticket label,.pay45 .crewLine strong{font-size:16px;color:#173149}
    .pay45 .pvx-ticket span{font-size:15px}
    .pay45 .crewPay{padding-top:16px}
    .pay45 .crewLine b{padding:4px 11px;border-radius:8px;background:#fff2e8;color:#993f0d;font-size:15px}
    .pay45 .crewPay summary{font-size:14px}
    .pay45 .crewPay p{margin-top:16px;padding:14px 17px;font-size:16px;background:#eaf7f2}
    .pay45 .crewPay p small{font-size:14px}
    .pay45 .pay43{grid-column:1;grid-row:3;padding-block:18px}
    .pay45 .pay43>summary{font-size:17px}
    .pay45 .pay43>summary small{display:block;font-size:15px}
    .pay45 .total45{grid-column:2;grid-row:1/4;box-shadow:0 10px 30px #0b25430a;position:sticky;top:20px;padding:0;overflow:hidden}
    .pay45 .total45>strong{background:#0b233b;color:white;padding:22px 26px}
    .total45 .mark46{color:#ff895b}
    .pvx-page .total45>.prBill{margin:0;padding:16px 26px 0}
    .pvx-page .total45 .pvx-line{font-size:16px!important;padding:12px 0!important;gap:14px;flex-wrap:wrap;font-variant-numeric:tabular-nums}
    .total45 .pvx-line b{margin-left:auto;color:#0e263f}
    .total45 .pvx-minus b{color:inherit}
    .pvx-page .total45 .pvx-line:last-child{font-size:17px!important;padding:21px 0 0!important;margin-top:12px}
    .total45 .pvx-line:last-child b{font-size:clamp(22px,2vw,27px);letter-spacing:-.6px}
    .total45 .pvx-foot{padding:21px 26px 26px;box-shadow:none;border:none}
    .total45 .pvx-foot>div{width:100%;margin:0}
    .total45 .pvx-price{display:none}
    .total45 .pvx-foot button[data-demo-submit]{width:100%;max-width:none;min-height:56px;font-size:17px;background:#0b233b;color:white;transition:background .16s}
    .total45 .pvx-foot button[data-demo-submit]:hover{background:#193d61}
   }
   @media(min-width:881px) and (max-height:580px){.pay45 .total45{position:static}}
   </style>
   <div class="pvx-grid pay45">
   <div class="pvx-box method45"><strong><svg class="mark46" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 5h18v14H3z M3 10h18 M7 15h3"/></svg>${t('Ödeme yöntemi','Payment method')}</strong><div class="cards49" data-no-translate></div>
   <small>${t('Bu bir demo işlemidir. Gerçek ödeme alınmaz.','Simulation only. No real payment is taken.')}</small></div>

   <section class="pvx-box benefit45">
    <strong><svg class="mark46" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M9 5v2m0 4v2m0 4v2"/></svg>${t('İndirimler ve kazanımlar','Discounts & rewards')}</strong>
    <div class="pvx-ticket"><label for="pvxCoupon">${t('İndirim kuponu','Coupon')}</label><span id="no45">…</span><select hidden id="pvxCoupon" disabled></select></div>
    <div class="crewPay" aria-live="polite"></div>
   </section>
   <div class="pvx-box total45"><strong><svg class="mark46" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M5 3h14v18l-3.5-2L12 21l-3.5-2L5 21z M9 8h6m-6 5h6"/></svg>${t('Ödeme özeti','Payment summary')}</strong><div class="prBill"><div class="pvx-skel"></div></div><div class="chosen49"></div></div>

   <details class="pvx-box pay43"><summary><span>${t('Sipariş detayları','Order details')}<small>${esc([count45+t(' ürün',' items'),d.vessel_name,d.delivery_port].filter(Boolean).join(' · '))}</small></span></summary>
    ${(d.items||[]).map((i,j)=>renderTrackItem(i,j,d.request_no,d.delivery_port)).join('')}
   <section class="voy45"><strong class="payHd">${t('Liman teslimatı','Port delivery')}<span>UTC+3</span></strong>
    <div class="voy">${[
     [t('Gemi','Vessel'),d.vessel_name],[t('Liman','Port'),d.delivery_port],
     [t('Varış','Arrival'),d.eta_date?date45(String(d.eta_date).slice(0,10)+'T12:00:00+03:00',false)+' '+(/^ETA (\d\d:\d\d)/.exec(d.delivery_note||'')?.[1]||''):''],
     
    ].filter(x=>x[1]).map(([k,v])=>`<div><small>${k}</small><b ${k===t('Varış','Arrival')?'id="arrival47"':''}>${esc(k===t('Varış','Arrival')&&pmDetail.arrival47||v)}</b></div>`).join('')}<div id="departure47" ${d.pv_departure&&Number.isFinite(Date.parse(d.pv_departure))?'':'hidden'}><small>${t('Ayrılış','Departure')}</small><b>${d.pv_departure&&Number.isFinite(Date.parse(d.pv_departure))?date45(d.pv_departure,true):''}</b></div></div><div class="ship43"></div></section>

   </details>
  </div></div>
  <dialog class="sheet45" aria-labelledby="sheetTitle45"><div class="head45"><strong id="sheetTitle45">${t('Ödeme özeti','Payment summary')}</strong><button type="button" aria-label="${t('Kapat','Close')}">×</button></div><div class="prBill summary45"></div></dialog>
  <div class="pvx-foot"><div><button class="pvx-price" aria-haspopup="dialog"><small>${t('Ödenecek tutar','Total due')} ⌃</small><strong>…</strong></button><button type="button" class="track-accept" data-demo-submit disabled>${t('Ödemeyi tamamla','Complete payment')} →</button></div></div>`;
  el.locked=[...document.body.children].filter(x=>!x.inert&&x!==el&&!x.contains(el)&&x.matches('header,main,footer'));
  for(const child of el.locked)child.inert=true;
  document.body.classList.add('pvx-checkout');el.style.display='flex';window.pvRoute?.schedule();
  const q=s=>el.querySelector(s),pick=q('#pvxCoupon'),bill=q('.prBill');
  const cards=PV49.checkout(el,p);
  const wide=matchMedia('(min-width: 881px)'),foot=q('.pvx-foot'),summary=q('.total45');
  const arrange=()=>{
   if(wide.matches){
    if(q('.sheet45')?.open)q('.sheet45').close();
    summary.append(foot);
   }else el.append(foot)
  };
  arrange();wide.addEventListener('change',arrange);
  el.release46=()=>wide.removeEventListener('change',arrange);
  q('.pvx-back').onclick=()=>close();q('.pvx-back').focus();q('.pvx-content').scrollTop=0;
  const sheet=q('.sheet45');
  q('.pvx-price').onclick=()=>{if(!p.busy){q('.summary45').innerHTML=bill.innerHTML+q('.chosen49').outerHTML;sheet.showModal()}};
  sheet.querySelector('button').onclick=()=>sheet.close();
  sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
  el.onkeydown=e=>{if(sheet.open)return;if(e.key==='Escape')close();if(e.key==='Tab'){
   const all=[...el.querySelectorAll('button,select,input,summary')].filter(x=>!x.disabled&&x.offsetWidth);
   if(e.target===(e.shiftKey?all[0]:all.at(-1))){e.preventDefault();(e.shiftKey?all.at(-1):all[0])?.focus()}
  }};
  p.calculate=async()=>{if(sheet.open)sheet.close();pick.disabled=true;save(p);q('.pvx-price strong').textContent='…';bill.innerHTML='<div class="pvx-skel"></div>';const data=await rpc(p,'preview');if(data.done&&p.surface&&p.current()){close();void window.pvLookup()}return data};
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
   pick.value=p.id||'';pick.hidden=pick.disabled=!r.coupons.length;
   const none=q('#no45');none.hidden=!pick.hidden;none.textContent=t('Kupon bulunmuyor','No coupons available');
   const coin=q('.crewPay'),hint=coin.querySelector(':scope > small'),reward=coin.querySelector('p');
   if(hint){
    const rules=document.createElement('details'),label=document.createElement('summary');
    label.textContent=t('Coin kullanım koşulları','Coin terms');
    hint.before(rules);rules.append(label,hint);
    hint.textContent=t('1 P = 1 TL. En az 10 P kullanabilirsin. Kupon sonrası tutarın en fazla %10’unu mevcut bakiyenle ödeyebilirsin.','1 P = 1 TL. Use at least 10 P and up to 10% of the amount after coupons from your current balance.');
   }
   if(reward&&r.known&&Number(r.earned)>0){
    const amount=Number(r.earned).toLocaleString(shipLang==='en'?'en-GB':'tr-TR');
    reward.textContent=t('Bu siparişten '+amount+' P kazanacaksın','You’ll earn '+amount+' P on this order');
    const next=document.createElement('small');
    next.textContent=t('Teslimattan sonra, sonraki alışverişinde '+amount+' TL’ye kadar indirim için kullanabilirsin.','After delivery, use it for up to '+amount+' TL off your next order.');
    reward.append(next)
   }
   pick.onchange=()=>{p.id=pick.value||null;p.points=0;pvCrew.preview(p)};
   const line=(k,v,save=false)=>`<div class="pvx-line${save?' pvx-minus':''}">${k}<b>${save?'−':''}${trackMoney(v)}</b></div>`;
   bill.innerHTML=(+d.quote_total===+r.due?PVValue.breakdown(d.quote_note,r.due,shipLang==='en'):'')+(p.id||p.points||p.gifts.length?line(t('Ara toplam','Subtotal'),r.due):'')+(p.id?line(t('Kupon indirimi','Coupon'),r.discount,true):'')+(p.points?line('PORTIVA Coin',p.points,true):'')+(p.gifts.length?line(t('Hediye','Gifts')+' × '+p.gifts.length+' · '+p.giftpts+' P',0):'')+line(t('Toplam','Total'),p.net);
   const delivery=bill.querySelector('section');
   q('.ship43').replaceChildren(...(delivery?[delivery]:[]));
   if(delivery?.querySelector('small'))q('.pay43').open=true;
   if(sheet.open)q('.summary45').innerHTML=bill.innerHTML+q('.chosen49').outerHTML;cards.sync();
   q('.pvx-price strong').innerHTML=trackMoney(p.net)
  };
  q('[data-demo-submit]').onclick=()=>{
   if(!p.ready||p.busy||p.token||!p.current())return;
   if(!navigator.onLine){close();message(p,t('Çevrimdışısın. Seçimlerin korundu.','Offline. Choices saved.'));return}
   const chosen=cards.choose();if(!chosen)return;
   p.card49=chosen;p.token=crypto.randomUUID();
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

