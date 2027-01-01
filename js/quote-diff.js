window.pvDiff=(()=>{
 const marker='PVF1:',labels={'Ürün':'Product','Marka':'Brand','Model':'Model','Renk':'Colour','Beden':'Size','Kalıp':'Fit','Kim için':'For','Kumaş':'Fabric','Özellikler':'Specifications','Paket':'Pack','Ölçü':'Dimensions','Malzeme':'Material','Kapasite':'Capacity','Garanti':'Warranty','Gramaj':'Weight','İçerik':'Ingredients','Depolama':'Storage','Hacim':'Volume','Tür':'Type','Not':'Note','Bağlantı':'Connection','Alerjen notu':'Allergen note'};
 const reason=[['Talep ettiğin seçeneği temin edemedik.','We could not source your requested option.'],['Talep ettiğin seçenek şu anda stokta yok.','Your requested option is out of stock.'],['Talep ettiğin seçenek geminin kalkışına yetişmiyor.','Your requested option cannot arrive before departure.'],['Değerlendirmen için farklı bir seçenek hazırladık.','We have an alternative for you to review.']];
 const norm=x=>x.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr');
 const different=rows=>rows.filter(([k,a,b])=>b.trim()&&!PVValue.same(k,a,b));
 function fields(it){
  const item=pvWear.normalize(it),m=new Map([['Ürün',item.product_name]]);
  for(const [key,v] of pvWear.rows(item)){
   if(!v)continue;
   if(key==='Tercihler')for(const bit of String(v).split(' / ')){const at=bit.indexOf(': ');if(at>0)m.set(bit.slice(0,at),bit.slice(at+2))}
   else m.set(key,String(v))
  }
  if(item.package_preference)m.set('Paket',item.package_preference);
  const add={'Giyim':['Beden','Renk','Kalıp','Kumaş'],'Elektronik':['Model','Renk','Depolama','Garanti'],'Teknik Malzemeler':['Model','Ölçü','Malzeme'],'Yiyecek ve İçecek':['Gramaj','İçerik','Paket'],'Kişisel İhtiyaçlar':['Hacim','İçerik','Tür']};
  for(const k of ['Marka',...(add[item.category]||['Model','Renk','Ölçü']),'Özellikler'])if(!m.has(k))m.set(k,'');
  return m
 }
 function parse(raw){
  if(!raw?.startsWith(marker))return;
  try{const x=JSON.parse(raw.slice(marker.length));
   if(Number.isInteger(x.r)&&reason[x.r]&&typeof x.n==='string'&&typeof x.c==='string'&&x.d.length&&x.d.every(v=>Array.isArray(v)&&v.length===3&&v.every(s=>typeof s==='string')))return x
  }catch{}
 }
 const label=(k,en)=>en&&(Object.hasOwn(labels,k))?labels[k]:k;
 const value=(k,s,en)=>k==='Renk'&&en?pvWear.shade(s)?.[1]||s:s;
 function explain(d,r,en){
  const intro=reason[r][+en];if(!d.length)return intro;
  if(d.length===1&&d[0][0]==='Renk'&&d[0][1]){
   const [,a,b]=d[0];return intro+' '+(en?'Instead of '+value('Renk',a,true)+', we can offer '+value('Renk',b,true)+'.':'İstediğin “'+a+'” rengi yerine “'+b+'” rengini sunabiliriz.')
  }
  const list=d.map(([k])=>label(k,en).toLocaleLowerCase(en?'en':'tr')).join(', ');
  return intro+' '+(en?'Please review these details before accepting the quote':'Teklifi onaylamadan önce şu özellikleri inceleyebilirsin')+': '+list+'.'
 }
 function render(raw,en=false){
  const x=parse(raw),esc=escapeHTML;
  if(!x)return raw?`<div class="track-item-meta" data-no-translate><b>${en?'Offer details':'Teklif edilen ürün'}</b> · ${esc(raw)}</div>`:'';
  const val=(k,s)=>{const hex=k==='Renk'&&pvWear.shade(s)?.[2];return (hex&&/^#[0-9a-f]{6}$/i.test(hex)?`<i style="background:${hex}"></i>`:'')+esc(value(k,s,en)|| (en?'Not specified':'Belirtilmedi'))};
  return `<section class="vf-diff" data-no-translate><strong>${en?'Alternative offer':'Alternatif ürün teklifi'}</strong>
  <p>${esc(x.c||explain(x.d,x.r,en))}</p>
  <div class="vf-head"><span>${en?'Requested':'Talebin'}</span><span>${en?'Offered':'Teklifimiz'}</span></div>
  ${x.d.map(([k,a,b])=>`<div class="vf-pair"><small>${esc(label(k,en))}</small><div>${val(k,a)}</div><b>${val(k,b)}</b></div>`).join('')}
  ${x.n?`<p class="vf-note">${esc(x.n)}</p>`:''}</section>`
 }
 function mount(row,item){
  const note=row.querySelector('.offer-description'),old=parse(note.value),map=fields(item);
  if(old)note.value=old.n;
  const box=document.createElement('div');box.className='vf-editor';
  note.parentElement.before(box);
  box.innerHTML=`<button type="button" class="vf-toggle" aria-expanded="false"><span>Alternatif ürün sun</span><span>＋</span></button>
  <div class="vf-fields" hidden><p>Değişen özellikleri gir. Müşterinin ilk talebi korunur.</p><div class="vf-edits"></div><button type="button" class="vf-add">＋ Fark ekle</button>
  <label>Alternatif sunma nedeni<select>${reason.map(([s])=>`<option>${s}</option>`).join('')}</select></label>
  <label>Müşteriye açıklama<textarea rows="4" maxlength="650"></textarea></label><button type="button" class="vf-auto">Metni yeniden oluştur</button><small class="vf-reminder" hidden>Özellikler değişti. Yazdığın açıklamayı kontrol et veya metni yeniden oluştur.</small><div class="vf-preview"></div></div>`;
  const q=s=>box.querySelector(s),pane=q('.vf-fields'),toggle=q('.vf-toggle'),edits=q('.vf-edits'),reasonField=q('select'),desc=q('textarea');
  let manual=!!old?.c;
  reasonField.selectedIndex=old?.r||0;desc.value=old?.c||'';
  const rows=()=>[...edits.children].map(el=>[...el.querySelectorAll('input')].map(x=>x.value.trim()));
  function build(){
   const d=different(rows()),r=reasonField.selectedIndex;
   if(!manual)desc.value=explain(d,r,false);
   return {d,r,c:manual?desc.value.trim():'',n:note.value.trim()}
  }
  function preview(){
   const x=build();q('.vf-preview').innerHTML=x.d.length?render(marker+JSON.stringify(x)):'';
  }
  function add([key='',from='',to='']=['','','']){
   const line=document.createElement('div');line.className='vf-edit';edits.append(line);
   const list=document.createElement('datalist');list.id='vf-'+crypto.randomUUID();
   for(const k of map.keys())list.append(new Option(k,k));
   line.innerHTML='<label>Özellik<input maxlength="55" placeholder="Renk"></label><label>Talep<input placeholder="Belirtilmedi"></label><label>Teklif<input maxlength="240" placeholder="Yeni değer"></label><button type="button" aria-label="Farkı kaldır">×</button>';
   line.append(list);
   const [k,a,b]=line.querySelectorAll('input');k.setAttribute('list',list.id);k.value=key;a.value=from;b.value=to;
   function lock(){a.readOnly=!!map.get(k.value.trim())}
   lock();k.oninput=()=>{a.value=map.get(k.value.trim())||'';lock()};
   line.querySelector('button').onclick=()=>{line.remove();changed();preview();dirty()};
   return k
  }
  function dirty(){const card=row.closest('.request');if(card)card.liveDirty=true}
  function open(on){
   pane.hidden=!on;toggle.setAttribute('aria-expanded',String(on));toggle.lastElementChild.textContent=on?'−':'＋';toggle.firstElementChild.textContent=on?'Alternatif ürünü kaldır':'Alternatif ürün sun';
   if(on&&!edits.children.length){const k=['Renk','Model','Marka','Beden'].find(k=>map.get(k))||'Ürün';add([k,map.get(k)||'',''])}
   if(on)preview()
  }
  old?.d.forEach(add);open(!!old);
  toggle.onclick=()=>{
   if(!pane.hidden&&different(rows()).length&&!confirm('Alternatif ürün bu tekliften çıkarılsın mı? İlk talep korunacak.'))return;
   open(pane.hidden);dirty()
  };
  q('.vf-add').onclick=()=>add().focus();desc.oninput=()=>manual=true;
  function changed(){q('.vf-reminder').hidden=!manual}
  box.oninput=e=>{if(e.target===desc)q('.vf-reminder').hidden=true;else changed();preview();dirty()};note.addEventListener('input',preview);
  q('.vf-auto').onclick=()=>{manual=false;changed();preview();dirty()};
  row.vfRead=()=>{
   if(pane.hidden)return note.value.trim();
   const x=build(),raw=marker+JSON.stringify(x);
   if(!x.d.length||x.d.length!==rows().length||x.d.some(([k])=>!k))throw Error('Her satıra özellik ve farklı bir teklif değeri gir veya boş satırı kaldır.');
   if(new Set(x.d.map(([k])=>norm(k))).size!==x.d.length)throw Error('Aynı özelliği tek satırda belirt.');
   if(raw.length>1500)throw Error('Teklif açıklamasını '+(raw.length-1500)+' karakter kısalt.');
   return raw
  }
 }
 return {mount,parse,render,explain,different,fields}
})();
