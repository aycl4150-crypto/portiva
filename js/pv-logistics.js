window.PVLog=(()=>{
 const names=['PTT','DHL eCommerce','Aras','Yurtiçi','PORTIVA Kurye · Motorsuz','PORTIVA Kurye · Motorlu','Diğer / Manuel'];
 const links=['https://www.ptt.gov.tr/tarifeler','https://www.dhlecommerce.com.tr/yurtici-hizmetler/standart-fiyat-listesi','https://www.araskargo.com.tr/kargo-ucreti-hesaplama','https://www.yurticikargo.com/web_files/yurtici-kargo/Uploads/pdf/Yk-Fiyat-Listesi.pdf'];
 const {fee,money}=PVValue;
 let cfg=null;
 const num=(k,label,v='',step='.01')=>'<label>'+label+'<input type="number" data-k="'+k+'" min="0" max="99999999" step="'+step+'" value="'+(v===''?'':Number(v))+'"></label>';
 const select=(k,label,opts)=>'<label>'+label+'<select data-k="'+k+'">'+opts.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>';
 const get=(p,k)=>p.querySelector('[data-k="'+k+'"]');
 const vals=p=>Object.fromEntries([...p.querySelectorAll('[data-k]')].map(x=>[x.dataset.k,+x.value]));
 const tiles=rows=>'<div class="tiles">'+rows.map(([l,n])=>'<span>'+l+'<b>'+money(n)+'</b></span>').join('')+'</div>';
 const rpc=(op,a={})=>managementRPC('pv9_admin',{op,a});
 const rates=()=>managementRates.length?managementRates:PVValue.rates;
 async function load(){
  cfg=null;
  try{cfg=await rpc('read');PVValue.set(cfg.aliases);document.dispatchEvent(new CustomEvent('pv9store',{detail:cfg.store}));managementRates=cfg.rates;settings()}catch(e){console.warn('PORTIVA ekonomi',e.message)}
 }
 function settings(){
  document.querySelector('#pv9settings')?.remove();
  const p=document.createElement('section');p.id='pv9settings';p.className='pv9';document.getElementById('profitRows').closest('.settings-card').after(p);
  p.innerHTML='<h4>Teslimat ve maliyet yönetimi</h4><small>Tarife sürümü '+Number(cfg.version)+' · Tüm ücretler TL. Kargo için aynı rota ve hizmet sınıfının anlaşmalı tahminlerini gir. Canlı fiyat alınmaz.</small><div class="cells">'+num('card','Kart komisyonu (%)',cfg.card)+num('pack','Paketleme gideri',cfg.pack)+num('buffer','Liman payı (saat)',cfg.buffer)+select('store','PORTIVA Mağazası',['Kapalı','Açık'])+'</div>'+
  names.slice(0,6).map((n,i)=>{
   const r=cfg.routes[i]||{},st=cfg.checks?.[i];
   return '<details><summary>'+n+' · '+(r.hours?'Tanımlı':'Tarife bekliyor')+(st?.changed?' · Kaynak değişti':'')+'</summary>'+
   (i<4?'<a target="_blank" rel="noopener" href="'+links[i]+'">Resmî kaynağı kontrol et ↗</a> · '+(st?(st.ok?'Erişildi':'Kontrol başarısız')+' '+new Date(st.at).toLocaleString('tr-TR'):'Kontrol bekleniyor'):'<small>Gidiş ve dönüşü birlikte hesapla. Motorsuz için tüm aktarmaları ekle.</small>')+
   (cfg.stats?.[i]?'<p>'+Number(cfg.stats[i].count)+' teslimat · Ortalama kayıtlı gider '+(cfg.stats[i].avg==null?'—':money(cfg.stats[i].avg))+'</p>':'')+
   '<div class="cells">'+num('base'+i,i<4?'Sabit bedel':i===4?'Gidiş + dönüş biletleri':'Başlangıç gideri',r.base)+num('unit'+i,i<4?'Birim kg/desi':i===4?'Aktarma toplamı':'Kilometre başına',r.unit)+num('hours'+i,'Teslim süresi (sa.)',r.hours)+num('cap'+i,'Azami kg/desi',r.cap)+select('safe'+i,'Hassas ürün güvencesi',['Teyitsiz','Doğrulandı'])+'</div><label><input style="display:inline;width:auto" type="checkbox" id="ok'+i+'"> Bu tarifeyi kontrol ettim</label></details>'
  }).join('')+'<details><summary>Marka sözlüğü</summary><small>Her satıra bir eşleşme yaz. Örnek: AirPods = Apple</small><textarea rows="4"></textarea></details><button type="button">Kontrol edilenleri yayımla</button><div role="status"></div><details><summary>Son değişiklikler</summary><div class="history"></div></details>';
  p.querySelector('textarea').value=Object.entries(cfg.aliases).map(x=>x.join(' = ')).join('\n');
  get(p,'store').value=+cfg.store;
  cfg.routes.forEach((r,i)=>get(p,'safe'+i).value=+!!r.safe);
  p.querySelector('.history').innerText=cfg.history.map(h=>'v'+h.v+' · '+new Date(h.at).toLocaleString('tr-TR')+' · '+h.by).join('\n');
  if(managementRole!=='superadmin')p.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true);
  p.querySelector('button').onclick=async()=>{
   const msg=p.querySelector('[role=status]'),a=vals(p),aliases=Object.create(null),routes={};
   try{
    for(const el of p.querySelectorAll('input'))if(!el.reportValidity())return;
    for(const line of p.querySelector('textarea').value.split('\n').filter(x=>x.trim())){
     const [k,v]=line.split('=').map(x=>x.trim());if(!k||!v)throw Error('Sözlüğü kontrol et.');aliases[k]=v
    }
    for(let i=0;i<6;i++)if(p.querySelector('#ok'+i).checked){
     if(['base','unit','cap','hours'].some(k=>get(p,k+i).value==='')||!a['cap'+i]||!a['hours'+i])throw Error(names[i]+' için tüm alanları gir.');
     routes[i]={base:a['base'+i],unit:a['unit'+i],hours:a['hours'+i],cap:a['cap'+i],safe:!!a['safe'+i]}
    }
    await rpc('save',{version:cfg.version,card:a.card,pack:a.pack,buffer:a.buffer,store:!!a.store,routes,aliases});await load();document.querySelector('#pv9settings [role=status]').textContent='Kaydedildi. Açık teklifleri yenile.'
   }catch(e){msg.textContent=e.message}
  };
  simulator(p)
 }
 function simulator(p){
  const box=document.createElement('details');p.prepend(box);
  box.innerHTML='<summary>Fiyat ve kazanç simülatörü</summary><div class="cells">'+select('mode','Hesaplama',['Alıştan teklife','Ödemeden azami alışa'])+num('amount','Tutar',10000)+num('delivery','Teslimat bedeli',0)+num('actual','Teslimat gideri',0)+num('coupon','Kupon indirimi',0)+num('points','Coin indirimi',0,'1')+'</div><div class="sim"></div>';
  function calc(){
   const x=vals(box),c=cfg.card/100,f=n=>n+fee(n,rates(),c)+x.delivery-x.coupon-x.points;
   let cost=x.amount;if(x.mode){let l=0,h=1e8;for(let i=0;i<50;i++){let m=(l+h)/2;if(f(m)<=x.amount)l=m;else h=m}cost=Math.floor((l+.000001)*100)/100}
   const pay=f(cost),gross=pay+x.points+x.coupon,profit=n=>n*(1-c)-cost-x.actual-cfg.pack;
   box.querySelector('.sim').innerHTML=cost<1000||pay<0||x.points>Math.floor((pay+x.points)/10)||x.points>0&&x.points<10?'Alt sınırı ve indirimleri kontrol et.':tiles([['Alış',cost],['Hizmet',gross-cost-x.delivery],['Ödeme',pay],['İndirim öncesi',profit(gross)],['İndirim sonrası',profit(pay)],['Coin karşılığı sonrası',profit(pay)-Math.floor(pay/100)]])+'<small>Kazanım +'+Math.floor(pay/100)+' P · Vergi ve diğer giderler hariç</small>'
  }box.oninput=calc;calc()
 }
 function mount(card,r,items){
  const p=document.createElement('section');p.className='pv9';
  card.querySelector('.mainQuote').before(p);
  const text=items.map(i=>i.product_name+' '+i.category).join(' ').toLocaleLowerCase('tr'),fragile=/elektronik|cam\b|konsol|telefon|playstation|laptop|parfüm/.test(text),soft=items.every(i=>i.category==='Giyim'),q=items.reduce((s,i)=>s+Number(i.quantity||1),0),size=soft?[30,24,6,.5]:fragile?[45,35,20,5]:[35,25,15,2];
  const version=cfg?.version;
  let selected=-1,plan=null;
  p.innerHTML='<h4>Teslimat planı</h4><small>Önerilen ölçüler tahminidir. Paketleri birlikte gönderiyorsan birleşik ölçü ve toplam ağırlığı doğrula.</small><div class="cells">'+select('mode','Paketleme',['Tek / birleşik','Eş paketler'])+num('count','Paket sayısı',q,'1')+['En · cm','Boy · cm','Yükseklik · cm','Ağırlık · kg'].map((s,i)=>num('d'+i,s,size[i]*(i>=2?q:1))).join('')+select('risk','Ürün',['Standart','Hassas / değerli'])+num('km','Motorlu · toplam km')+num('labor','Kurye emek gideri',0)+num('pack','Paketleme gideri',cfg?.pack||0)+num('port','Kargo sonrası liman gideri',0)+select('sort','Sırala',['Ucuzdan pahalıya','Pahalıdan ucuza','En hızlı','Önerilen'])+'</div><small class="meta"></small><div class="routes"></div><div class="cells">'+num('actual','Gerçek / tahmini gider')+num('charge','Müşteriye teslimat')+num('hours','Toplam süre · saat')+select('verified','Rota, maliyet ve güvence',['Kontrol bekliyor','Doğruladım'])+'</div><div class="tilesBox"></div><div class="warn" role="status"></div>';
  get(p,'risk').value=+fragile;
  if(r.quote_total){const prior=document.createElement('details');prior.innerHTML='<summary>Kayıtlı teklif · '+money(r.quote_total)+'</summary>'+PVValue.breakdown(r.quote_note,r.quote_total,false)+'<small>Aşağıdaki hesap yeni revizyon içindir. Kaydetmeden önce teslimatı yeniden seç.</small>';p.prepend(prior)}
  const trip=document.createElement('details');
  trip.innerHTML='<summary>Motorsuz kurye · Yol giderini hesapla</summary><small>İstanbul, Kocaeli ve Tekirdağ rotalarında otobüs, metro, Marmaray ve minibüs biletlerini ayrı ayrı topla. Aktarmayı sadece bir kez ekle.</small><div class="cells">'+num('out','Gidiş',0)+num('back','Dönüş',0)+num('transfer','Ek aktarma',0)+'</div><button type="button">Yol giderini uygula</button>';
  p.querySelector('.routes').before(trip);
  trip.querySelector('button').onclick=()=>{const a={...vals(p),...vals(trip)};if(!a.out&&!a.back&&!a.transfer)return;selected=4;const cost=Math.round((a.out+a.back+a.transfer+a.labor)*100)/100;for(const k of ['actual','charge'])get(p,k).value=cost;get(p,'hours').value=cfg?.routes[4]?.hours||'';get(p,'verified').value=0;card.liveDirty=true;recalcQuote(card)};
  const val=k=>get(p,k).value;
  function draw(cost,product){
   let a=vals(p),count=a.mode?a.count:1,weight=Math.ceil(Math.max(a.d3,a.d0*a.d1*a.d2/3000))*count;
   get(p,'count').disabled=!a.mode;
   const remaining=r.pv_departure?(Date.parse(r.pv_departure)-Date.now())/36e5-(cfg?.buffer||0):Infinity;
   p.querySelector('.meta').textContent=weight+' kg/desi · '+(Number.isFinite(remaining)?'Liman payı sonrası '+remaining.toFixed(1)+' saat':'Kalkış saati teyit edilmeli')+' · Tahmini tutarlar';
   Object.assign(a,vals(trip));const choices=names.map((n,i)=>{
    const t=cfg?.routes[i],manual=!t?.hours||i===5&&!a.km,blocked=t?.cap&&weight>t.cap||t?.hours>=remaining,stale=Date.now()-Date.parse(t?.at)>30*864e5||cfg?.checks?.[i]?.changed||cfg?.checks?.[i]?.ok===false;
    const price=i===4&&(a.out+a.back+a.transfer)>0?Math.round((a.out+a.back+a.transfer+a.labor)*100)/100:manual?null:Math.round((t.base+t.unit*(i===4?1:i===5?a.km:weight)+(i<4?a.port:a.labor))*100)/100;
    return {n,i,price,h:t?.hours,blocked,eligible:!blocked&&!manual&&!stale&&(!a.risk||t.safe),note:blocked?'Kapasite veya süre aşıldı':manual?'Manuel tutar':stale?'Tarife teyidi gerekli':a.risk&&!t.safe?'Güvence teyidi gerekli':''}
   });
   const best=choices.filter(v=>v.eligible&&Number.isFinite(remaining)).sort((a,b)=>a.price-b.price||a.h-b.h||Number(cfg.stats?.[b.i]?.count||0)-Number(cfg.stats?.[a.i]?.count||0))[0];
   choices.sort((x,y)=>+(y.i===selected)-+(x.i===selected)||(a.sort===3?+(y===best)-+(x===best):0)||+(x.price==null)-+(y.price==null)||(a.sort===2?x.h-y.h:a.sort===1?y.price-x.price:x.price-y.price));
   const root=p.querySelector('.routes');
   root.innerHTML=choices.map(v=>'<button type="button" class="route" data-i="'+v.i+'" aria-pressed="'+(selected===v.i)+'" '+(v.blocked?'disabled':'')+'><span>'+(selected===v.i?'✓ ':'')+v.n+(v===best?' (Önerilen)':'')+'<br><small>'+(v.h?v.h+' sa. · ':'')+v.note+(cfg?.stats?.[v.i]?' · '+Number(cfg.stats[v.i].count)+' teslimat':'')+'</small></span><b>'+(v.price==null?'Gir →':money(v.price))+'</b></button>').join('');
   root.onclick=e=>{const b=e.target.closest('button');if(!b)return;selected=+b.dataset.i;const v=choices.find(x=>x.i===selected);for(const k of ['actual','charge'])get(p,k).value=v.price??'';get(p,'hours').value=v.h||'';get(p,'verified').value=0;card.liveDirty=true;recalcQuote(card)};
   const commission=(cfg?.card||0)/100,service=fee(cost,rates(),commission),total=Math.round((product+service+a.charge)*100)/100,profit=total*(1-commission)-cost-a.actual-a.pack,coins=Math.floor(total/100);
   const error=!cfg||version!==cfg.version?'Ayarları ve siparişi yeniden yükle.':cost<1000?'Asgari toplam alış 1.000 TL.':!weight||!a.d0||!a.d1||!a.d2||!a.d3?'Paket ölçülerini kontrol et.':selected<0?'Teslimat yöntemini seç.':choices.find(v=>v.i===selected).blocked||a.hours>=remaining?'Teslimat süresi veya kapasite uygun değil.':!val('charge')||!val('actual')||!a.hours||!a.verified?'Gideri, teslimat bedelini, süreyi ve rotayı doğrula.':'';
   p.querySelector('.tilesBox').innerHTML=tiles([['Ürün bedeli',product],['Hizmet',service],['Teslimat',a.charge],['Teklif',total],['Tahmini kazanç',profit],['Coin karşılığı sonrası',profit-coins]])+'<small>+ '+coins+' P · Kupon, vergi ve diğer giderler hariç</small>';
   p.querySelector('.warn').textContent=error||(profit<coins?'Dikkat, Coin karşılığı sonrası zarar riski var.':'');
   plan={...a,selected,weight,version,total,service,revision:r.quote_revision??0,method:names[selected],error,profit};return total
  }
  p.oninput=e=>{
   const k=e.target.dataset.k;if(!k)return;card.liveDirty=true;
   if(k==='mode'){for(let j=2;j<4;j++)get(p,'d'+j).value=size[j]*(+val('mode')?1:q)}
   if(!['sort','verified'].includes(k))get(p,'verified').value=0;
   if(!['sort','verified','actual','charge','hours','pack'].includes(k)){selected=-1;for(const f of ['actual','charge','hours'])get(p,f).value=''}
   recalcQuote(card)
  };
  return {draw,submit(){recalcQuote(card);if(plan.error)throw Error(plan.error);if([...p.querySelectorAll('input')].some(el=>!el.reportValidity()))throw Error('Planı kontrol et.');if(!confirm(money(plan.total)+' tutarlı teklifi gönder?\n'+plan.method+' · Tahmini kazanç '+money(plan.profit)+'\nKupon ve vergi hariç.'))throw Error('Gönderim iptal edildi.');return {...plan}}}
 }
 return {mount,load,settings,extraFee:n=>fee(n,rates(),(cfg?.card||0)/100)}
})();
