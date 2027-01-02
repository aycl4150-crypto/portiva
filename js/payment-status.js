
// PORTIVA V2: Sipariş ödeme özeti (yalnızca numara + telefon doğrulamasından sonra)
async function loadShipPaymentTracking(requestNo,phone,quiet=false){
 const box=document.getElementById('shipPaymentTracking');if(!box)return;
 box.order49=requestNo;if(!quiet){box.liveKey=null;box.style.display='none'}
 try{
  const {data,error}=await supabaseClient.rpc('shipshop_payment_lookup',{p_request_no:requestNo,p_phone:phone});
  if(error||!data||!box.isConnected||box.order49!==requestNo)return;
  const total=Number(data.total||0),paid=Number(data.paid||0),left=Math.max(0,total-paid);
  const english=shipLang==='en';
  const fmt=n=>trackMoney(n);
  const {data:demoInfo}=await supabaseClient.rpc('shipshop_demo_payment_status',{p_request_no:requestNo,p_phone:phone});
  if(!box.isConnected||box.order49!==requestNo)return;
  const key=JSON.stringify([requestNo,data,demoInfo,english]);
  if(pmDetail?.data)pvProgress(pmDetail.data,demoInfo===true||(total>0&&paid>=total));
  if(quiet&&box.liveKey===key)return;
  box.liveKey=key;
  const demoDone=demoInfo===true;
  const steps=document.querySelectorAll('.track-steps .track-step');
  if(demoDone&&steps[4])steps[4].title=english?'Demo payment completed':'Demo ödeme tamamlandı';
  if(demoDone&&paid===0){
   box.innerHTML='<strong>'+(english?'Demo complete':'Demo tamamlandı')+'</strong><p>'+(english?'Your order is in the test flow. No real charge was made.':'Siparişin test sürecinde. Kartından gerçek bir ödeme alınmadı.')+'</p>';
   box.style.display='block';void PV49.attach(box,requestNo);return;
  }
  box.innerHTML=`${demoDone?`<div style="font-weight:700;color:#17643a;margin-bottom:8px">${english?'✓ Demo payment completed (test only)':'✓ Demo ödeme tamamlandı (yalnızca test)'}</div>`:''}<strong>${english?'Payment Status':'Ödeme Durumu'}</strong><div style="margin-top:8px">${english?'Order total':'Sipariş tutarı'}: <b>${fmt(total)}</b></div><div>${english?'Paid':'Ödenen'}: <b>${fmt(paid)}</b></div><div>${english?'Remaining':'Kalan'}: <b>${fmt(left)}</b></div><small>${english?'Actual collections are recorded separately by PORTIVA. Demo payment does not count as real money.':'Gerçek tahsilatlar PORTIVA tarafından ayrıca kaydedilir. Demo ödeme gerçek tahsilat sayılmaz.'}</small>`;
  box.style.display='block';if(demoDone)void PV49.attach(box,requestNo);
 }catch(err){console.warn('Ödeme özeti yüklenemedi',err);}
}

