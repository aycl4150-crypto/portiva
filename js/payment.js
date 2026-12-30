let prPayment=null;
async function prLoadPayment(action,no,phone,snapshot=null){
 const owner=shipAccountUser?.id,offer=currentShipShopOffer,t=pmText;
 if(!owner){action.textContent=t('Ödeme için giriş yapıp siparişi hesabına bağla.','Sign in and link your order to pay.');return}
 const args={p_request_no:no,p_phone:phone};
 action.textContent=t('Kuponlar kontrol ediliyor…','Checking coupons…');
 const current=()=>action.isConnected&&offer===currentShipShopOffer&&owner===shipAccountUser?.id;
 try{
  const {data,error}=snapshot?{data:snapshot}:await supabaseClient.rpc('pv_demo_options',args);
  if(!current())return;
  if(error)throw error;
  if(!data){action.textContent=t('Ödeme için siparişi hesabına bağla.','Link this order to your account to pay.');return}
  action.liveState=JSON.stringify(data);
  const due=Number(data.due),discount=Number(data.discount),list=data.coupons;
  if(data.done){
   const r=data.receipt;
   action.innerHTML=`<b style="color:#17643a">✓ ${t('Demo ödeme tamamlandı','Demo payment completed')}</b>`+
    (r?`<div class="prBill"><div>${t('Kupon indirimi','Coupon discount')} <b>−${trackMoney(r.discount)}</b></div><div>${t('Demo ödeme tutarı','Demo payment amount')} <b>${trackMoney(r.net)}</b></div></div>`:'');
   void pvCrew.receipt(action,args,current);
   return;
  }
  if(!(due>0)){action.textContent=t('Ödenecek tutar kalmadı.','No remaining balance.');return}
  let coupon=null;
  const pay={saving:discount,args,offer,current,owner,net:due,id:null,action};
  prPayment=pay;
  action.innerHTML=(list.length?`<div class="prTicket">
   <div class="prHead"><b>${t('İndirim kuponlarım','My coupons')} · ${list.length}</b><span>${t('%10 indirim','10% off')}</span></div>
   <div class="prPick"><select aria-label="${t('Kupon seç','Select coupon')}"></select><button type="button"></button></div>
   <small>${t('Ödeme başına bir kupon kullanabilirsin. Kuponun yalnızca demo ödeme tamamlandığında kullanılır.','One coupon per payment. It is used only when demo payment is complete.')}</small>
  </div>`:'')+`<div class="prBill" aria-live="polite"></div><button type="button" class="track-accept">${t('Ödeme Yap (Demo)','Pay Now (Demo)')}</button>`;
  const pick=action.querySelector('.prPick select'),toggle=action.querySelector('.prPick button');
  const render=()=>{
   pay.net=coupon?Math.round((due-discount)*100)/100:due;pay.id=coupon?.id||null;
   if(pick){
    pick.disabled=!!coupon;toggle.textContent=coupon?t('Kaldır','Remove'):t('Uygula','Apply');
    toggle.setAttribute('aria-pressed',String(!!coupon));window.pvRoute?.rememberView();
   }
   action.querySelector('.prBill').innerHTML=(coupon?`<div>${t('Kalan tutar','Balance')} <b>${trackMoney(due)}</b></div><div class="prSaving">${t('Kupon indirimi (%10)','Coupon discount (10%)')} <b>−${trackMoney(discount)}</b></div>`:'')+`<div>${t('Ödenecek tutar','Amount due')} <b>${trackMoney(pay.net)}</b></div>`;
   pay.preview=pvCrew.preview(pay);
  };
  if(pick){
   list.forEach((c,i)=>pick.add(new Option((c.kind==='campaign'?t('Kampanya','Campaign'):c.kind==='welcome'?t('Hoş geldin','Welcome'):t('Referans','Referral'))+' · '+(i+1),c.id)));
   toggle.onclick=()=>{action.querySelector('[role=alert]')?.remove();pay.points=0;coupon=coupon?null:list[pick.selectedIndex];render()};
  }
  const selected=window.pvMember?.useCoupon(no);
  if(selected){
   coupon=list.find(x=>x.id===selected)||null;
   if(coupon&&pick)pick.value=selected;
   else{const note=document.createElement('p');note.role='alert';note.textContent=t('Seçtiğin kupon artık kullanılamıyor. Tutarı kontrol et.','Coupon no longer available. Review your total.');action.prepend(note)}
  }
  render();await pay.preview;
  if(current()&&pay===prPayment)await pvCrew.extraOrder(pay);
  action.querySelector('.track-accept').onclick=()=>{if(current()&&pay===prPayment)showShipDemoPayment()};
 }catch{
  if(!current())return;
  action.textContent=t('Ödeme bilgileri yüklenemedi. ','Payment details unavailable. ');
  const b=document.createElement('button');b.type='button';b.textContent=t('Tekrar dene','Retry');
  b.onclick=()=>prLoadPayment(action,no,phone);action.append(b);
 }
}

function showShipDemoPayment(){
 if(!prPayment?.current()||prPayment.extraPending||!prPayment.ready)return;
 pmBy('prAmount').innerHTML=pmText('Ödenecek tutar','Amount due')+'<b>'+trackMoney(prPayment.net)+'</b>';
 pvCrew.summary(pmBy('prAmount'),prPayment);
 const english=shipLang==='en';
 const overlay=document.getElementById('shipDemoPayOverlay');
 if(!overlay)return;
 overlay.querySelector('[data-demo-title]').textContent=english?'Demo Card Payment':'Demo Kart Ödemesi';
 overlay.querySelector('[data-demo-notice]').textContent=english?'TEST SCREEN ONLY — No real payments. Do not enter real card information. The values below are fixed examples.':'YALNIZCA TEST EKRANI — Gerçek ödeme alınmaz. Gerçek kart bilgilerinizi girmeyin. Aşağıdaki değerler sabit örnektir.';
 overlay.querySelector('[data-demo-submit]').textContent=english?'Simulate Payment':'Ödemeyi Simüle Et';
 overlay.querySelector('[data-demo-number]').textContent=english?'Card Number':'Kart Numarası';
 overlay.querySelector('[data-demo-name]').textContent=english?'Name on Card':'Kart Üzerindeki İsim';
 overlay.querySelector('[data-demo-expiry]').textContent=english?'Expiry Date':'Son Kullanma Tarihi';
 overlay.querySelector('[data-demo-cvv]').textContent=english?'Security Code (CVV)':'Güvenlik Kodu (CVV)';
 overlay.querySelector('[data-demo-result]').textContent='';
 window.pvRoute?.remember();overlay.style.display='flex';window.pvRoute?.schedule();
}
function closeShipDemoPayment(){window.pvRoute?.schedule();document.getElementById('shipDemoPayOverlay').style.display='none';}
async function simulateShipDemoPayment(){
 const english=shipLang==='en';
 const output=document.querySelector('#shipDemoPayOverlay [data-demo-result]');
 const btn=document.querySelector('#shipDemoPayOverlay [data-demo-submit]');
 const pay=prPayment;
 if(!pay?.current()||!pay.ready||btn.disabled)return;
 btn.disabled=true;
 try{
  const {data,error}=await pvCrew.finish(pay);
  if(!pay.current()||prPayment!==pay)return;
  if(error||!data?.ok)throw error;
  const prep=await supabaseClient.rpc('pv_auto_prepare',{p_no:pay.args.p_request_no});
  if(prep.error)console.warn('Hazırlık senkronizasyonu:',prep.error.message);
  prPayment=null;
  output.textContent=pmText('Demo ödeme tamamlandı. Gerçek para tahsil edilmedi.','Demo payment completed. No real money was charged.');
  pay.action.textContent=output.textContent;
  closeShipDemoPayment();
  void prLoadPayment(pay.action,pay.args.p_request_no,pay.args.p_phone);
  void loadShipPaymentTracking(pay.args.p_request_no,pay.args.p_phone);
 }catch(err){
  if(pay.current()&&prPayment===pay){
   prPayment=null;closeShipDemoPayment();
   await prLoadPayment(pay.action,pay.args.p_request_no,pay.args.p_phone);
   if(pay.current()&&prPayment?.action===pay.action){
    const note=document.createElement('small');note.role='alert';note.style.color='#a23314';
    note.textContent=pmText('Ödeme tamamlanamadı. Stok, puan ve kupon bilgilerini kontrol edip tekrar seç.','Payment failed. Check the refreshed amount and coupon selection.');
    pay.action.prepend(note);
   }
  }
 }
 finally{btn.disabled=false;}
}

