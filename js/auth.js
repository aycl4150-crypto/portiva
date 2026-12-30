function pvAccountHome(){
 if(!shipAccountUser)return showShipAccount();
 hideAll();pvProfileActive=false;pmBinding=false;window.pvOverview=true;
 pmBy('shipAccount').style.display='block';shipAuthMsg('');pmTab();window.scrollTo(0,0);
}
function pvMenuClick(button,action){
 if(button.getAttribute('aria-pressed')==='true')return pvAccountHome();
 const old=scrollY,top=button.closest('.pm-links')?.getBoundingClientRect().top;
 window.pvRoute?.remember();action();
 if(top!=null&&old>0)requestAnimationFrame(()=>{if(button.isConnected&&button.getAttribute('aria-pressed')==='true'){
  const menu=button.closest('.pm-links');
  const y=Math.max(0,scrollY+menu.getBoundingClientRect().top-Math.max(top,pmBy('pageTop').offsetHeight+8));
  window.scrollTo({top:y,behavior:'instant'});
 }});
}
function pmTab(){
 window.pvMember?.sync();
 const closed=!!window.pvOverview&&!!shipAccountUser;
 pmBy('shipAuthMember').classList.toggle('pv-overview',closed);
 if(closed){
  ++prSequence;pmBy('prProfile').replaceChildren();
  for(const id of ['pvProfilePane','pmOrderPane','pmClaimPane','pvHubPage'])if(pmBy(id))pmBy(id).hidden=true;
  document.querySelectorAll('.pm-links [aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));
  pmBy('pmHere').textContent='';window.pvRoute?.schedule();return;
 }
 window.pvRoute?.schedule();
 if(window.pvHubPage?.accountTab()){++prSequence;pmBy('prProfile').replaceChildren();return}
 if(pvProfileActive)setTimeout(()=>void pvRefProfile(),0);
 else{++prSequence;pmBy('prProfile').replaceChildren()}
 pmBy('pvProfilePane').hidden=!pvProfileActive;pmBy('pvProfileBtn').setAttribute('aria-pressed',String(pvProfileActive));
 if(pvProfileActive){pmBy('pmClaimPane').hidden=true;pmBy('pmOrderPane').hidden=true;pmBy('pmListBtn').setAttribute('aria-pressed','false');pmBy('pmLinkBtn').setAttribute('aria-pressed','false');pmBy('pmHere').textContent=pmText('Profilim','My profile');return;}

 pmBy('pmClaimPane').hidden=!pmBinding;pmBy('pmOrderPane').hidden=pmBinding;
 pmBy('pmListBtn').setAttribute('aria-pressed',String(!pmBinding));pmBy('pmLinkBtn').setAttribute('aria-pressed',String(pmBinding));
 pmBy('pmHere').textContent=pmBinding?pmText('Sipariş bağla','Link order'):pmText('Siparişlerim','My orders');
}
function pmSwitch(link){
 window.pvOverview=false;
 window.pvHubPage?.leave();
 pvProfileActive=false;
 pmBinding=link;pmTab();shipAuthMsg('');
 if(!link){pmDraw();if(!pmLoading)void shipLoadOrders()}
}

function pvSizeAuth(){
 const panel=document.querySelector('#shipAuthGuest .pm-login .pm-inner');
 if(!panel||!panel.clientWidth)return;
 const clone=panel.cloneNode(true);clone.style.cssText=`position:absolute;visibility:hidden;pointer-events:none;width:${panel.getBoundingClientRect().width}px;min-height:0;height:auto;box-sizing:border-box;`;
 clone.querySelector('#prSignup').hidden=false;
 const contact=clone.querySelector('#pvRegisterContact');contact.hidden=false;

 contact.style.display='block';contact.style.marginBottom='10px';
 panel.parentElement.append(clone);const h=Math.ceil(clone.getBoundingClientRect().height);clone.remove();
 panel.style.setProperty('--pv-auth-height',h+4+'px');
}
window.addEventListener('resize',pvSizeAuth);
window.addEventListener('load',pvSizeAuth);
let pvArtTarget='',pvArtRunning=false;
function pvUpdateAuthArt(register){
 const el=document.getElementById('pvAuthArtTitle');
 if(!el)return;
 pvArtTarget=register?pmText('Kayıt ol','Sign up'):pmText('Giriş yap','Log in');
 if(pvArtRunning)return;
 if(el.textContent===pvArtTarget)return;
 if(!el.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!el.getClientRects().length){el.textContent=pvArtTarget;return;}
 pvArtRunning=true;
 const distance=el.parentElement.clientWidth+60;
 const run=async()=>{
  try{
   await el.animate([{transform:'translateX(0)'},{transform:`translateX(-${distance}px)`}],{duration:230,easing:'ease-in',fill:'forwards'}).finished;
   el.getAnimations().forEach(a=>a.cancel());
   el.textContent=pvArtTarget;
   await el.animate([{transform:`translateX(-${distance}px)`},{transform:'translateX(0)'}],{duration:320,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'}).finished;
  }finally{el.getAnimations().forEach(a=>a.cancel());pvArtRunning=false;if(el.textContent!==pvArtTarget)pvUpdateAuthArt(shipAccountMode==='register');}
 };run();
}

function shipAccountRender(){
 window.pvDraft?.ownerChanged();
 pvFillContact();
 const logged=!!shipAccountUser,id=shipAccountUser?.id||null;
 const changed=pmOwner!==id;
 if(changed){
  window.pvPictures?.forget();
  window.pvOverview=logged;pvProfileActive=false;
  pmBy('upcoming').replaceChildren();pmBy('upcoming').last=null;const old=pmOwner;pmOwner=id;++pmOrderSeq;pmRows=[];pmBinding=false;pmClearFilters();pmFailure=false;pmLoading=false;
  pmBy('shipOrders').replaceChildren();pmBy('shipClaimForm').reset();pmBy('shipAuthForm').reset();pmPassword(true);
  pmBy('pmMemberMsg').textContent='';pmBy('shipAuthMessage').textContent='';
  if(old){
   closeShipDemoPayment();pmResetLookup();
   if(!logged)shipAccountMode='login';
  }
 }
 const register=shipAccountMode==='register';
 pvUpdateAuthArt(register);
 pmBy('shipAuthGuest').style.display=logged?'none':'block';
 pmBy('shipAuthMember').style.display=logged?'block':'none';
 pmBy('accountLabel').textContent=shipT(logged?'account':'login');
 pmBy('shipAuthTitle').textContent=register?pmText('Hesap oluştur','Create an account'):pmText('Tekrar hoş geldin','Welcome back');
 pmBy('shipAuthIntro').textContent=register?pmText('Siparişlerini ve tekliflerini tek yerden yönet.','Manage your orders and quotes in one place.'):pmText('Siparişlerine ve tekliflerine ulaşmak için giriş yap.','Sign in to see your orders and quotes.');
 for(const [btn,on] of [['shipLoginTab',!register],['shipRegisterTab',register]]){
  pmBy(btn).classList.toggle('active',on);pmBy(btn).setAttribute('aria-pressed',String(on));
 }
 pmBy('pvForgot').hidden=register;pmBy('pvForgot').textContent=pmText('Şifremi unuttum','Forgot password?');
 pmBy('pvRegisterContact').hidden=!register;pmBy('prSignup').hidden=!register;pvRefSync(register);
 requestAnimationFrame(pvSizeAuth);
 for(const field of ['pvRegisterName','pvRegisterPhone']){pmBy(field).disabled=!register;pmBy(field).required=register;}
 pvSyncTel(register);pmBy('shipPassword').autocomplete=register?'new-password':'current-password';
 pmBy('shipAuthSubmit').querySelector('span').textContent=register?pmText('Hesap oluştur','Create account'):pmText('Giriş yap','Log in');
 pmBy('shipMemberEmail').textContent=(shipAccountUser?.email||'').replace(/^(.).*@/,'$1•••@');
 pmBy('pmInitial').textContent=Array.from(shipAccountUser?.email||'P')[0].toLocaleUpperCase('tr-TR');
 pvProfilePaint();
 for(const el of document.querySelectorAll('[data-pv-manual-label]'))el.textContent=pmText('Sipariş no ile takip','Track by order number');
 for(const el of document.querySelectorAll('[data-pv-order-nav]'))el.textContent=logged?pmText('Siparişlerim','My orders'):pmText('Sipariş Takibi','Order Tracking');
 for(const el of document.querySelectorAll('[data-pv-order-cta]'))el.textContent=logged?pmText('Siparişlerim','My orders'):pmText('Siparişimi Sorgula','Track my order');
 pmBy('pmCrossLabel').closest('.pm-cross').style.display=logged?'none':'';
 pmBy('pmCrossLabel').textContent=pmText('PORTIVA hesabın var mı?','Have a PORTIVA account?');
 pmBy('pmCrossCTA').textContent=pmText('Giriş yap','Log in');
 pmTab();
 pmTrackBtn(pmBy('trackingButton').disabled);
 if(logged){
  pmDraw();
  if(changed&&pmBy('shipAccount').style.display!=='none')setTimeout(()=>{
   if(pmOwner===id&&!pmLoading&&!pmRows.length)void shipLoadOrders();
  },0);
 }
 if(pmDetail&&pmDetail.lang!==pmText('tr','en')&&pmBy('tracking').style.display!=='none'){
  const choice=prPayment?.id;
  pmPaintDetail(pmDetail.data,true);
  const loading=window.pvPayLoading;
  if(choice&&loading)loading.then(()=>{
   if(loading!==window.pvPayLoading)return;
   const sel=document.querySelector('.prPick select');
   if(sel&&Array.from(sel.options).some(o=>o.value===choice)){
    sel.value=choice;document.querySelector('.prPick button')?.click();
   }
  }).catch(()=>{});
 }
}
async function showShipAccount(keep=false){
 window.pvOverview=false;
 pvProfileActive=false;
 hideAll();pmBy('shipAccount').style.display='block';
 if(!keep)pmClearFilters();
 pmBinding=false;shipAuthMsg('');shipAccountRender();window.scrollTo(0,0);
 if(shipAccountUser)await shipLoadOrders();
}
