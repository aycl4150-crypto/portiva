window.pvCrew=(()=>{
const t=pmText,root=pmBy('crewStore'),nav=pmBy('crewNav');
const link=document.createElement('link');link.rel='stylesheet';link.href='assets/crew/store.css?v=extra2';document.head.append(link);
const ids=['cap','beanie','mask','keys','shirt','flask','bag','neck'];
const names=['Şapka','Bere','Kar Maskesi','Anahtarlık Seti','T-Shirt','Termos','Sırt Çantası','Boyunluk'];
const en=['Cap','Beanie','Balaclava','Keyring set','T-Shirt','Travel flask','Backpack','Neck gaiter'];
const model=s=>s.split('-')[0],name=s=>t(names,en)[ids.indexOf(model(s))]+(s.includes('-')?' · '+s.slice(6):'');
const tl=v=>Number(v).toLocaleString('tr-TR')+' TL';
function add(p,tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;p.append(e);return e}
function btn(p,text,fn,cls){const e=add(p,'button',text,cls);e.type='button';e.onclick=fn;return e}
function img(p,i){const e=add(p,'img');if(localStorage.pvLite==='1')e.loading='lazy';e.src='assets/crew/'+i+'.webp'+(ids[i]==='neck'?'?v=2':'');e.alt='PORTIVA '+name(ids[i]);e.width=e.height=418;return e}
async function read(op,a={}){const {data,error}=await supabaseClient.rpc('pv_crew',{op,a});if(error||!data)throw Error('crew');return data}
function size(p,rows,fn){
 const x=add(p,'select');x.ariaLabel=t('Beden','Size');
 for(const r of rows){const o=new Option(r.sku.slice(6),r.sku);o.disabled=!r.available;x.add(o)}
 x.value=(rows.find(r=>r.available)||rows[0]).sku;x.onchange=()=>fn(rows.find(r=>r.sku===x.value))
}
function variants(d,id){const sizes=['S','M','L','XL','XXL'];return d.products.filter(r=>model(r.sku)===id).sort((a,b)=>sizes.indexOf(a.sku.slice(6))-sizes.indexOf(b.sku.slice(6)))}
let seq=0;
function show(){hideAll();root.style.display='block';window.scrollTo(0,0);store();window.pvRoute?.schedule()}
async function store(){
 const version=++seq,user=shipAccountUser?.id;
 root.replaceChildren();const crumb=add(root,'div','','crewCrumb');
 btn(crumb,t('Ana Sayfa','Home'),showHome);add(crumb,'span','›');add(crumb,'strong',t('PORTIVA Mağazası','PORTIVA Store'));
 const banner=add(root,'div','','crewBanner'),copy=add(banner,'div');
 add(copy,'small','PORTIVA   /   CREW COLLECTION');
 add(copy,'h1',t('PORTIVA Mağazası','PORTIVA Store'));
 add(copy,'p',t('Puanlarınla seç, siparişinle ücretsiz teslim al.','Choose gifts with points and receive them with your order.'));
 const wallet=add(banner,'div','','crewWallet');
 if(!user)btn(wallet,t('Puanların için giriş yap','Sign in to view points'),()=>showShipAccount());
 const wait=add(root,'p',t('Koleksiyon yükleniyor…','Loading collection…'));
 let d;
 try{d=await read('wallet')}catch{if(wait.isConnected){wait.textContent=t('Mağazaya bağlanılamadı. ','Store unavailable. ');btn(wait,t('Yenile','Retry'),store)}return}
 if(version!==seq||user!==shipAccountUser?.id)return;
 wait.remove();
 // Display only. Checkout always requires a live stock record.
 if(!d.products.some(r=>r.sku==='neck')){
  d={...d,products:[...d.products,{sku:'neck',price:350,pts:175,available:false,pendingSetup:true}]};
 }
 if(user){
  wallet.classList.add('pvx-wallet');
  add(wallet,'small',t('PORTIVA Coin · Kullanılabilir','PORTIVA Coin · Available'));
  btn(wallet,t('Hediyelerime göz at →','See available gifts →'),()=>{filter.value='mine';paint();tools.scrollIntoView({block:'center'})});
  add(wallet,'strong',d.balance+' P');add(wallet,'span',d.pending+' P '+t('teslimat bekliyor','pending delivery'));
  const log=add(root,'details','','crewLog');add(log,'summary',t('Puan hareketlerim','My points history'));
  if(!d.history?.length)add(log,'p',t('Henüz puan hareketin yok.','No points activity yet.'));
  const tabs=add(log,'nav','','pvx-tabs'),empty=add(log,'p',t('Bu grupta hareket yok.','No matching activity.'));empty.hidden=true;
  if(d.history?.length)for(const [label,state] of [[t('Tümü','All'),'all'],[t('Teslim edildi','Delivered'),'paid'],[t('Bekleyen','Pending'),'pending'],[t('İptal','Cancelled'),'cancel']]){
   const b=btn(tabs,label,()=>{let seen=0;for(const el of log.querySelectorAll('[data-coin]')){el.hidden=state!=='all'&&el.dataset.coin!==state;if(!el.hidden)seen++}empty.hidden=!!seen;for(const x of tabs.children)x.setAttribute('aria-pressed',String(x===b))});
   b.setAttribute('aria-pressed',String(state==='all'))
  }
  for(const h of d.history||[]){
   const row=add(log,'div');row.dataset.coin=h.voided?'cancel':h.delivered?'paid':'pending';add(row,'strong',h.num+' · '+(h.voided?t('İptal','Cancelled'):h.delivered?t('Teslim edildi','Delivered'):t('Bekliyor','Pending')));
   add(row,'span','+'+h.earned+' P   /   −'+(h.spent+h.giftpts)+' P');
   if(h.gifts.length)add(row,'small',h.gifts.map(name).join(', '));
   if(!h.voided&&h.expires&&h.leftpts>0)add(row,'small',t('Son kullanım ','Expires ')+new Date(h.expires).toLocaleDateString(t('tr-TR','en-GB')));
  }
 }
 const how=add(root,'details','','crewLog');add(how,'summary',t('Puanlarımı nasıl kullanırım?','How do points work?'));
 add(how,'p',t('1 P = 1 TL. En az 10 puanla, kupondan kalan tutarın %10’una kadar indirim yapabilirsin. Siparişe göre %2’ye kadar kazanırsın. Yeni puanlarını hemen hediye için kullanabilir, kalanını teslimattan itibaren 12 ay içinde harcayabilirsin.','1 P = 1 TL. Apply at least 10 points for up to 10% off after coupons. Earn up to 2%. Use new points for gifts now. Remaining points expire 12 months after delivery.'));
 const tools=add(root,'div','','crewTools');add(tools,'h2',t('Koleksiyon','Collection'));const grid=add(root,'div','','crewGrid');
 const filter=add(tools,'select');filter.ariaLabel=t('Ürün filtresi','Product filter');
 filter.add(new Option(t('Tüm ürünler','All products'),'all'));filter.add(new Option(t('Stoktakiler','In stock'),'in'));
 if(user)filter.add(new Option(t('Puanımla alabileceklerim','Within my balance'),'mine'));
 function paint(){
  grid.replaceChildren();
  ids.forEach((id,i)=>{
   const rows=variants(d,id).filter(r=>filter.value==='all'||(r.available&&(filter.value!=='mine'||r.pts<=d.balance)));
   if(!rows.length)return;
   let r=rows.find(v=>v.available)||rows[0];
   const c=add(grid,'article');img(c,i);const body=add(c,'div');add(body,'h3',name(id));
   add(body,'small',t(['Ayarlanabilir','Katlamalı triko','Tam yüz · Polar','Lazerli LED fener ve 1 m metre','Bisiklet yaka · S–XXL','Çelik gövde · 450 ml','Laptop bölmeli','Çok amaçlı · Lacivert'],['Adjustable','Cuffed knit','Full face · Fleece','LED torch with laser and 1 m tape','Crew neck · S–XXL','Steel body · 450 ml','Laptop compartment','Multi-use · Navy'])[i]);
   const price=add(body,'strong'),hint=add(body,'small'),actions=add(body,'div','','crewActions');
   if(id==='shirt')size(actions,rows,v=>{r=v;refresh()});
   const buy=btn(actions,'',()=>{
    cart.push({category:id==='shirt'||id==='neck'||i<3?'Giyim':'Diğer',product_name:'PORTIVA '+names[i],brand:'PORTIVA',model:r.sku,size:id==='shirt'?r.sku.slice(6):'',quantity:1,photo:null,color:'Lacivert',description:'PORTIVA · '+tl(r.price),specs:'',package_preference:''});updateCartCount();showCart()
   });
   function refresh(){
    price.textContent=tl(r.price)+t('  veya  ','  or  ');add(price,'em',r.pts+' P');
    buy.disabled=!r.available;buy.textContent=r.pendingSetup?t('Yakında','Coming soon'):r.available?t('Sepete ekle','Add to cart'):t('Stokta yok','Out of stock');
    hint.textContent=r.pendingSetup?t('PORTIVA koleksiyonu','PORTIVA collection'):!r.available?t('Yakında','Coming soon'):!user?t('Hediye seçimi ödemede','Choose gifts at checkout'):d.balance>=r.pts?t('Puanın yeterli · Ödemede seç','Redeem at checkout'):(r.pts-d.balance)+t(' P kaldı',' P to go')
   }refresh()
  });
  if(!grid.children.length)add(grid,'p',t('Bu filtreye uygun ürün yok.','No matching products.'));

 }filter.onchange=paint;paint();
 add(root,'p',t('Görseller temsilidir. TL ile eklediğin ürünler için son fiyat teklifinde belirtilir. Ücretsiz ürünleri teklifini onayladıktan sonra ödeme bölümünde seçebilirsin.','Illustrative images. Cash prices are confirmed in your quote. Choose free gifts after accepting your quote.'),'crewNote');
 if(user)btn(root,t('Siparişlerime git','My orders'),()=>showShipAccount(),'crewOrders')
}
const entry=btn(document.querySelector('#shipAuthMember .pm-cover'),'',show,'crewAccount');entry.dataset.noTranslate='';
let prior='';
function refreshUser(){
 const key=shipLang+shipAccountUser?.id;if(prior===key)return;prior=key;
 nav.querySelector('span').textContent=t('PORTIVA Mağazası','PORTIVA Store');
 entry.textContent=t('Coin cüzdanım →','Coin wallet →');
 if(root.style.display==='block')store();else root.replaceChildren()
}
new MutationObserver(refreshUser).observe(pmBy('shipMemberEmail'),{childList:true});refreshUser();
const args=pay=>({no:pay.args.p_request_no,phone:pay.args.p_phone,coupon:pay.id,points:pay.points||0});
function giftGoals(panel,d,pay,left){
 const goals=[];
 for(const id of ids){
  if(pay.gifts.some(s=>model(s)===id))continue;
  const best=variants(d,id).filter(r=>r.available).sort((a,b)=>a.pts-b.pts)[0];
  if(best&&best.pts>left)goals.push(best);
 }
 if(!goals.length)return;
 goals.sort((a,b)=>a.pts-b.pts);
 const r=goals[0],gap=r.pts-left;
 // Compare in kuruş. The rate is the actual award for the discounted order.
 const net=Math.round(Number(d.net)*100),earned=Number(d.earned);
 if(!d.known||!(earned>0&&net>0))return;
 const extra=Math.ceil(gap*net/earned);
 // At 75% progress, allow up to 50% extra spend instead of 20%.
 const closeToGoal=left*4>=r.pts*3;
 if(extra*(closeToGoal?2:5)>net)return;
 const box=add(panel,'section','','crewGoals');
 add(box,'strong',t('Hediyene çok az kaldı!','Almost there!'));
 const row=add(box,'div','','crewGoal');
 img(row,ids.indexOf(model(r.sku))).loading='lazy';
 const info=add(row,'div');
 add(info,'strong','PORTIVA '+name(r.sku));
 add(info,'b',t(gap+' puan kaldı',gap+' points to go')+' · '+left+' / '+r.pts+' P');
 const meter=add(info,'progress');
 meter.max=r.pts;meter.value=left;meter.setAttribute('aria-label',name(r.sku));
 const progress=Math.floor(left*100/r.pts);
 add(info,'small',t('Hedefe ilerlemen · %'+progress,progress+'% of goal reached'));
 const amount=tl(extra/100);
 add(row,'span',pay.points>=gap?t('Puan indirimini kaldırarak bu hediyeyi seçebilirsin.','Remove your points discount to choose this gift.'):
 t('Yaklaşık '+amount+' daha alışveriş yaparak bu hediyeye ulaşabilirsin.','Spend about '+amount+' more to reach this reward.'));
 if(pay.points<gap)add(box,'small',t('Tahmin bu siparişin puan oranına göre hesaplandı.','Based on this order’s earning rate.'));
 return true
}
async function preview(pay){
 const a=pay.surface||pay.action,n=pay.version=(pay.version||0)+1;
 pay.ready=false;const go=a.querySelector('.track-accept');go.disabled=true;
 let panel=a.querySelector('.crewPay');if(!panel){panel=document.createElement('div');panel.className='crewPay';a.querySelector('.prBill').before(panel)}
 panel.textContent=t('Puanlar hesaplanıyor…','Checking points…');
 pay.points=pay.points||0;pay.gifts=pay.gifts||[];
 const valid=()=>pay.current()&&pay===prPayment&&n===pay.version;
 let d;
 try{d=await pay.calculate();if(d.net==null)throw Error()}
 catch{if(!valid())return;if(pay.problem)return pay.problem();panel.textContent=t('Puan bilgisi doğrulanamadı. ','Could not verify points. ');btn(panel,t('Yenile','Retry'),()=>prLoadPayment(a,pay.args.p_request_no,pay.args.p_phone));return}
 if(!valid())return;
 pay.net=Number(d.net);pay.earned=d.earned;pay.ready=true;go.disabled=false;
 const pool=d.balance-pay.points+d.earned;
 function paint(){
  panel.replaceChildren();
  const head=add(panel,'div','','crewLine');add(head,'strong','PORTIVA Coin');add(head,'b',d.balance+' P');
  if(d.limit){
   const controls=add(panel,'div','','crewInput');const field=add(controls,'input');field.type='number';field.min=10;field.max=d.limit;field.step=1;field.inputMode='numeric';field.ariaLabel=t('Kullanılacak puan','Points to apply');field.value=pay.points||d.limit;field.disabled=!!pay.points;field.required=true;
   btn(controls,pay.points?t('Kaldır','Remove'):t('Puan kullan','Apply points'),()=>{if(!pay.points&&!field.reportValidity())return;pay.points=pay.points?0:Number(field.value);preview(pay)});
  }
  add(panel,'small',d.limit?'10–'+d.limit+t(' P kullanabilirsin · 1 P = 1 TL',' P available · 1 P = 1 TL'):t('İndirim için en az 10 P gerekir. Üst sınır kalan tutarın %10’u.','Minimum 10 P. Limit 10% of the remaining amount.'));
  add(panel,'p',d.known?t('Bu siparişten kazanacağın','Earn on this order')+'  +'+d.earned+' P':t('Bu teklif için puan kazanımı tanımlanmadı.','No points assigned to this quote.'));
  let total=0;const before=pay.gifts.length;
  pay.gifts=pay.gifts.filter(s=>{const r=d.products.find(x=>x.sku===s&&x.available);if(!r||total+r.pts>pool)return false;total+=r.pts;return true});
  if(before!==pay.gifts.length)add(panel,'small',t('Puan veya stok değişti. Hediye seçimini kontrol et.','Selection updated. Check your gifts.'));
  pay.giftpts=total;
  const gift=add(panel,'div','','crewLine');add(gift,'strong',t('Ücretsiz ürünler','Free gifts'));add(gift,'b',(pool-total)+' P');
  const giftNote=add(panel,'small',t('Yeni puanların dahil. Seçtiğin ürünler aynı paketle gelir.','Includes new points. Gifts ship with your order.'));
  let count=0,more,moreLabel;
  ids.map((id,i)=>({id,i})).sort((a,b)=>Number(pay.gifts.some(s=>model(s)===b.id))-Number(pay.gifts.some(s=>model(s)===a.id))).forEach(({id,i})=>{
   const chosen=pay.gifts.find(x=>model(x)===id);
   const rows=variants(d,id).filter(r=>r.available&&(r.pts<=pool-total||r.sku===chosen));
   if(!rows.length)return;
   count++;let r=rows.find(x=>x.sku===chosen)||rows[0];
   if(count===4){more=add(panel,'details','','crewAll');more.open=!!pay.moreGifts;moreLabel=add(more,'summary');more.ontoggle=()=>{if(more.isConnected)pay.moreGifts=more.open}}
   const row=add(more||panel,'div','','crewGift');img(row,i);const text=add(row,'div');add(text,'strong',name(id));const cost=add(text,'small',r.pts+' P · 0 TL');
   if(!chosen&&id==='shirt')size(text,rows,v=>{r=v;cost.textContent=v.pts+' P · 0 TL'});else if(id==='shirt')add(text,'small',chosen.slice(6));
   if(!chosen&&pay.gifts.length>=7){add(text,'small',t('En fazla 7 farklı hediye','Up to 7 different gifts'));return}
   btn(row,chosen?t('Çıkar','Remove'):t('Ekle','Add'),()=>{pay.gifts=chosen?pay.gifts.filter(s=>s!==chosen):[...pay.gifts,r.sku];paint()},chosen?'selected':'')
  });
  if(moreLabel)moreLabel.textContent=t('Tümünü gör','View all')+' ('+count+')';
  const suggested=giftGoals(panel,d,pay,pool-total);
  if(!count){
   gift.remove();giftNote.remove();
   if(!suggested&&d.earned>0)add(panel,'small',t('Puanlarını biriktirebilir, sonraki alışverişlerinde indirim veya hediye için kullanabilirsin.','Save your points for discounts or gifts on future orders.'));
  }
  pay.repaint(d);
 }paint();
}
function summary(p,pay){if(pay.gifts?.length)add(p,'small',t('Hediye','Gift')+' · '+pay.gifts.map(name).join(', ')+' · '+pay.giftpts+' P')}
async function receipt(a,params,current){
 try{
  const {receipt:r}=await read('preview',{no:params.p_request_no,phone:params.p_phone});if(!current()||!r)return;
  const bill=a.querySelector('.prBill')||add(a,'div','','prBill');bill.lastElementChild?.remove();
  if(r.spent)add(bill,'div',t('Puan indirimi','Points discount')+' · −'+r.spent+' TL');
  add(bill,'div',t('Demo ödeme','Demo payment')+' · '+tl(r.paid));add(bill,'div',r.voided?t('İptal','Cancelled'):'PORTIVA · +'+r.earned+' P');
  summary(bill,r)
 }catch{if(current())add(a,'small',t('Puan dökümü yüklenemedi.','Points receipt unavailable.'))}
}
let selection=null;
function leaveExtra(){
 if(!selection)return;
 selection=null;
 document.querySelectorAll('.pvOrderContext,.pvExtraMore').forEach(x=>x.remove());
 document.body.classList.remove('pvChoosing');
}
function backToOrder(ctx){
 if(ctx!==selection||shipAccountUser?.id!==ctx.owner)return;
 showTracking();
 pmFromList=ctx.list;
 const legacy=pmBy('trackingNumberLegacy');
 legacy.checked=!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(ctx.no);
 legacy.dispatchEvent(new Event('change'));
 pmBy('trackingNumber').value=ctx.no;pmBy('trackingPhone').value=ctx.phone;
 window.pvLookup().then(async()=>{
  await window.pvPayLoading;
  if(currentShipShopOffer?.request_no===ctx.no)
   pmBy('shipDemoPayAction')?.querySelector('.pvExtra')?.scrollIntoView({block:'center'})
 })
}
function choose(ctx){
 selection=ctx;
 document.body.classList.add('pvChoosing');
 showCategories();
 for(const id of ['categories','requestForm']){
  const root=pmBy(id),bar=add(root,'div','','pvOrderContext');
  bar.dataset.noTranslate='';root.prepend(bar);
  add(bar,'strong',t('Ek ürün talebi','Add items')+' · '+ctx.no);
  btn(bar,t('Siparişe dön','Return to order'),()=>backToOrder(ctx));
 }
 const form=pmBy('productForm');
 const more=add(form,'button',t('+ Bir ürün daha seç','+ Choose another product'),'pvExtraMore');
 more.type='submit';pmBy('formMessage').before(more)
}
function setupExtra(){
 if(!selection)return false;
 pmBy('submitButton').textContent=t('Ek teklif iste →','Request quote →');
 pmBy('formTitle').textContent=t('Ürün detayları','Product details');
 return true
}
async function submitExtra(item,more){
 const ctx=selection;
 if(!ctx||ctx.busy)return;
 const labels={category:'Kategori',brand:'Marka',model:'Model',size:'Beden',color:'Renk',specs:'Özellikler',package_preference:'Paket',description:'Açıklama'};
 const note=Object.entries(labels).filter(([k])=>item[k]).map(([k,v])=>v+': '+item[k]).join(' · ');
 if(note.length>600)return showMessage(t('Ürün detaylarını '+(note.length-600)+' karakter kısalt.','Shorten details by '+(note.length-600)+' characters.'),'error');
 if(!ctx.owner||shipAccountUser?.id!==ctx.owner)return showMessage(t('Oturum değişti. Siparişini yeniden aç.','Reopen the order.'),'error');
 const row={name:item.product_name,qty:item.quantity,note,photo:item.photo};
 if(more){
  ctx.rows.push(row);
  for(const bar of document.querySelectorAll('.pvOrderContext')){
   const chip=btn(bar,row.qty+' × '+row.name+'  ×',()=>{ctx.rows=ctx.rows.filter(x=>x!==row);document.querySelectorAll('.pvOrderContext button').forEach(b=>{if(b.item===row)b.remove()});pmBy('productForm').querySelector('.pvExtraMore').hidden=false});
   chip.item=row;chip.title=t('Ürünü çıkar','Remove item');chip.setAttribute('aria-label',chip.title+' · '+row.name)
  }
  pmBy('productForm').querySelector('.pvExtraMore').hidden=ctx.rows.length>=29;
  showCategories();return
 }
 ctx.busy=true;
 const form=pmBy('productForm');form.inert=true;
 pmBy('submitButton').textContent=t('Gönderiliyor…','Sending…');
 try{
  const items=[];
  for(const entry of [...ctx.rows,row]){
   const {photo,...data}=entry;
   if(photo){
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[photo.type];
    if(!entry.photo_path){
     const path=crypto.randomUUID()+'.'+ext;
     const {error}=await supabaseClient.storage.from('product-photos').upload(path,photo,{contentType:photo.type,upsert:false});
     if(error)throw error;
     entry.photo_path=path
    }
    data.photo_path=entry.photo_path
   }
   items.push(data)
  }
  if(ctx!==selection||ctx.owner!==shipAccountUser?.id)return;
  const {error}=await supabaseClient.rpc('pv_extra',{op:'ask',a:{no:ctx.no,rev:ctx.rev,items}});
  if(error)throw error;
  backToOrder(ctx)
 }catch{
  if(ctx===selection)showMessage(t('Talep gönderilemedi. Bağlantını ve sipariş durumunu kontrol et.','Could not send. Check your connection and order status.'),'error')
 }finally{ctx.busy=false;form.inert=false;if(selection===ctx)setupExtra()}
}
async function extraOrder(pay){
 const host=pay.action, no=pay.args.p_request_no;
 const box=add(host,'section','','pvExtra');
 host.querySelector('.track-accept').before(box);
 const valid=()=>box.isConnected&&pay.current()&&prPayment===pay;
 const rpc=async(op,a={})=>{
  const {data,error}=await supabaseClient.rpc('pv_extra',{op,a:{no,...a}});
  if(error)throw error;return data
 };
 let state,busy=false,timer;
 async function run(op='get',args={}){
  if(busy||!valid())return;
  clearTimeout(timer);busy=true;box.inert=true;
  try{
   const result=await rpc(op,{token:state?.token,...args});
   if(!valid())return;
   if(op==='accept'){
    prPayment=null;closeShipDemoPayment();
    const {data,error}=await supabaseClient.rpc('lookup_shipshop_cart_request',pay.args);
    if(error||!data)throw Error();
    if(pay.current()){currentShipShopOffer.revision=data.quote_revision;pmPaintDetail(data,true)}
    return
   }
   state=op==='cancel'?await rpc('get'):result;
   if(valid())draw()
  }catch{
   if(!box.isConnected)return;
   if(op==='ask'||state?.token){pay.extraPending=true;host.querySelector('.track-accept').style.display='none'}
   box.querySelector('.extraError')?.remove();
   const err=add(box,'div',t('Ek talep güncellenemedi. Siparişi yenileyip durumunu kontrol et.','Refresh the order to check the add-on request.'),'extraError');
   btn(err,t('Siparişi yenile','Refresh order'),()=>location.reload());
  }finally{
   busy=false;box.inert=false;
   if(valid()&&state?.token&&!state.amount){
    const check=()=>{if(valid()){if(document.hidden)timer=setTimeout(check,60000);else run()}};
    timer=setTimeout(check,60000)
   }
  }
 }
 function draw(){
  box.replaceChildren();
  const go=host.querySelector('.track-accept');
  go.hidden=!!state.token;go.style.display=state.token?'none':'';
  pay.extraPending=!!state.token;
  const reject=host.closest('.track-decision')?.querySelector('.track-reject');if(reject)reject.disabled=pay.extraPending||!!pay.token;
  if(state.added>0){
   add(box,'small',t('İlk sipariş','Original order')+' · '+tl(state.base-state.added));
   add(box,'small',t('Eklenen ürünler','Added items')+' · '+tl(state.added));
   add(box,'strong',t('Toplam teklif','Quote total')+' · '+tl(state.base))
  }
  if(!state.token){
   if(!state.added)box.classList.add('pvExtraBare');
   const cta=btn(box,'',()=>choose({no,rev:state.rev,owner:pay.owner,phone:pay.args.p_phone,list:pmFromList,rows:[]}), 'pvExtraStart');
   cta.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l8-4 8 4-8 4zM4 7v10l8 4V11m8-4v5M15 18h7m-3.5-3.5v7"/></svg>';
   add(cta,'span',t('Siparişime ürün ekle','Add to my order'));return
  }
  box.classList.remove('pvExtraBare');
  const priced=state.amount>0;
  add(box,'strong',priced?t('Ek fiyat teklifin hazır','Your quote is ready'):t('Ek ürün talebin inceleniyor','Awaiting a quote'));
  state.items.forEach((x,i)=>{
   const product={product_name:x.name,...pvWear.parseNote(x.note)};
   const clothing=product.category==='Giyim';
   const info=clothing?pvWear.rows(product).map(([,v])=>v).filter(Boolean).join(' · '):x.note;
   const line=add(box,'div',x.qty+' × '+x.name+' '+(info||'')+(priced?' · '+tl(Math.round(x.qty*state.prices[i]*100)/100):''));
   if(clothing){
    if(product.description)add(line,'small',product.description);
    if(!/^https:\/\//i.test(x.offer?.image||''))line.insertAdjacentHTML('afterbegin',pvPictures.detail(product));
   }
   if(!priced||!x.offer)return;
   if(x.offer.description)line.insertAdjacentHTML('beforeend',pvDiff.render(x.offer.description,shipLang==='en'));
   if(/^https:\/\//.test(x.offer.image)){
    const img=add(line,'img');img.src=x.offer.image;img.alt=x.name;img.className='offer-customer-img';img.referrerPolicy='no-referrer'
   }
   if(/^https:\/\//.test(x.offer.link)){
    const a=add(line,'a',t('Ürünü incele ↗','View product ↗'));a.href=x.offer.link;a.target='_blank';a.rel='noopener noreferrer'
   }
  });
  add(box,'small',t('Mevcut sipariş','Current order')+' · '+tl(state.base));
  if(priced){
   add(box,'small',t('Ek ürünler','Additions')+' · '+tl(state.amount));
   add(box,'strong',t('Yeni toplam','New total')+' · '+tl(Math.round((state.base+state.amount)*100)/100));
   add(box,'small',t('Onaydan sonra puanların yeniden hesaplanır. Kuponunu ve hediyeni tekrar seç.','Points will be recalculated. Reselect coupons and gifts.'));
   btn(box,t('Ek teklifi kabul et','Accept quote'),()=>run('accept'))
  }else btn(box,t('Teklifi kontrol et','Check for quote'),()=>run());
  btn(box,priced?t('Reddet ve ilk teklifle devam et','Decline and continue'):t('Ek talebi iptal et ve ödemeye dön','Cancel request and return to payment'),()=>run('cancel'),'muted')
 }
 await run()
}
return {show,preview,summary,receipt,extraOrder,leaveExtra,setupExtra,submitExtra,get choosing(){return !!selection}}
})();
