// Customer account, independent of existing guest checkout
let shipAccountUser=null;
let pvContactOwner=null;
const pvVesselEdits=new Set();
const pvDeliveryForm=document.getElementById('checkoutForm');
// Keep deliberate edits, including a cleared IMO, for this order only.
pvDeliveryForm.addEventListener('input',({target})=>{
 if(target.name==='vessel_name'||target.name==='imo_number')pvVesselEdits.add(target.name);
});
pvDeliveryForm.addEventListener('reset',()=>pvVesselEdits.clear());
function pvFillContact(){
 const form=document.getElementById('checkoutForm'), user=shipAccountUser;
 const owner=user?.id||null;
 if(pvContactOwner!==owner){
  form.elements.customer_name.value='';form.elements.phone.value='';
  form.elements.vessel_name.value='';form.elements.imo_number.value='';
  pvVesselEdits.clear();
  pvContactOwner=owner;
 }
 if(!user)return;
 const m=user.user_metadata||{};
 if(!pvVesselEdits.has('vessel_name'))form.elements.vessel_name.value=String(m.portiva_vessel??'').trim();
 if(!pvVesselEdits.has('imo_number'))form.elements.imo_number.value=String(m.portiva_imo??'').trim();
 window.pvOps?.paintChooser();
 if(!form.elements.customer_name.value)form.elements.customer_name.value=m.full_name||m.customer_name||m.name||'';
 if(!form.elements.phone.value)form.elements.phone.value=m.phone||m.phone_number||user.phone||'';
}
async function pvSaveContact(user,payload){
 if(!user||shipAccountUser?.id!==user.id)return;
 const m=user.user_metadata||{}, data={};
 if(!(m.full_name||m.customer_name||m.name))data.full_name=payload.customer_name;
 if(!(m.phone||m.phone_number||user.phone))data.phone=payload.phone;
 if(!Object.keys(data).length)return;
 try{const {error}=await supabaseClient.auth.updateUser({data});if(error)throw error;}catch(e){console.warn('PORTIVA contact save failed',e);}
}
let shipAccountMode='login';
const shipAccountText={
 tr:{login:'Giriş Yap',register:'Kayıt Ol',account:'Hesabım',intro:'Hesabına giriş yaparak siparişlerini takip edebilirsin.',registerIntro:'Sipariş geçmişin için ücretsiz hesap oluştur.',history:'Sipariş Geçmişim',claim:'Eski Siparişimi Hesabıma Ekle',claimIntro:'Talep numarası ve siparişte kullandığın telefonla eski siparişini bağlayabilirsin.',number:'Talep Numarası',phone:'Siparişteki Telefon',add:'Siparişi Ekle',logout:'Çıkış Yap',back:'← Ana sayfaya dön',empty:'Hesabına bağlı sipariş bulunmuyor.',track:'Siparişi Gör',loading:'Yükleniyor...',email:'E-posta',password:'Şifre',guest:'Hesap oluşturmadan da sipariş verebilir ve talep numaranla sorgulama yapabilirsin.',verify:'Hesabın başarıyla oluşturuldu! E-posta adresine gönderdiğimiz doğrulama bağlantısına tıkla.',created:'Hesabın oluşturuldu.',signed:'Giriş yapıldı.',linked:'Sipariş hesabına bağlandı.',linkerror:'Sipariş eşleştirilemedi. Talep numarası ve telefonu kontrol et.',error:'İşlem başarısız: ',out:'Çıkış yapıldı.',order:'Sipariş',status:'Durum',date:'Tarih'},
 en:{login:'Log In',register:'Sign Up',account:'My Account',intro:'Log in to view and track your orders.',registerIntro:'Create a free account to access your order history.',history:'My Order History',claim:'Link a Previous Order',claimIntro:'Use the request number and phone number on your previous order to link it.',number:'Request Number',phone:'Order Phone Number',add:'Link Order',logout:'Log Out',back:'← Back to home',empty:'No orders linked to your account yet.',track:'View Order',loading:'Loading...',email:'Email',password:'Password',guest:'You can still order and track requests without an account.',verify:'Your account has been created! Click the verification link sent to your email address.',created:'Account created.',signed:'Logged in.',linked:'Order linked to your account.',linkerror:'Could not link this order. Check the request number and phone.',error:'Action failed: ',out:'Logged out.',order:'Order',status:'Status',date:'Date'}
};
function shipT(key){return shipAccountText[typeof shipLang!=='undefined'&&shipLang==='en'?'en':'tr'][key]||key}
const pmPaths={"package": "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4", "hash": "M10 3 6 21 M18 3l-4 18 M4 9h17M3 15h17", "phone": "M7 3H4.5A1.5 1.5 0 0 0 3 4.6C3.6 13 11 20.5 19.3 21a1.5 1.5 0 0 0 1.7-1.5v-3a1.6 1.6 0 0 0-1.2-1.6l-3.4-1a1.7 1.7 0 0 0-1.6.4L13 16a16 16 0 0 1-5-5l1.7-1.8a1.7 1.7 0 0 0 .4-1.6l-1-3.4A1.6 1.6 0 0 0 7.5 3Z", "help": "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.2 2.8q-1.2.7-1.2 2.2M12 17v.1", "search": "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M16 16l5 5", "chev": "m9 5 7 7-7 7", "right": "M3 12h17m-7-7 7 7-7 7", "left": "M21 12H4m7-7-7 7 7 7", "down": "m5 9 7 7 7-7", "plus": "M12 4v16M4 12h16", "user": "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2.2c0-7.2 16-7.2 16 0V21", "link": "m10 13 4-4m-4-1 4-4a4.3 4.3 0 0 1 6 6l-4 4m-2 2-4 4a4.3 4.3 0 0 1-6-6l4-4m2 3-2 2", "scan": "M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M15 11a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 3.5 3.5", "exit": "M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M10 12h11m-5-5 5 5-5 5", "mail": "M5 4.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM3 6l9 7 9-7", "lock": "M7 10h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3Zm0 0V7a5 5 0 0 1 10 0v3m-5 4v3", "eye": "M2 12q10-15 20 0-10 15-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0", "blind": "M3 3l18 18M10 5c5-1 9 2 12 7l-3 4m-3 2Q8 22 2 12l4-5m4 3a3 3 0 0 0 4 4", "check": "m5 12 5 5L20 7", "done": "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7.7 12l2.9 3 5.8-6", "clock": "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2", "tag": "M3 3h9l9 9a1.5 1.5 0 0 1 0 2l-7 7a1.5 1.5 0 0 1-2 0l-9-9ZM8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2", "date": "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m-6 3h2", "copy": "M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1.5", "pin": "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0", "ship": "M5 18l-2-5 9-3 9 3-2 5M6 12V6h12v6M10 6V3h4v3M12 10v6M2 20q3 2 5 0 3 2 5 0 3 2 5 0 3 2 5 0", "chat": "M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4ZM8 12h.2m3.8 0h.2m3.8 0h.2"};
const pmBy=id=>document.getElementById(id);
const pmText=(tr,en)=>((typeof shipLang==='string'?shipLang:localStorage.getItem('shipshop_language'))==='en'?en:tr);
function pmIcon(name){return '<svg aria-hidden="true" class="pm-i pm-i-'+name+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+pmPaths[name]+'"/></svg>'}
let pmOwner=null,pmRows=[],pmFilter='all',pmLimit=8,pmOrderSeq=0,pmLoading=false,pmFailure=false,pmBinding=false,pmDetail=null,pmFromList=false;
function pmPassword(forceHide=false){
 const field=pmBy('shipPassword'),eye=pmBy('pmEye'),reveal=!forceHide&&field.type==='password';
 field.type=reveal?'text':'password';eye.setAttribute('aria-pressed',String(reveal));
 eye.innerHTML=pmIcon(reveal?'blind':'eye');
 eye.title=reveal?pmText('Şifreyi gizle','Hide password'):pmText('Şifreyi göster','Show password');
}
function pmShowHint(){
 const hint=pmBy('pmHintText');hint.hidden=!hint.hidden;
 pmBy('pmHint').setAttribute('aria-expanded',String(!hint.hidden));
}
function shipAuthMsg(message,bad=false){
 const box=pmBy(shipAccountUser?'pmMemberMsg':'shipAuthMessage');
 box.classList.toggle('pm-bad',bad);box.textContent=message||'';
 if(!shipAccountUser)pmBy('pvResend').hidden=true;
}
function shipAuthMode(mode){
 shipAccountMode=mode==='register'?'register':'login';shipAuthMsg('');
 pmPassword(true);shipAccountRender();
}
function pmClearFilters(){pmFilter='all';pmLimit=8;pmBy('pmSearch').value='';if(pmBy('mbPeriod'))pmBy('mbPeriod').value=''}
