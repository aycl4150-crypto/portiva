function pvRefSync(register){
 const flag=pmBy('prHasCode'),field=pmBy('prCode');
 flag.disabled=!register;
 const show=register&&flag.checked;
 pmBy('prCodeLine').hidden=!show;field.disabled=!show;field.required=show;
 pmBy('prLabel').textContent=pmText('Referans kodum var','I have a referral code');
 field.placeholder=pmText('Referans kodu','Referral code');
 field.setAttribute('aria-label',field.placeholder);
 pmBy('prHelp').textContent=pmText('E-postanı doğruladığında %10 indirim kuponun hazır.','Verify your email to receive a 10% coupon.');
}
pmBy('prHasCode').onchange=()=>{
 pvRefSync(true);pvSizeAuth();
 if(pmBy('prHasCode').checked)pmBy('prCode').focus();
};
pmBy('prCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[\s-]/g,'')};
let prSequence=0;
async function pvRefProfile(){
 const seq=++prSequence,u=shipAccountUser?.id,root=pmBy('prProfile'),t=pmText;
 root.replaceChildren();
 if(!u||!pvProfileActive)return;
 root.innerHTML=`<div class="prDesc"><h2>${t('Referans kodum','My referral code')}</h2><p>${t('İlk uygun teslimattan 24 saat sonra %10 indirim kazan.','Earn 10% off 24 hours after the first eligible delivery.')}</p><strong role="status">…</strong></div>`;
 const msg=root.querySelector('strong');
 try{
  const {data,error}=await supabaseClient.rpc('pv_ref_profile');
  if(seq!==prSequence||shipAccountUser?.id!==u)return;
  if(error||!data?.code)throw error;
  if(window.pvMember)return pvMember.referral(root,data);
  msg.textContent=t('Kullanılabilir kupon','Available coupons')+' · '+data.available;
  const group=document.createElement('div');group.className='prShare';
  group.innerHTML=`<code></code><button type="button">${t('Kopyala','Copy')}</button>`;
  const code=group.querySelector('code'),b=group.querySelector('button');code.textContent=data.code;
  b.onclick=async()=>{
   try{await navigator.clipboard.writeText(data.code);b.textContent=t('Kopyalandı','Copied')}
   catch{window.getSelection().selectAllChildren(code);msg.textContent=t('Kodu seçip kopyalayabilirsin.','Select and copy the code.')}
  };
  root.append(group);
 }catch{msg.textContent=t('Kod yüklenemedi. Profili tekrar aç.','Could not load code. Reopen your profile.')}
}

