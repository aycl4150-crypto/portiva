const [pvTR,pvEN]=window.pvStrings;
const shipTranslations=Object.fromEntries(Object.entries(pvTR).map(([k,v])=>[v,pvEN[k]||v]));
const portivaTitleTR='PORTIVA - Denizcilerin Alışveriş Noktası';
let shipLang=window.pvInitialLang;
let pvLanguageLocked=window.pvEnglishLink;
// E-posta dili: yalnızca oturum açmış müşteri için Supabase'de saklanır.
// Oturum yoksa mevcut yerel dil seçimi kullanılmaya devam eder.
let shipEmailLanguageSyncId=0;
async function shipSaveEmailLanguage(language){
  const uid=shipAccountUser?.id;
  if(!uid)return;
  try{
    const {error}=await supabaseClient.rpc('shipshop_set_email_language',{p_language:language});
    if(error)throw error;
  }catch(err){console.warn('PORTIVA e-posta dil tercihi kaydedilemedi:',err.message||err);}
}
async function shipRestoreEmailLanguage(user){
  const seq=++shipEmailLanguageSyncId;
  if(!user?.id||pvLanguageLocked)return;
  try{
    const {data,error}=await supabaseClient.rpc('shipshop_get_email_language');
    if(error)throw error;
    if(seq!==shipEmailLanguageSyncId||shipAccountUser?.id!==user.id)return;
    if(data==='tr'||data==='en'){
      if(pvLanguageLocked||shipLang===data)return;
      shipLang=data;
      if(!shipCurrencyUserSelected)shipDisplayCurrency=data==='en'?'USD':'TRY';
      localStorage.setItem('shipshop_language',data);
      applyShipLanguage();
      shipAccountRender();shipRefreshPrices();window.pvRoute?.schedule(true);
    }
  }catch(err){console.warn('PORTIVA e-posta dil tercihi okunamadı:',err.message||err);}
}

const shipOriginalNodes = new WeakMap();
const shipOriginalAttributes = new WeakMap();
let shipLanguageBusy = false;
function translateShipString(value){
  if (typeof value !== 'string') return value;
  const trim = value.trim();
  const translated = Object.prototype.hasOwnProperty.call(shipTranslations,trim) ? shipTranslations[trim] : null;
  if(translated) return value.replace(trim, translated);
  // Dynamic category form heading; only known category names are translated.
  const suffix=' - Ürün Talep Formu';
  if(trim.endsWith(suffix)){
    const category=trim.slice(0,-suffix.length);
    if(Object.prototype.hasOwnProperty.call(fields,category))
      return value.replace(trim,(shipTranslations[category]||category)+' - Product Request Form');
  }
  const qty=trim.match(/^(\d+) ürün çeşidi(?: · (\d+) (adet · Tek talep numarası|toplam adet))?$/);
  if(qty){
    const types=qty[1]+' product'+(qty[1]==='1'?'':'s');
    const units=qty[2]?' · '+qty[2]+' item'+(qty[2]==='1'?'':'s'):'';
    return value.replace(trim,types+units+(qty[3]?.startsWith('adet')?' · One request number':''));
  }
  // Buttons may contain a trailing arrow as part of their text node.
  const match=trim.match(/^(.*?)(\s*[→↗])$/);
  if(match && shipTranslations[match[1].trim()]){
    return value.replace(trim,shipTranslations[match[1].trim()]+match[2]);
  }
  // Translate fixed UI fragments in generated tracking labels, without touching customer text.
  const fragments=[
    [/^(\d+) ürün çeşidi$/,'$1 product types'],
    [/^(\d+) aşama$/,'$1 steps'],
    [/^(\d+) adet$/,'$1 pcs'],
    [/^(\d+) toplam adet$/,'$1 total items'],
    [/^(\d+) adet toplamı:$/,'$1 pcs total:'],
    [/^Teklif edilen birim fiyat:/,'Quoted unit price:'],
    [/^(\d+) adet toplamı:/,'$1 pcs total:'],
    [/^Yeni teklif için son süre:/,'Deadline for revised quote:'],
    [/^Yeni teklif gelmezse talep otomatik silinir\.$/,'The request will be deleted automatically if no new quote arrives.']
  ];
  for(const [pattern,replacement] of fragments){
    if(pattern.test(trim))return value.replace(trim,trim.replace(pattern,replacement));
  }
  return value;
}
function applyShipLanguage(){
  if(shipLanguageBusy)return;
  shipLanguageBusy=true;
  try{
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      const parent=node.parentElement;
      if(!parent || parent.closest('script,style,textarea,option,[data-no-translate],.track-detail-value,.track-code,.track-item-title,.cart-item-title,.cart-item-category,.cart-item-index,.tracking-code,#shipConversationHistory,.photo-preview>span'))continue;
      if(!shipOriginalNodes.has(node))shipOriginalNodes.set(node,node.nodeValue);
      const stored=shipOriginalNodes.get(node);
      const current=node.nodeValue;
      if(current!==stored && current!==translateShipString(stored)) shipOriginalNodes.set(node,current);
      const original=shipOriginalNodes.get(node);
      const target=shipLang==='en'?translateShipString(original):original;
      if(node.nodeValue!==target)node.nodeValue=target;
    }
    for(const el of document.querySelectorAll('input[placeholder],textarea[placeholder],button[title],img[alt],input[title],.journey,[aria-label="Ürün fotoğrafı yükle"],#productPhoto')){
      for(const attr of ['placeholder','title','alt','aria-label']){
        if(!el.hasAttribute(attr))continue;
        let values=shipOriginalAttributes.get(el);
        if(!values){values={};shipOriginalAttributes.set(el,values);}
        if(!(attr in values))values[attr]=el.getAttribute(attr);
        const currentAttr=el.getAttribute(attr);
        if(currentAttr!==values[attr] && currentAttr!==translateShipString(values[attr])) values[attr]=currentAttr;
        const target=shipLang==='en'?translateShipString(values[attr]):values[attr];
        if(el.getAttribute(attr)!==target)el.setAttribute(attr,target);
      }
    }
    if (document.documentElement.lang!==shipLang) document.documentElement.lang=shipLang;
    window.pvLocalize?.(shipLang);
    const pageTitle=shipLang==='en' ? translateShipString(portivaTitleTR) : portivaTitleTR;
    if(!window.pvRoute)document.title=pageTitle;else pvRoute.title();
    document.getElementById('langTR')?.classList.toggle('active',shipLang==='tr');
    document.getElementById('langEN')?.classList.toggle('active',shipLang==='en');
    document.getElementById('langTR')?.setAttribute('aria-pressed',String(shipLang==='tr'));
    document.getElementById('langEN')?.setAttribute('aria-pressed',String(shipLang==='en'));
  }finally{shipLanguageBusy=false;}
}
function setShipLanguage(language){
  pvLanguageLocked=true;shipEmailLanguageSyncId++;
  window.pvRoute?.schedule(true);
  if(!shipCurrencyUserSelected)shipDisplayCurrency=language==='en'?'USD':'TRY';
  shipLang=language==='en'?'en':'tr';
  localStorage.setItem('shipshop_language',shipLang);
  void shipSaveEmailLanguage(shipLang);
  applyShipLanguage();
  shipRefreshPrices();
  shipAccountRender();
  
}
document.addEventListener('pv-ready',()=>{
  shipAccountRender();applyShipLanguage();
  const observer=new MutationObserver(()=>{
    if(shipLanguageBusy)return;
    observer.disconnect();
    applyShipLanguage();
    observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});
});

// PORTIVA V2 - Mesajlar yalnizca giris yapmis ve siparise bagli musteri icindir.
let shipConversationRequestNo='';
const shipMsgEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function liveHistory(data,en){return (data||[]).map(m=>`<div style="background:${m.sender_role==='admin'?'#edf5ff':'#f6f7f9'};border-radius:9px;padding:10px"><b>${m.sender_role==='admin'?'Admin':en?'You':'Siz'}</b> <small>${shipMsgEsc(new Date(m.created_at).toLocaleString(en?'en-GB':'tr-TR'))}</small><div style="white-space:pre-wrap;overflow-wrap:anywhere">${shipMsgEsc(m.body)}</div></div>`).join('')||`<p>${en?'No messages yet.':'Henüz mesaj yok.'}</p>`;}
async function shipLoadConversation(requestNo){
 shipConversationRequestNo=requestNo;
 const result=document.getElementById('trackingResult');
 let section=result?.querySelector('#shipConversation');
 if(!result)return;
 if(!section){section=document.createElement('section');section.id='shipConversation';section.style.cssText='margin-top:16px;padding:18px;border:1px solid #d9e1eb;border-radius:12px;background:white';result.appendChild(section);}
 const en=shipLang==='en';
 const {data:userData}=await supabaseClient.auth.getUser();
 if(!section.isConnected || shipConversationRequestNo!==requestNo)return;
 if(!userData?.user){section.innerHTML=`<h3>${pmIcon('chat')}${en?'Order messages':'Sipariş mesajları'}</h3><p>${en?'Sign in and link this order to your account to send messages.':'Mesaj göndermek için giriş yapıp bu siparişi hesabına bağlamalısın.'}</p>`;return;}
 section.innerHTML=`<h3>${pmIcon('chat')}${en?'Order messages':'Sipariş mesajları'}</h3><div id="shipConversationHistory" style="display:grid;gap:9px;max-height:360px;overflow:auto;margin:12px 0"></div><div id="shipConversationForm" style="display:flex;gap:8px;flex-wrap:wrap"><input id="shipConversationText" aria-label="${en?'Order message':'Sipariş mesajı'}" maxlength="2000" required style="flex:1;min-width:170px;padding:12px;border:1px solid #ccd5e0;border-radius:8px" placeholder="${en?'Write a message...':'Mesaj yaz...'}"><button type="button" id="shipConversationSend" style="padding:12px;border:0;border-radius:8px;background:#f8aa32">${en?'Send':'Gönder'}</button></div><p id="shipConversationStatus" role="status" style="font-size:12px"></p>`;
 const {data,error}=await supabaseClient.rpc('shipshop_messages_for_order',{p_request_no:requestNo});
 const status=section.querySelector('#shipConversationStatus');
 if(!section.isConnected || shipConversationRequestNo!==requestNo)return;
 if(error){if(status)status.textContent=(en?'Messages unavailable: ':'Mesajlar açılamadı: ')+error.message;const f=section.querySelector('#shipConversationForm');if(f)f.style.display='none';return;}
 const initialHistory=section.querySelector('#shipConversationHistory');
 if(!initialHistory)return;
 initialHistory.innerHTML=initialHistory.liveHtml=liveHistory(data,en);
 const conversationForm=section.querySelector('#shipConversationForm');
 if(!conversationForm)return;
 const sendButton=conversationForm.querySelector('#shipConversationSend');
 if(!sendButton)return;
 const sendMessage=async ev=>{
   ev.preventDefault();
   ev.stopPropagation();
   const input=conversationForm.querySelector('#shipConversationText');
   const btn=sendButton;
   const messageStatus=section.querySelector('#shipConversationStatus');
   const body=input?.value.trim();
   if(!body || btn?.disabled)return;
   btn.disabled=true;
   try{
     const {error:sendError}=await supabaseClient.rpc('shipshop_messages_send_for_order',{p_request_no:requestNo,p_body:body});
     if(sendError)throw sendError;
     input.value='';
     const {data:messages,error:refreshError}=await supabaseClient.rpc('shipshop_messages_for_order',{p_request_no:requestNo});
     if(refreshError)throw refreshError;
     const history=section.querySelector('#shipConversationHistory');
     if(history){
       history.innerHTML=(messages||[]).map(m=>`<div style="background:${m.sender_role==='admin'?'#edf5ff':'#f6f7f9'};border-radius:9px;padding:10px"><b>${m.sender_role==='admin'?'Admin':en?'You':'Siz'}</b> <small>${shipMsgEsc(new Date(m.created_at).toLocaleString(en?'en-GB':'tr-TR'))}</small><div style="white-space:pre-wrap;overflow-wrap:anywhere">${shipMsgEsc(m.body)}</div></div>`).join('')||`<p>${en?'No messages yet.':'Henüz mesaj yok.'}</p>`;
       history.scrollTop=history.scrollHeight;
     }
     if(messageStatus)messageStatus.textContent=en?'Message sent.':'Mesaj gönderildi.';
   }catch(err){
     if(messageStatus)messageStatus.textContent=(en?'Message failed: ':'Mesaj gönderilemedi: ')+err.message;
   }finally{
     if(btn)btn.disabled=false;
   }
 };
 sendButton.addEventListener('click',sendMessage);
 conversationForm.querySelector('#shipConversationText')?.addEventListener('keydown',ev=>{
   if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();ev.stopPropagation();sendButton.click();}
 });
}

function pvPortPanel(target,code,en){
 const root=target.closest('#trackingResult'), progress=root?.querySelector('.pm-progress');
 if(!progress)return;
 let panel=root.querySelector('#pvPortCode');
 if(!code){panel?.remove();return;}
 if(!panel){
  panel=document.createElement('section');panel.id='pvPortCode';panel.setAttribute('data-no-translate','');panel.setAttribute('aria-live','polite');
  progress.before(panel);
 }
 const valid=/^[0-9]{6}$/.test(code);
 const title=en?'PORTIVA Courier code':'PORTIVA Kurye teslimat kodun';
 const note=valid?(en?'Share this code only when you receive your order.':'Kodu yalnızca siparişini teslim alırken görevliye söyle.'):(code==='login'?(en?'Sign in to the account linked to this order to see the code.':'Kodu görmek için siparişin bağlı olduğu hesaba giriş yap.'):(en?'Unable to load the code. We’ll try again shortly.':'Kod yüklenemedi. Birazdan tekrar deneyeceğiz.'));
 panel.innerHTML='<div><h2>'+title+'</h2><p>'+note+'</p></div>';
 if(valid){
  const digits=document.createElement('strong');digits.setAttribute('aria-label',code.split('').join(' '));digits.className='pvPortDigits';
  for(const digit of code){const tile=document.createElement('span');tile.textContent=digit;tile.setAttribute('aria-hidden','true');digits.append(tile);}
  panel.append(digits);
 }
}
async function loadShipDeliveryTracking(requestNo,phone){
 const target=document.getElementById('shipDeliveryTracking'), offer=currentShipShopOffer, owner=shipAccountUser?.id;
 const current=()=>target?.isConnected&&offer===currentShipShopOffer&&offer?.request_no===requestNo&&owner===shipAccountUser?.id;
 if(!target)return;
 const {data,error}=await supabaseClient.rpc('shipshop_delivery_customer_get',{p_request_no:requestNo,p_phone:phone});
 if(!current())return;
 if(error){
  pvPortPanel(target,null);target.liveKey=null;target.style.display='block';
  target.textContent=pmText('Teslimat bilgileri alınamadı. ','Could not load delivery details. ');
  const retry=document.createElement('button');retry.type='button';retry.className='pm-btn pm-secondary';retry.textContent=pmText('Tekrar dene','Retry');
  retry.onclick=()=>{if(current())void loadShipDeliveryTracking(requestNo,phone)};target.append(retry);return
 }
 if(!data){pvPortPanel(target,null);target.style.display='none';target.liveKey=null;return}
 const port=data.method==='port'&&data.state==='in_transit'&&!['Teslim Edildi','Tamamlandı'].includes(pmDetail?.data?.status);
 if(!port)pvPortPanel(target,null);
 if(port){
  const result=owner?await supabaseClient.rpc('pv_delivery_code',{p_no:requestNo}):{data:null};
  if(!current())return;
  const value=owner?(result.error||!result.data?'retry':result.data):'login';
  const signature=JSON.stringify([value,shipLang]);
  if(target.portSignature!==signature||!document.getElementById('pvPortCode')){
   pvPortPanel(target,String(value),shipLang==='en');target.portSignature=signature;
  }
 }
 const history=shipAccountUser?await supabaseClient.rpc('pv_delivery_history',{p_no:requestNo}):{data:[]};
 if(!current())return;
 const key=JSON.stringify([data,shipLang,history.data]);
 if(target.liveKey===key)return;
 target.liveKey=key;
 const en=shipLang==='en';
 const labels=en?{preparing:'Preparing',assigned:'Courier / carrier assigned',in_transit:'In transit',at_port:'Arrived at port',delivered:'Delivered',exception:'Delivery issue'}:{preparing:'Hazırlanıyor',assigned:'Kurye / kargo atandı',in_transit:'Yolda',at_port:'Limana ulaştı',delivered:'Teslim edildi',exception:'Teslimat sorunu'};
 const methods=en?{courier:'Courier',cargo:'Cargo',port:'PORTIVA Courier'}:{courier:'Kurye',cargo:'Kargo',port:'PORTIVA Kurye'};
 const safe=v=>escapeHTML(String(v??'-'));
 const captions=en?['Method','Status','Company','Tracking number','Courier','Estimated delivery','Note']:['Yöntem','Durum','Firma','Takip numarası','Kurye','Tahmini teslimat','Not'];
 const movementLabels=en?{handed:'Handed to carrier',transit:'In transit',distribution:'Out for delivery',delivered:'Delivered'}:{handed:'Kargo firmasına teslim edildi',transit:'Gönderi yola çıktı',distribution:'Kurye dağıtıma çıktı',delivered:'Teslim edildi'};
 const filled=v=>v!=null&&!/^(?:\s*|[-—–]+|null|undefined)$/i.test(String(v).trim());
 const clock=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(en?'en-GB':'tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+(en?' UTC+3':' TSİ'):'';
 const events=[...(Array.isArray(history.data)?history.data:[]),...(data.method==='courier'&&Array.isArray(data.external47)?data.external47:[])].filter(h=>h&&filled(h.stage)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const state=data.state==='delivered'||data.state==='exception'?labels[data.state]:movementLabels[events[0]?.stage||data.movement]||labels[data.state];
 const title=filled(data.company)?data.company:methods[data.method]||captions[0];
 const rows=[[captions[3],data.number],[captions[4],data.courier],[captions[5],data.state!=='delivered'?clock(data.eta):''],[captions[6],data.note]].filter(x=>filled(x[1]));
 const open=target.querySelector('details')?.open;
 target.innerHTML='<div class="pv47ship" data-state="'+(data.state==='delivered'?'delivered':'active')+'"><span>'+safe(title)+'</span>'+(state?'<strong>'+safe(state)+'</strong>':'')+'</div>';
 for(const [key,value] of rows){
  const row=document.createElement('div');row.className='pv47row';
  const k=document.createElement('span'),v=document.createElement('b');k.textContent=key;v.textContent=value;row.append(k,v);target.append(row)
 }
 try{
  const u=new URL(data.url);
  if(u.protocol==='https:'&&!u.username&&!u.password){
   const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=en?'Track shipment ↗':'Gönderiyi takip et ↗';target.append(a)
  }
 }catch{}
 if(events.length){
  const log=document.createElement('details');log.open=open??events.length<=2;
  const heading=document.createElement('summary');heading.textContent=(en?'Shipment history':'Gönderi hareketleri')+' · '+events.length;log.append(heading);
  for(const h of events){
   const row=document.createElement('div'),time=document.createElement('small');
   row.textContent=movementLabels[h.stage]||labels[h.stage]||h.stage;time.textContent=clock(h.at);row.append(time);log.append(row)
  }
  target.append(log)
 }
 target.style.display='block';
}

/* PORTIVA FX display only. Canonical quote and payments remain TRY. */
let shipFxRate=null, shipFxDate='', shipFxSource='';
let shipDisplayCurrency=(localStorage.getItem('shipshop_currency')==='USD'||localStorage.getItem('shipshop_currency')==='TRY')?localStorage.getItem('shipshop_currency'):(shipLang==='en'?'USD':'TRY');
let shipCurrencyUserSelected=localStorage.getItem('shipshop_currency')==='USD'||localStorage.getItem('shipshop_currency')==='TRY';
function shipFormatCurrency(tryAmount){
 const usd=shipDisplayCurrency==='USD'&&Number.isFinite(shipFxRate)&&shipFxRate>0;
 return new Intl.NumberFormat(usd?'en-US':'tr-TR',{style:'currency',currency:usd?'USD':'TRY'}).format(usd?tryAmount/shipFxRate:tryAmount);
}
function shipCurrencySelector(){
 const en=shipLang==='en';
 return `<div class="ship-fx-panel" data-no-translate><div class="ship-fx-top"><b>${en?'Display currency':'Gösterim para birimi'}</b><div class="ship-fx-buttons"><button type="button" onclick="shipSetCurrency('TRY')" data-currency="TRY">₺ TRY</button><button type="button" onclick="shipSetCurrency('USD')" data-currency="USD">$ USD</button></div></div><small class="ship-fx-info"></small></div>`;
}
function shipSetCurrency(currency){
 if(currency==='USD'&&!(Number.isFinite(shipFxRate)&&shipFxRate>0))return;
 shipDisplayCurrency=currency==='USD'?'USD':'TRY';shipCurrencyUserSelected=true;
 localStorage.setItem('shipshop_currency',shipDisplayCurrency);
 shipRefreshPrices();
}
function shipRefreshPrices(){
 document.querySelectorAll('.ship-price[data-try]').forEach(el=>{
   const n=Number(el.dataset.try);
   if(Number.isFinite(n)){const formatted=shipFormatCurrency(n);if(el.textContent!==formatted)el.textContent=formatted;}
 });
 document.querySelectorAll('.ship-fx-panel').forEach(panel=>{
   panel.querySelectorAll('button[data-currency]').forEach(btn=>{
     btn.classList.toggle('active',btn.dataset.currency===shipDisplayCurrency);
     btn.disabled=btn.dataset.currency==='USD'&&!(Number.isFinite(shipFxRate)&&shipFxRate>0);
   });
   const heading=panel.querySelector('.ship-fx-top b');
   if(heading){const label=shipLang==='en'?'Display currency':'Gösterim para birimi';if(heading.textContent!==label)heading.textContent=label;}
   const info=panel.querySelector('.ship-fx-info');
   if(info){const infoText=shipFxRate
     ?(shipLang==='en'?`TCMB selling rate · 1 USD = ${shipFxRate.toLocaleString('tr-TR')} TRY · ${shipFxDate}. Display only; official quote remains in TRY.`:`TCMB satış kuru · 1 USD = ${shipFxRate.toLocaleString('tr-TR')} TL · ${shipFxDate}. Yalnızca gösterim; esas teklif TL'dir.`)
     :(shipLang==='en'?'USD rate unavailable. Prices are shown in TRY.':'USD kuru alınamadı. Fiyatlar TL gösteriliyor.');
     if(info.textContent!==infoText)info.textContent=infoText;}
 });
}
async function shipLoadFxRate(){
 try{
  const {data,error}=await supabaseClient.rpc('shipshop_get_usd_try_rate');
  if(error)throw error;
  const row=data?.[0],rate=Number(row?.rate);
  if(Number.isFinite(rate)&&rate>0&&rate<10000){shipFxRate=rate;shipFxDate=row.rate_date||'';shipFxSource=row.source||'';}
 }catch(err){console.warn('PORTIVA kur bilgisi okunamadı:',err.message||err);}
 shipRefreshPrices();
}
document.addEventListener('pv-ready',()=>{
 if(!shipCurrencyUserSelected)shipDisplayCurrency=shipLang==='en'?'USD':'TRY';
 shipLoadFxRate();
 const fxObserver=new MutationObserver(()=>shipRefreshPrices());
 // Observe only new elements; ignore price/label text changes to prevent loops.
 fxObserver.observe(document.body,{childList:true,subtree:true});
});
