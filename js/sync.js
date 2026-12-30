
(()=>{
 const visible=el=>!!el?.getClientRects().length;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 let timer,running=false,again=false,misses=0,cycle=0;
 async function tick(force=false){
  clearTimeout(timer);
  if(document.hidden||navigator.onLine===false)return;
  if(running){again||=force;return}
  running=true;
  try{await refresh(force||cycle++%2===0);misses=0}
  catch{misses=Math.min(3,misses+1)}
  finally{
   running=false;
   if(again){again=false;wake()}
   else if(!document.hidden)timer=setTimeout(tick,(localStorage.pvLite==='1'?60000:6000)*2**misses);
  }
 }
 function wake(){clearTimeout(timer);timer=setTimeout(()=>tick(true),180)}
 for(const name of ['focus','online','pageshow'])window.addEventListener(name,wake);
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('pagehide',()=>clearTimeout(timer));
 timer=setTimeout(tick,6000);
  let noticeTimer;
 function notify(message){
  let node=pmBy('pvLiveNotice');
  if(!node){
   node=document.createElement('div');node.id='pvLiveNotice';node.setAttribute('role','status');
   node.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9998;width:max-content;max-width:90vw;background:#0c2843;color:white;font-size:14px;font-weight:600;border-left:4px solid #ff531b;border-radius:10px;box-shadow:0 6px 20px #091e3522;padding:13px 18px;pointer-events:none';
   document.body.append(node);
  }
  node.textContent=message;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>node.remove(),3500);
 }
 async function rpc(name,params){
  const {data,error}=await supabaseClient.rpc(name,params);
  if(error)throw error;
  return data;
 }
 async function refresh(deep){
  const u=shipAccountUser?.id;
  if(u&&visible(pmBy('shipAccount'))&&(deep||localStorage.pvLite==='1'))window.pvMember?.sync();
  if(u&&visible(pmBy('prProfile'))){
   const seq=prSequence,info=await rpc('pv_ref_profile');
   if(seq===prSequence&&u===shipAccountUser?.id&&visible(pmBy('prProfile'))){
    const root=pmBy('prProfile');
    if(!root.querySelector('code'))return pvRefProfile();
    const label=pmText('Kullanılabilir kupon','Available coupons')+' · '+info.available;
    const prev=root.querySelector('strong');
    if(Number(prev.textContent.split('·')[1])<info.available)notify(pmText('Yeni %10 indirim kuponun hazır!','Your new 10% coupon is ready!'));
    if(prev.textContent!==label)prev.textContent=label;
   }
   return;
  }
  if(u&&!pmLoading&&visible(pmBy('pmOrderPane'))){if(deep)void checkArrival();
   const seq=pmOrderSeq,data=await rpc('shipshop_my_orders');
   if(seq===pmOrderSeq&&u===shipAccountUser?.id&&Array.isArray(data)&&(pmFailure||!same(pmRows,data))){
    if(!pmFailure)notify(pmText('Siparişlerin güncellendi.','Your orders have been updated.'));pmRows=data;pmFailure=false;pmDraw();
   }
   return;
  }
  const offer=currentShipShopOffer,detail=pmDetail,seq=shipTrackingQuerySequence;
  const active=()=>offer===currentShipShopOffer&&detail===pmDetail&&seq===shipTrackingQuerySequence&&u===shipAccountUser?.id&&visible(pmBy('trackingResult'))&&!visible(pmBy('shipDemoPayOverlay'))&&!pmBy('trackingButton').disabled&&!document.querySelector('[data-demo-submit]:disabled');
  if(!offer||!detail||!active())return;
  const no=offer.request_no,phone=offer.phone,args={p_request_no:no,p_phone:phone};
  const data=await rpc('lookup_shipshop_cart_request',args);
  if(!active())return;
  if(!data?.request_no){
   pmResetLookup();pmBy('trackingMessage').textContent=pmText('Sipariş artık görüntülenemiyor.','Order no longer available.');return;
  }
  const busy=()=>pmBy('pvReview')?.querySelector('form')||pmBy('shipConversationSend')?.disabled||document.querySelector('.track-decision-actions button:disabled');
  if(!same(data,detail.data)&&!busy()){
   const old=pmBy('shipConversation'),input=pmBy('shipConversationText'),focused=input&&document.activeElement===input;
   notify(pmText('Sipariş bilgileri güncellendi.','Order details updated.'));offer.revision=data.quote_revision;
   pmPaintDetail(data,true,input?old:null);
   if(focused)input.focus({preventScroll:true});
   return;
  }
  const tasks=[];
  const history=pmBy('shipConversationHistory');
  if(history&&u&&!busy())tasks.push(rpc('shipshop_messages_for_order',{p_request_no:no}).then(rows=>{
   if(!active()||busy()||!history.isConnected||!Array.isArray(rows))return;
   const html=liveHistory(rows,shipLang==='en');
   if(history.liveHtml===html)return;
   const bottom=history.scrollHeight-history.scrollTop-history.clientHeight<40;
   history.innerHTML=history.liveHtml=html;
   if(bottom)history.scrollTop=history.scrollHeight;
  }));
  if(deep){
   tasks.push(loadShipDeliveryTracking(no,phone));
   if(data.quote_decision==='accepted'){
    tasks.push(loadShipPaymentTracking(no,phone,true));
    const pay=prPayment,action=pmBy('shipDemoPayAction');
    if(u&&action)tasks.push(rpc('pv_demo_options',args).then(info=>{
     if(!info||!active()||pay!==prPayment||!action.isConnected||action.liveState===JSON.stringify(info))return;
     const chosen=pay?.id,selected=action.querySelector('.prPick select')?.value;
     prPayment=null;
     return prLoadPayment(action,no,phone,info).then(()=>{
      const pick=action.querySelector('.prPick select');
      if(pick&&info.coupons.some(c=>c.id===selected)){
       pick.value=selected;if(chosen===selected)action.querySelector('.prPick button').click();
      }
     });
    }));
   }
  }
  await Promise.allSettled(tasks);
 }

})();
