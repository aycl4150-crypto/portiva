let pvTel,pvTelLang;
let pvPhoneLoading;
function pvSyncTel(register){
 if(!window.intlTelInput){
  if(!register||pvPhoneLoading)return;
  const phoneScript=document.createElement('script');phoneScript.src='vendor/phone.js';
  pvPhoneLoading=new Promise(resolve=>{
   phoneScript.onload=()=>{pvSyncTel(shipAccountMode==='register');resolve(true)};
   phoneScript.onerror=()=>{pvPhoneLoading=null;resolve(false)};
  });
  document.head.append(phoneScript);return;
 }
 const input=document.getElementById('pvRegisterPhone'),lang=pmText('tr','en');
 if(register&&lang!==pvTelLang){
  const country=pvTel?.getSelectedCountryData().iso2||'tr';
  pvTel?.destroy();
  pvTel=window.intlTelInput(input,{initialCountry:country,separateDialCode:true,dropdownContainer:document.body,countrySearch:true,countryOrder:['tr'],i18n:lang==='tr'?{...countryTranslations,...interfaceTranslations}:{},validationNumberTypes:null});
  pvTelLang=lang;
 }
 pvTel?.setDisabled(!register);
}
