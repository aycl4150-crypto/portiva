
(()=>{
 const d=pmBy('pvConfirm'),go=pmBy('pcNext'),back=pmBy('pcBack'),mail=pmBy('pcMail'),t=pmText;
 let key=null,state,busy=false;
 function paint(mode,reason){
  state=mode;
  const labels={
   ready:[t('E-posta adresini doğrula','Confirm your email'),t('PORTIVA hesabını sen oluşturduysan doğrulamayı tamamla.','If you created this PORTIVA account, confirm your email below.'),t('E-postamı doğrula','Confirm my email')],
   ok:[t('E-posta adresin doğrulandı!','Email confirmed!'),t('PORTIVA’ya hoş geldin. Artık hesabına giriş yapabilirsin.','Welcome to PORTIVA. You can now sign in.'),shipAccountUser?t('Ana sayfaya dön','Go home'):t('Giriş yap','Sign in')],
   invalid:[t('Bağlantı kullanılamıyor','Link unavailable'),t('Bağlantı kullanılmış veya süresi dolmuş olabilir. Önce giriş yapmayı dene. Hesabın doğrulanmadıysa yeni bağlantı iste.','This link may have expired or already been used. Try signing in first, or request another link.'),t('Yeni bağlantı gönder','Send another link')],
   sent:[t('Gelen kutunu kontrol et','Check your inbox'),t('Adresin doğrulama bekliyorsa yeni bir e-posta alacaksın. En son gelen bağlantıyı kullan.','If your address is awaiting verification, use the latest link in your inbox.'),t('Giriş yap','Sign in')]
  }[mode];
  pmBy('pcTitle').textContent=labels[0];pmBy('pcText').textContent=reason||labels[1];go.textContent=labels[2];
  mail.disabled=mail.hidden=mode!=='invalid';mail.placeholder=t('E-posta adresin','Your email address');mail.ariaLabel=mail.placeholder;
  back.hidden=mode==='ok'||mode==='sent';back.textContent=mode==='ready'?t('Vazgeç','Cancel'):t('Giriş yap','Sign in');
  if(!d.open)d.showModal();
 }
 function start(value){
  if(busy)return;
  key=value;mail.value='';paint(key?'ready':'invalid');
 }
 function login(){
  d.close();
  if(shipAccountUser){showHome();return}
  showShipAccount();shipAuthMode('login');pmBy('shipPassword').value='';
  if(mail.value)pmBy('shipEmail').value=mail.value;
 }
 d.oncancel=e=>{if(busy)e.preventDefault()};
 d.onclose=()=>{key=null;mail.value=''};
 back.onclick=()=>state==='ready'?d.close():login();
 pmBy('pcForm').onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  if(state==='ok'||state==='sent')return login();
  busy=go.disabled=back.disabled=true;go.textContent=t('Lütfen bekle…','Please wait…');
  try{
   if(!window.supabase)throw Error('network');
   if(state==='invalid'){
    if(Date.now()<pvResendUntil){paint('invalid',t('Yeni bağlantı için biraz bekle.','Please wait before retrying.'));return}
    const {error}=await supabaseClient.auth.resend({type:'signup',email:mail.value.trim(),options:pvEmailOptions()});
    if(error)throw error;
    pvResendUntil=Date.now()+60000;paint('sent');return
   }
   const temp=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storageKey:'portiva-confirm',persistSession:false,detectSessionInUrl:false,autoRefreshToken:false}});
   const {data,error}=await temp.auth.verifyOtp({token_hash:key,type:'email'});
   if(error)throw error;
   key=null;
   if(data.session)void temp.auth.signOut({scope:'local'}).catch(()=>{});
   paint(data.user?.email_confirmed_at?'ok':'invalid');
  }catch(ex){
   if(state==='ready'&&(ex.code==='otp_expired'||[400,403,422].includes(ex.status))){key=null;paint('invalid')}
   else paint(state,pvAuthError(ex));
  }finally{busy=go.disabled=back.disabled=false}
 };
 if(pvConfirmKey!==null){start(pvConfirmKey);pvConfirmKey=null}
 window.addEventListener('hashchange',()=>{const k=pvReadConfirmation();if(k!==null)start(k)});
})();
