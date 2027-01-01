window.pvResearch=(()=>{
 const clean=s=>pvWear.clean(s).replace(/(\d+)\s+(gb|tb|ml|kg|mah|w|mm|cm)\b/g,'$1$2');
 const words=s=>[...new Set(clean(s).split(' ').filter(Boolean).flatMap(w=>[w,PVValue.key('Marka',w)]))];
 const money=n=>Number(n).toLocaleString('tr-TR',{style:'currency',currency:'TRY'});
 function rank(input,item,query){
  item=pvWear.normalize(item);
  const wanted=words(query),identity=words([item.product_name,item.brand,item.model].filter(Boolean).join(' '));
  const units=/^(\d+)(gb|tb|ml|kg|mah|w|mm|cm)$/;
  const color=pvWear.shade(item.color||''),seen=new Set(),pool=[];
  for(const x of input){
   const amount=Number(x.unit_cost);
   if(!(amount>0&&Number.isFinite(amount))||x.stock_status==='unavailable')continue;
   const title=x.title||x.notes||'',tokens=words(title),match=t=>tokens.includes(t);
   const missing=wanted.filter(t=>!match(t));
   const recorded=!!x.id;
   if(!recorded){
    if((identity.length&&!identity.some(match))||!wanted.length||missing.length>wanted.length*.60)continue;
    if(missing.some(t=>/^\d{2}$/.test(t)&&tokens.some(v=>/^\d{2}$/.test(v)&&!wanted.includes(v))))continue;
    if(missing.some(t=>/^(?=.*\d)[a-z0-9]{3,}$/.test(t)&&!units.test(t)))continue;
    if(missing.some(t=>units.test(t)&&tokens.some(u=>units.test(u)&&u.match(units)[2]===t.match(units)[2]&&!wanted.includes(u))))continue;
    if(['kilif','koruyucu','adaptoru','cantasi','yedek','uyumlu','kapagi','kablosu'].some(w=>match(w)&&!wanted.includes(w)))continue;
    const titleColors=tokens.map((t,i)=>pvWear.shade(tokens.slice(i,i+2).join(' '))||pvWear.shade(t)).filter(Boolean);
    if(color&&titleColors.length&&!titleColors.includes(color))continue;
    if(item.size&&/^(xs|s|m|l|xl|xxl|[3-6]xl)$/i.test(item.size)&&tokens.some(t=>/^(xs|xl|xxl|[3-6]xl)$/.test(t))&&!match(clean(item.size)))continue
   }
   const key=clean(x.supplier_name)+'|'+(x.product_url||clean(title)+'|'+amount);
   if(seen.has(key))continue;seen.add(key);
   const score=(recorded?1:1-missing.length/wanted.length)+(x.stock_status==='available' ? .08 : 0);
   pool.push({...x,amount,score,missing,recorded})
  }
  pool.sort((a,b)=>b.score-a.score||a.amount-b.amount);
  const byCost=(a,b)=>a.amount-b.amount;
  return [...pool.slice(0,5).sort(byCost),...pool.slice(5).sort(byCost)]
 }
 const el=id=>document.getElementById(id);
 const root=el('vfResearch');
 let key='',remote=[],more=false,busy=false,status='',serial=0;
 const state=()=>JSON.stringify([el('sourceRequest').value,el('sourceItem').value,el('sourceResearchQuery').value.trim()]);
 function draw(){
  if(!root)return;
  if(state()!==key){key=state();serial++;remote=[];more=false;busy=false;status=''}
  const item=sourceCurrentItem(),q=el('sourceResearchQuery').value.trim();
  root.hidden=!item?.id;if(root.hidden)return;
  const saved=sourcingRecords.filter(x=>String(x.item_id)===String(item.id)),rows=rank([...saved,...remote],item,q);
  root.innerHTML=`<div class="vf-toolbar"><div><h4>Öne çıkan teklifler</h4><small>${rows.length?Math.min(rows.length,5)+' seçenek · Birim fiyata göre artan':'Kayıtlı teklifler ve Google Alışveriş'}</small></div>
  <button type="button" id="vfFind" ${busy||q.length<2?'disabled':''}>${busy?'İşlem sürüyor…':'Fiyatları araştır'}</button></div>
  <div role="status" class="vf-status"></div><div class="vf-list"></div>`;
  root.querySelector('[role=status]').textContent=status||(!rows.length?'Seçili ürün için kayıtlı, uygun fiyat bulunamadı.':'');
  el('vfFind').onclick=()=>search(q);
  for(const [i,x] of rows.slice(0,more?rows.length:5).entries()){
   const card=document.createElement('article');
   if(i===5){const h=document.createElement('h5');h.textContent='Diğer sonuçlar';root.querySelector('.vf-list').append(h)}
   card.innerHTML=`<div><div class="vf-meta"><strong></strong><span>${x.recorded?'Kayıtlı':'Google Alışveriş'}</span></div><p></p><small></small></div><div class="vf-cost">${money(x.amount)}<small>${x.stock_status==='available'?'Stokta':'Stok teyidi gerekli'}</small></div><div class="vf-actions"><button type="button" ${x.is_selected||busy?'disabled':''}>${x.is_selected?'✓ Seçildi':'Seç'}</button></div>`;
   card.querySelector('strong').textContent=x.supplier_name;card.querySelector('p').textContent=x.title||x.notes||item.product_name;
   card.querySelector('small').textContent=[x.delivery,!x.recorded&&x.missing.length?'Başlıkta doğrulanamadı · '+x.missing.join(', '):''].filter(Boolean).join(' · ');
   const b=card.querySelector('button');b.onclick=()=>choose(x,String(item.id));
   if(/^https:\/\//i.test(x.product_url||'')){const a=document.createElement('a');a.href=x.product_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='İncele ↗';b.before(a)}
   root.querySelector('.vf-list').append(card)
  }
  if(rows.length>5){const b=document.createElement('button');b.type='button';b.className='vf-more';b.textContent=more?'Daha az göster ↑':'Daha fazla göster (+'+(rows.length-5)+') ↓';b.onclick=()=>{more=!more;draw();if(!more)root.scrollIntoView({block:'center'})};root.append(b)}
 }
 async function search(q){
  if(busy)return;
  const s=++serial;busy=true;remote=[];more=false;status='Google Alışveriş sonuçları kontrol ediliyor…';draw();
  try{
   const {data,error}=await db.functions.invoke('pv-research',{body:{query:q}});
   if(s!==serial)return;
   if(error||!data)throw Error();
   remote=Array.isArray(data.rows)?data.rows:[];
   const n=rank(remote,sourceCurrentItem(),q).length;
   status=({key:'Arama anahtarı tanımlı değil. Kayıtlı teklifleri kullanabilirsin.',limit:'Arama kotası doldu. Kayıtlı teklifler kullanılabilir.',role:'Satış yetkisini ve SQL kurulumunu kontrol et.',query:'Yalnızca ürün adı, marka ve özellikleri gir.',provider:'Fiyat kaynağı yanıt vermedi. Daha sonra tekrar dene.'})[data.problem]||(n?n+' çevrimiçi seçenek · '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+' itibarıyla sorgulandı.':'Uygun çevrimiçi sonuç yok. Arama terimini kısaltmayı dene.')
  }catch{if(s===serial)status='Arama servisine ulaşılamadı. Bağlantı ve pv-research kurulumunu kontrol et.'}
  finally{if(s===serial){busy=false;draw()}}
 }
 async function choose(x,id){
  if(busy||state()!==key||!confirm(x.supplier_name+' · '+money(x.amount)+' birim fiyatla tedarikçi olarak seçilsin mi?'))return;
  const s=++serial;busy=true;status='Tedarikçi kaydediliyor…';draw();
  try{
   const args={p_item_id:id};let bid=x.id;
   if(!bid){
    const res=await pvExtraAdmin.source('shipshop_sourcing_save',{...args,p_id:null,p_supplier_name:x.supplier_name,p_unit_cost:x.amount,p_stock_status:x.stock_status,p_product_url:x.product_url,p_notes:[x.title,x.delivery].filter(Boolean).join(' · ').slice(0,500)});
    if(res.error)throw res.error;
    const fresh=await (id.includes(':')?db.rpc('pv_extra_admin',{op:'list',a:{}}):db.rpc('shipshop_sourcing_list'));
    if(fresh.error)throw fresh.error;
    const matches=fresh.data.filter(a=>String(a.item_id)===id&&a.product_url===x.product_url&&a.supplier_name===x.supplier_name&&Number(a.unit_cost)===x.amount);
    if(matches.length!==1)throw Error('Kayıtlı teklifleri kontrol et.');
    bid=matches[0].id;
   }
   if(s!==serial||state()!==key)return;
   const {error}=await pvExtraAdmin.source('shipshop_sourcing_select',{...args,p_supplier_id:bid});if(error)throw error;
   status='Tedarikçi seçildi. Satış teklifini göndermeden önce fiyat ve stok durumunu doğrula.'
  }catch{if(s===serial)status='Seçim doğrulanamadı. Tekrar denemeden önce kayıtlı teklifleri kontrol et.'}
  finally{if(s===serial){busy=false;await loadSourcing();draw()}}
 }
 return {draw,rank}
})();
