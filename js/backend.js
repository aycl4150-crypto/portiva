// SUPABASE BAĞLANTISI

const SUPABASE_URL = window.PORTIVA?.url?.trim().replace(/[/]+$/, "");
const SUPABASE_KEY = window.PORTIVA?.publishableKey?.trim();
if (!SUPABASE_URL?.startsWith('https://') || !SUPABASE_KEY?.startsWith('sb_publishable_')) {
  const notice=document.createElement('p');
  notice.style.cssText='padding:24px;font:16px system-ui;color:#091e35';
  notice.textContent='PORTIVA bağlantısı henüz kurulmadı. portiva-config.js içinde yeni proje URL ve Publishable Key alanlarını doldurun.';
  document.body.replaceChildren(notice);
  throw new Error('PORTIVA configuration missing');
}

const supabaseClient = window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storageKey:'portiva-customer-'+new URL(SUPABASE_URL).hostname+'-auth'}}) || (() => {
  // Keep browsing available on an interrupted connection. Never simulate a successful write.
  const failed=async()=>({data:null,error:{message:document.documentElement.lang==='en'?'Service unavailable. Reconnect and reload the page.':'Bağlantı kurulamadı. İnternet bağlantını kontrol edip sayfayı yenile.'}});
  document.getElementById('pvOffline').hidden=false;
  return {auth:{getUser:async()=>({data:{user:null}}),onAuthStateChange(){},signUp:failed,resend:failed,signInWithPassword:failed,signOut:failed},rpc:failed,storage:{from:()=>({upload:failed})}};
})();

