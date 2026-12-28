
(()=>{
 const $=id=>document.getElementById(id), dialog=$('pvReset'), t=pmText;
 let token=pvResetFragment, client=null, verified=false, busy=false, mode, next=0;
 pvResetFragment=null;
 $('prLogo').src=document.querySelector('.pv-logo img').src;
 function clear(){token=null;client=null;verified=false;$('prPass').value=$('prRepeat').value=''}
 function draw(state){
  mode=state;
  const copy={
   ask:[t('Şifremi unuttum','Forgot password'),t('Hesabında kullandığın e-posta adresini gir. Sana şifreni yenileyebileceğin bir bağlantı gönderelim.','Enter your account email to request a password reset link.'),t('Sıfırlama bağlantısı gönder','Send reset link')],
   sent:[t('Gelen kutunu kontrol et','Check your inbox'),t('Bu adresle kayıtlı bir hesabın varsa sıfırlama bağlantısı e-postana gelecek. Spam klasörüne de bakabilirsin.','If an account exists, a reset link will arrive by email. Check your spam folder too.'),t('Girişe dön','Back to login')],
   edit:[t('Yeni şifreni belirle','Set a new password'),t('En az 6 karakterli, daha önce kullanmadığın bir şifre seç.','Choose a new password with at least 6 characters.'),t('Şifremi güncelle','Update password')],
   invalid:[t('Bağlantı geçersiz','Invalid link'),t('Bağlantının süresi dolmuş veya bağlantı daha önce kullanılmış olabilir.','The link may have expired or already been used.'),t('Yeni bağlantı iste','Request another link')],
   done:[t('Şifren güncellendi','Password updated'),t('Yeni şifrenle PORTIVA’ya giriş yapabilirsin.','You can now sign in with your new password.'),shipAccountUser?t('Tamam','Done'):t('Giriş yap','Log in')]
  }[state];
  ['prTitle','prHint','prSubmit'].forEach((id,i)=>$(id).textContent=copy[i]);
  $('prError').textContent='';$('prClose').ariaLabel=t('Kapat','Close');
  $('prAsk').hidden=$('prMail').disabled=state!=='ask';
  $('prEdit').hidden=$('prPass').disabled=$('prRepeat').disabled=state!=='edit';
  dialog.querySelectorAll('label').forEach((l,i)=>l.textContent=t(['E-posta adresi','Yeni şifre','Yeni şifreyi tekrar gir'][i],['Email address','New password','Repeat password'][i]));
  if(!dialog.open)dialog.showModal();
  $(state==='ask'?'prMail':state==='edit'?'prPass':'prSubmit').focus();
 }
 $('pvForgot').onclick=()=>{$('prMail').value=$('shipEmail').value;draw('ask')};
 $('prClose').onclick=()=>{if(!busy)dialog.close()};
 dialog.oncancel=e=>{if(busy)e.preventDefault()};
 dialog.onclose=()=>{clear();$('prForm').reset()};
 $('prForm').onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  if(mode==='invalid'){draw('ask');return}
  if(mode==='sent'||mode==='done'){
   dialog.close();if(!shipAccountUser){showShipAccount();shipAuthMode('login');$('shipEmail').value=$('prMail').value;$('shipPassword').value='';$('shipPassword').focus()}return
  }
  const err=$('prError');err.textContent='';
  if(mode==='ask'&&Date.now()<next){err.textContent=t('Yeni bağlantı istemeden önce biraz bekle.','Wait before requesting another link.');return}
  if(mode==='edit'&&$('prPass').value!==$('prRepeat').value){err.textContent=t('Şifreler eşleşmiyor.','Passwords do not match.');$('prRepeat').focus();return}
  busy=true;$('prSubmit').disabled=$('prClose').disabled=true;
  try{
   if(!window.supabase)throw Error('network');
   if(mode==='ask'){
    const r=await supabaseClient.auth.resetPasswordForEmail($('prMail').value.trim());
    if(r.error)throw r.error;
    next=Date.now()+60000;draw('sent');return
   }
   if(!verified){
    client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'portiva-recovery'}});
    const r=await client.auth.verifyOtp({type:'recovery',token_hash:token});
    if(r.error)throw r.error;
    if(!r.data.session){clear();draw('invalid');return}
    token=null;verified=true;
   }
   const r=await client.auth.updateUser({password:$('prPass').value});
   if(r.error)throw r.error;
   void client.auth.signOut({scope:'local'}).catch(()=>{});
   clear();draw('done');
  }catch(ex){
   if(mode==='edit'&&(['otp_expired','session_not_found','bad_jwt','validation_failed'].includes(ex.code)&&!verified||ex.status===401||ex.status===403)){clear();draw('invalid')}
   else err.textContent=ex.code==='same_password'?t('Öncekinden farklı bir şifre seç.','Choose a different password.'):pvAuthError(ex);
  }finally{busy=false;$('prSubmit').disabled=$('prClose').disabled=false}
 };
 window.addEventListener("hashchange",()=>{const nextToken=new URLSearchParams(location.hash.slice(1)).get("pv-recovery");if(nextToken===null)return;history.replaceState(history.state,"",location.pathname+location.search);if(busy)return;clear();token=nextToken;draw(token?"edit":"invalid")});
 if(token!==null)draw(token?'edit':'invalid');
})();
