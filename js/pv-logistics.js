window.PVLog=(()=>{
 const names=['PTT','DHL eCommerce',null,null,'PORTIVA Kurye · Motorsuz','PORTIVA Kurye · Motorlu','Diğer / Manuel','Bir Günde Kargo','Martı Kurye'];
 const active=[0,1,4,5,7,8],speeds=['Standart','Aynı gün','Ekspres'];
 const links=['https://www.ptt.gov.tr/tarifeler','https://www.dhlecommerce.com.tr/yurtici-hizmetler/standart-fiyat-listesi'];
 const dhl=[[157.99, 196.99, 210.99, 223.99, 242.99, 59.99, 59.99, 0.0], [157.99, 203.99, 216.99, 242.99, 269.99, 72.99, 72.99, 33.99], [157.99, 203.99, 216.99, 242.99, 269.99, 72.99, 72.99, 33.99], [173.99, 210.99, 236.99, 262.99, 314.99, 89.99, 89.99, 33.99], [189.99, 236.99, 263.99, 295.99, 352.99, 90.99, 90.99, 33.99], [212.99, 271.99, 307.99, 337.99, 414.99, 92.99, 92.99, 33.99], [229.99, 289.99, 334.99, 369.99, 451.99, 93.99, 93.99, 33.99], [245.99, 314.99, 363.99, 407.99, 495.99, 111.99, 111.99, 33.99], [262.99, 331.99, 383.99, 431.99, 531.99, 111.99, 111.99, 33.99], [278.99, 348.99, 409.99, 456.99, 557.99, 111.99, 111.99, 33.99], [295.99, 365.99, 431.99, 482.99, 592.99, 111.99, 111.99, 33.99], [310.99, 383.99, 451.99, 507.99, 627.99, 111.99, 111.99, 33.99], [358.99, 417.99, 494.99, 553.99, 672.99, 131.99, 131.99, 33.99], [375.99, 434.99, 519.99, 579.99, 698.99, 131.99, 131.99, 33.99], [392.99, 451.99, 545.99, 604.99, 724.99, 131.99, 131.99, 33.99], [409.99, 468.99, 570.99, 630.99, 752.99, 131.99, 131.99, 33.99], [426.99, 485.99, 596.99, 655.99, 787.99, 131.99, 131.99, 33.99], [486.99, 550.99, 669.99, 743.99, 853.99, 134.99, 134.99, 33.99], [514.99, 578.99, 697.99, 789.99, 917.99, 134.99, 134.99, 33.99], [541.99, 605.99, 724.99, 834.99, 972.99, 134.99, 134.99, 33.99], [569.99, 633.99, 752.99, 880.99, 1018.99, 134.99, 134.99, 33.99], [596.99, 660.99, 779.99, 926.99, 1064.99, 134.99, 134.99, 33.99], [624.99, 697.99, 825.99, 963.99, 1110.99, 152.99, 152.99, 33.99], [651.99, 724.99, 862.99, 1000.99, 1155.99, 152.99, 152.99, 33.99], [679.99, 752.99, 899.99, 1036.99, 1201.99, 152.99, 152.99, 33.99], [706.99, 779.99, 935.99, 1082.99, 1247.99, 152.99, 152.99, 33.99], [734.99, 807.99, 972.99, 1128.99, 1293.99, 152.99, 152.99, 33.99], [761.99, 834.99, 1018.99, 1174.99, 1348.99, 190.99, 190.99, 33.99], [789.99, 862.99, 1064.99, 1220.99, 1403.99, 190.99, 190.99, 33.99], [816.99, 889.99, 1110.99, 1275.99, 1458.99, 190.99, 190.99, 33.99], [844.99, 917.99, 1155.99, 1330.99, 1513.99, 190.99, 190.99, 33.99], [871.99, 944.99, 1201.99, 1385.99, 1568.99, 190.99, 190.99, 33.99], [1036.99, 1440.99, 1825.99, 2210.99, 2595.99, 229.99, 229.99, 41.99], [1073.99, 1504.99, 1898.99, 2292.99, 2705.99, 241.99, 241.99, 41.99], [1110.99, 1568.99, 1972.99, 2375.99, 2815.99, 253.99, 253.99, 41.99], [1146.99, 1632.99, 2045.99, 2458.99, 2925.99, 265.99, 265.99, 41.99], [1183.99, 1696.99, 2118.99, 2540.99, 3035.99, 276.99, 276.99, 41.99], [1220.99, 1761.99, 2192.99, 2623.99, 3145.99, 288.99, 288.99, 41.99], [1256.99, 1825.99, 2265.99, 2705.99, 3255.99, 300.99, 300.99, 41.99], [1293.99, 1889.99, 2338.99, 2788.99, 3365.99, 312.99, 312.99, 41.99], [1330.99, 1953.99, 2412.99, 2870.99, 3475.99, 324.99, 324.99, 41.99], [1385.99, 2017.99, 2485.99, 2953.99, 3585.99, 335.99, 335.99, 41.99], [1440.99, 2091.99, 2568.99, 3044.99, 3695.99, 347.99, 347.99, 41.99], [1495.99, 2164.99, 2650.99, 3136.99, 3806.99, 359.99, 359.99, 41.99], [1550.99, 2237.99, 2733.99, 3228.99, 3916.99, 371.99, 371.99, 41.99], [1605.99, 2311.99, 2815.99, 3320.99, 4026.99, 383.99, 383.99, 41.99], [1660.99, 2384.99, 2898.99, 3411.99, 4136.99, 394.99, 394.99, 41.99], [1724.99, 2458.99, 2980.99, 3503.99, 4246.99, 406.99, 406.99, 41.99], [1788.99, 2531.99, 3063.99, 3595.99, 4356.99, 418.99, 418.99, 41.99], [1852.99, 2604.99, 3145.99, 3686.99, 4466.99, 430.99, 430.99, 41.99], [1917.99, 2678.99, 3228.99, 3778.99, 4576.99, 441.99, 441.99, 41.99], [1981.99, 2751.99, 3310.99, 3870.99, 4686.99, 453.99, 453.99, 45.99], [2036.99, 2824.99, 3402.99, 3980.99, 4814.99, 465.99, 465.99, 46.99], [2091.99, 2898.99, 3494.99, 4090.99, 4943.99, 477.99, 477.99, 50.99], [2146.99, 2971.99, 3585.99, 4200.99, 5071.99, 489.99, 489.99, 54.99], [2201.99, 3044.99, 3677.99, 4310.99, 5199.99, 500.99, 500.99, 56.99], [2256.99, 3118.99, 3769.99, 4420.99, 5328.99, 512.99, 512.99, 60.99], [2311.99, 3191.99, 3861.99, 4530.99, 5456.99, 524.99, 524.99, 64.99], [2366.99, 3265.99, 3952.99, 4640.99, 5585.99, 536.99, 536.99, 68.99], [2421.99, 3338.99, 4053.99, 4750.99, 5713.99, 548.99, 548.99, 72.99], [2476.99, 3411.99, 4154.99, 4860.99, 5841.99, 559.99, 559.99, 75.99], [2531.99, 3485.99, 4255.99, 4970.99, 5970.99, 571.99, 571.99, 79.99], [2586.99, 3558.99, 4356.99, 5080.99, 6098.99, 583.99, 583.99, 83.99], [2641.99, 3631.99, 4457.99, 5190.99, 6226.99, 595.99, 595.99, 84.99], [2696.99, 3705.99, 4557.99, 5300.99, 6355.99, 607.99, 607.99, 88.99], [2751.99, 3778.99, 4658.99, 5410.99, 6483.99, 618.99, 618.99, 92.99], [2806.99, 3851.99, 4759.99, 5520.99, 6612.99, 630.99, 630.99, 96.99], [2861.99, 3925.99, 4860.99, 5630.99, 6740.99, 642.99, 642.99, 100.99], [2916.99, 3998.99, 4961.99, 5740.99, 6868.99, 654.99, 654.99, 102.99], [2971.99, 4071.99, 5062.99, 5850.99, 6997.99, 665.99, 665.99, 106.99], [3026.99, 4145.99, 5163.99, 5960.99, 7125.99, 677.99, 677.99, 110.99], [3090.99, 4227.99, 5264.99, 6071.99, 7253.99, 689.99, 689.99, 114.99], [3154.99, 4310.99, 5364.99, 6181.99, 7382.99, 701.99, 701.99, 118.99], [3219.99, 4392.99, 5465.99, 6291.99, 7510.99, 713.99, 713.99, 121.99], [3283.99, 4475.99, 5566.99, 6401.99, 7639.99, 724.99, 724.99, 123.99], [3347.99, 4557.99, 5667.99, 6511.99, 7767.99, 736.99, 736.99, 127.99], [3411.99, 4640.99, 5768.99, 6621.99, 7895.99, 748.99, 748.99, 130.99], [3475.99, 4723.99, 5869.99, 6731.99, 8024.99, 760.99, 760.99, 134.99], [3540.99, 4805.99, 5970.99, 6841.99, 8152.99, 772.99, 772.99, 138.99], [3604.99, 4888.99, 6071.99, 6951.99, 8280.99, 783.99, 783.99, 141.99], [3668.99, 4970.99, 6171.99, 7061.99, 8409.99, 795.99, 795.99, 145.99], [3732.99, 5053.99, 6272.99, 7171.99, 8537.99, 807.99, 807.99, 148.99], [3796.99, 5135.99, 6373.99, 7281.99, 8666.99, 819.99, 819.99, 152.99], [3861.99, 5218.99, 6474.99, 7391.99, 8794.99, 831.99, 831.99, 156.99], [3925.99, 5300.99, 6575.99, 7501.99, 8922.99, 842.99, 842.99, 160.99], [3989.99, 5383.99, 6676.99, 7611.99, 9051.99, 854.99, 854.99, 161.99], [4053.99, 5465.99, 6777.99, 7721.99, 9179.99, 866.99, 866.99, 165.99], [4117.99, 5548.99, 6877.99, 7831.99, 9308.99, 878.99, 878.99, 169.99], [4182.99, 5630.99, 6978.99, 7941.99, 9436.99, 889.99, 889.99, 173.99], [4246.99, 5713.99, 7079.99, 8051.99, 9564.99, 901.99, 901.99, 176.99], [4310.99, 5795.99, 7180.99, 8161.99, 9693.99, 913.99, 913.99, 179.99], [4374.99, 5878.99, 7281.99, 8271.99, 9821.99, 925.99, 925.99, 183.99], [4438.99, 5960.99, 7382.99, 8381.99, 9949.99, 937.99, 937.99, 187.99], [4502.99, 6043.99, 7483.99, 8491.99, 10078.99, 948.99, 948.99, 191.99], [4567.99, 6126.99, 7584.99, 8601.99, 10206.99, 960.99, 960.99, 194.99], [4631.99, 6208.99, 7684.99, 8711.99, 10335.99, 972.99, 972.99, 198.99], [4695.99, 6291.99, 7785.99, 8822.99, 10463.99, 984.99, 984.99, 200.99], [4759.99, 6373.99, 7886.99, 8932.99, 10591.99, 996.99, 996.99, 203.99], [4823.99, 6456.99, 7987.99, 9042.99, 10720.99, 1007.99, 1007.99, 207.99], [4888.99, 6538.99, 8088.99, 9152.99, 10848.99, 1019.99, 1019.99, 211.99], [4952.99, 6621.99, 8189.99, 9262.99, 10976.99, 1031.99, 1031.99, 215.99], [5016.99, 6703.99, 8290.99, 9372.99, 11105.99, 1043.99, 1043.99, 215.99], [27.99, 38.99, 46.99, 60.99, 72.99, 8.99, 8.99, 4.99]];
 const rides=['Metro','Metrobüs','Marmaray','Otobüs','Minibüs','Vapur'];
 const cents=x=>Math.round((x+1e-9)*100)/100;
 function estimate(i,a,t,count,w){
  if(i===0){
   const base=a.zone<2?tierPrice(t,w,a.zone):null;
   return base==null||w>100||a.pttIns&&!a.pttValue?null:cents(count*(base*(a.pttBranch ? .95 : 1)+(a.pttIns?50:0)+(a.pttControl?75:0))+(a.pttIns?a.pttValue*.003:0)+a.port)
  }
  if(i===1){
   if(!t?.pdf26||!a.dzone)return null;
   const row=dhl[a.file?0:w<=.5?1:Math.min(100,Math.ceil(w))+1],extra=a.file?0:Math.max(0,Math.ceil(w)-100);
   const val=j=>row[j]+extra*dhl[102][j];
   return cents(count*(val(a.dzone-1)+a.aa*val(5)+a.at*val(6)+a.ins*val(7))+a.port)
  }
  if(i===4){
   const fare=rides.reduce((v,_,j)=>v+a['fare'+j]*a['rides'+j],0)+a.other;
   return fare?cents(fare+a.labor):null
  }
  if(i===5&&a.km&&t?.fuel&&t?.litres)return cents(2*a.km*(t.fuel*t.litres/100+t.wear)+a.toll+a.labor);
  if(i===7&&a.bir)return cents(a.bir+a.port);
  if(i===8&&a.km)return cents(a.marti||a.km*(t?.per10||525)/10);
  return null
 }
 const {fee,money}=PVValue;
 let cfg=null;
 const pttRows=[[0.5, 160, 225], [1, 165, 230], [2, 180, 260], [3, 185, 280], [4, 210, 330], [5, 230, 360], [6, 245, 390], [7, 260, 415], [8, 275, 440], [9, 300, 460], [10, 320, 500], [11, 360, 530], [12, 375, 550], [13, 400, 580], [14, 410, 600], [15, 420, 630], [16, 450, 670], [17, 475, 700], [18, 500, 725], [19, 530, 780], [20, 560, 825], [21, 585, 850], [22, 600, 865], [23, 615, 900], [24, 625, 920], [25, 640, 950], [26, 650, 1000], [27, 670, 1050], [28, 700, 1075], [29, 725, 1100], [30, 750, 1120]];
 const tierText=r=>(r||[]).map(x=>x.join(';')).join('\n');
 function tierPrice(t,w,zone){const rows=t?.tiers;if(!rows?.length||!Number.isFinite(w)||w<=0)return null;const row=rows.find(x=>w<=x[0]);if(row)return row[zone+1];const last=rows.at(-1),inc=t.increment?.[zone];return Number.isFinite(inc)&&inc>0?last[zone+1]+Math.ceil(w-last[0])*inc:null}
 function parseTiers(raw){const rows=raw.trim().split(/\n/).filter(x=>x.trim()).map(x=>x.split(';').map(y=>y.trim()===''?NaN:Number(y.replace(',','.'))));if(!rows.length||rows.length>200||rows.some((r,i)=>r.length!==3||r.some(x=>!Number.isFinite(x)||x<0)||r[0]<=0||i&&r[0]<=rows[i-1][0]))throw Error('Tarife satırları: artan kg/desi;il içi;il dışı');return rows}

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
  p.innerHTML='<h4>Teslimat ve maliyet yönetimi</h4><small>Tarife sürümü '+Number(cfg.version)+' · Tüm ücretler TL. Yalnızca işaretlenen tarifeler yayımlanır. Canlı fiyat alınmaz.</small><div class="cells">'+num('card','Kart komisyonu (%)',cfg.card)+num('pack','Paketleme gideri',cfg.pack)+num('buffer','Liman payı (saat)',cfg.buffer)+select('store','PORTIVA Mağazası',['Kapalı','Açık'])+'</div>'+
  '<button type="button" class="general">Genel ayarları kaydet</button><div role="status" aria-live="polite"></div>'+
  active.map(i=>{
   const r=cfg.routes[i]||{},st=cfg.checks?.[i];
   const hint={0:'PTT · İl içi ve il dışı fiyatlar. 48 saat başlangıç tahminidir.',1:'DHL · 02.01.2026 PDF, KDV ve posta ek hizmet bedeli dahil. Bölgeyi teklif sırasında seç.',4:'Bilet ve aktarma giderlerini sipariş üzerinde gir.',5:'Gidiş ve dönüş otomatik hesaplanır.',7:'Gönderi ücretini sipariş üzerinde teyit et.',8:'İstanbul · En fazla 20 kg. Tahmini ücret tek yön içindir.'};
   return '<details><summary>'+names[i]+' · '+(r.hours&&(i!==1||r.pdf26)?'Tanımlı':'Teyit bekliyor')+(st?.changed?' · Kaynak değişti':'')+'</summary><p>'+hint[i]+'</p>'+
    (i<2||i===7?'<a target="_blank" rel="noopener" href="'+(links[i]||'https://www.birgundekargo.com/')+'">Kaynağa git ↗</a> '+(st?(st.ok?'Erişildi':'Erişilemedi')+' '+new Date(st.at).toLocaleString('tr-TR'):''):'')+
    '<div class="cells">'+num('hours'+i,'Toplam süre · sa.',r.hours||(i===0?48:''))+num('cap'+i,i===8?'Azami kg':'Azami kg/desi',r.cap||({4:10,5:20,8:20}[i]||''))+select('safe'+i,'Hassas ürün',['Teyitsiz','Güvence doğrulandı'])+
    (i===0?num('incIn0','Ek birim · il içi',r.increment?.[0]??20)+num('incOut0','Ek birim · il dışı',r.increment?.[1]??30):i===5?num('litres','L / 100 km',r.litres)+num('fuel','TL / litre',r.fuel)+num('wear','Bakım · TL / km',r.wear??0):i===8?num('per10','10 km tahmini',r.per10||525):'')+'</div>'+
    (i===0?'<label>Kg/desi • il içi • il dışı (noktalı virgülle ayır)<textarea id="tiers0" rows="6"></textarea></label>':'')+
    '<label><input style="display:inline;width:auto" type="checkbox" id="ok'+i+'"> Kontrol ettim, yayımla</label></details>'
  }).join('')+'<details><summary>Marka sözlüğü</summary><textarea rows="4"></textarea></details><button type="button" class="publish">Seçili tarifeleri ve sözlüğü kaydet</button><div role="status"></div><details><summary>Son değişiklikler</summary><div class="history"></div></details>';
  p.querySelector('#tiers0').value=tierText(cfg.routes[0]?.tiers||pttRows);
  p.querySelector('textarea:not([id])').value=Object.entries(cfg.aliases).map(x=>x.join(' = ')).join('\n');
  get(p,'store').value=+cfg.store;
  active.forEach(i=>get(p,'safe'+i).value=+!!cfg.routes[i]?.safe);
  p.querySelector('.history').innerText=cfg.history.map(h=>'v'+h.v+' · '+new Date(h.at).toLocaleString('tr-TR')+' · '+h.by).join('\n');
  if(managementRole!=='superadmin')p.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true);
  for(const b of p.querySelectorAll('button'))b.onclick=async()=>{
   const msg=b.nextElementSibling,a=vals(p),general=b.className==='general',aliases=Object.create(null),routes={};
   b.disabled=true;
   try{
    for(const k of ['card','pack','buffer'])if(!get(p,k).value||!get(p,k).reportValidity())throw Error('Genel ayarları kontrol et.');
    if(!general){
     if(!active.some(i=>p.querySelector('#ok'+i).checked)&&p.querySelector('textarea:not([id])').value===Object.entries(cfg.aliases).map(x=>x.join(' = ')).join('\n'))throw Error('Yayımlamak istediğin tarifenin altındaki kontrol kutusunu işaretle.');
     for(const line of p.querySelector('textarea:not([id])').value.split('\n').filter(x=>x.trim())){
      const [k,v]=line.split('=').map(x=>x.trim());if(!k||!v)throw Error('Sözlüğü kontrol et.');aliases[k]=v
     }
     for(const i of active)if(p.querySelector('#ok'+i).checked){
      const h=a['hours'+i],cap=a['cap'+i];
      if(!h||!cap||i===8&&(!a.per10||cap>20)||i===5&&(!a.fuel||!a.litres)||[...p.querySelector('#ok'+i).closest('details').querySelectorAll('input[type=number]')].some(x=>!x.value||!x.reportValidity()))throw Error(names[i]+' alanlarını kontrol et.');
      routes[i]={base:0,unit:0,hours:h,cap,safe:!!a['safe'+i]};
      if(i===0)Object.assign(routes[i],{tiers:parseTiers(p.querySelector('#tiers0').value),increment:[a.incIn0,a.incOut0]});
      if(i===1)routes[i].pdf26=true;
      if(i===5)Object.assign(routes[i],{fuel:a.fuel,litres:a.litres,wear:a.wear});
      if(i===8)routes[i].per10=a.per10
     }
    }
    const next=await rpc('save',{version:cfg.version,card:a.card,pack:a.pack,buffer:a.buffer,store:!!a.store,routes,aliases:general?cfg.aliases:aliases});
    cfg=next;PVValue.set(cfg.aliases);document.dispatchEvent(new CustomEvent('pv9store',{detail:cfg.store}));
    if(general){msg.textContent='Genel ayarlar kaydedildi. Tarife taslakların korundu.';p.querySelector('h4+small').textContent='Tarife sürümü '+cfg.version+' · Açık teklifleri yenile.'}
    else{settings();document.querySelector('#pv9settings [role=status]').textContent=Object.keys(routes).length+' tarife ve ayarlar kaydedildi. Açık teklifleri yenile.'}
   }catch(e){msg.textContent=e.message}finally{b.disabled=false}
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
  p.innerHTML='<h4>Teslimat planı</h4><small>Önerilen ölçüler tahminidir. Paketleri birlikte gönderiyorsan birleşik ölçü ve toplam ağırlığı doğrula.</small><div class="cells">'+select('mode','Paketleme',['Tek / birleşik','Eş paketler'])+num('count','Paket sayısı',q,'1')+['En · cm','Boy · cm','Yükseklik · cm','Ağırlık · kg'].map((s,i)=>num('d'+i,s,size[i]*(i>=2?q:1))).join('')+select('risk','Ürün',['Standart','Hassas / değerli'])+num('pack','Paketleme gideri',cfg?.pack||0)+num('port','Kargo sonrası liman gideri',0)+select('city','Kurye rotası',['Teyit bekliyor','İstanbul içi','Kocaeli / Tekirdağ','Diğer'])+num('km','Tek yön · km')+num('labor','PORTIVA emek gideri',0)+select('sort','Sırala',['Ucuzdan pahalıya','Pahalıdan ucuza','En hızlı','Önerilen'])+'</div><small class="meta"></small><div class="routes"></div><div class="cells">'+num('actual','Gerçek / tahmini gider')+num('charge','Müşteriye teslimat')+num('hours','Toplam süre · saat')+select('verified','Süre, fiyat, rota ve güvence',['Kontrol bekliyor','Doğruladım'])+'</div><div class="tilesBox"></div><div class="warn" role="status"></div>';
  get(p,'risk').value=+fragile;
  if(r.quote_total){const prior=document.createElement('details');prior.innerHTML='<summary>Kayıtlı teklif · '+money(r.quote_total)+'</summary>'+PVValue.breakdown(r.quote_note,r.quote_total,false)+'<small>Aşağıdaki hesap yeni revizyon içindir. Kaydetmeden önce teslimatı yeniden seç.</small>';p.prepend(prior)}
  const pref=['Standart','Aynı gün','Ekspres'].indexOf(/Teslimat tercihi: (Standart|Aynı gün|Ekspres)$/.exec(r.delivery_note||'')?.[1]);
  const trip=document.createElement('div');
  const yes=(k,n)=>select(k,n,['Yok','Var']);
  trip.innerHTML='<details><summary>PTT · Rota ve ek hizmetler</summary><div class="cells">'+select('zone','Kargo rotası',['İl içi','İl dışı','Teyit bekliyor'])+select('pttBranch','Teslim',['Adrese','İşyeri / Kargomat'])+yes('pttIns','Değer beyanı')+num('pttValue','Toplam beyan',0)+yes('pttControl','Kontrollü teslim')+'</div></details>'+
   '<details><summary>DHL · Bölge ve ek hizmetler</summary><div class="cells">'+select('dzone','Tarife bölgesi',['Seç','Şehir içi','Yakın','Kısa','Orta','Uzak'])+select('file','Gönderi',['Paket','Dosya'])+yes('aa','AA')+yes('at','AT')+yes('ins','Sigorta')+'</div></details>'+
   '<details><summary>PORTIVA · Yol giderleri</summary><p>Motorsuz için dönüş dahil tüm binişleri gir. Motorlu için tek yön mesafesi ikiyle çarpılır.</p><div class="cells">'+rides.map((n,j)=>num('rides'+j,n+' · biniş',0,'1')+num('fare'+j,'TL / biniş',0)).join('')+num('other','Diğer biletler',0)+num('toll','Motorlu · toplam geçiş',0)+'</div></details>'+
   '<details><summary>Bir Günde ve Martı · Fiyat teyidi</summary><p>Martı için 10 km örneği 509–535 TL. Mesafe hesabı tahminidir. Uygulamadaki tutarı gir.</p><div class="cells">'+num('bir','Bir Günde · kargo')+num('marti','Martı · tek yön')+'</div></details>'+
   '<h4>Tercih · '+(speeds[pref]||'Belirtilmedi')+'</h4><div class="cells">'+select('speed','Sunulan teslimat',speeds)+'</div><label class="explain">Alternatif gerekçesi<textarea maxlength="230" rows="2" placeholder="Örn. Ekspres kurye limana giremiyor. Aynı gün teslimat için izinli kurye ayarlayabiliyoruz."></textarea></label>';
  p.querySelector('.routes').before(trip);
  get(p,'zone').value=2;trip.querySelector('h4').style.marginTop='18px';get(p,'speed').value=Math.max(0,pref);
  const why=trip.querySelector('textarea');
  why.oninput=()=>{get(p,'verified').value=0;card.liveDirty=true;recalcQuote(card)};
  const val=k=>get(p,k).value;
  p.querySelector('.routes').insertAdjacentHTML('afterend','<p style="font-size:12px;color:#506579">Uygun yöntem yoksa teklif göndermeden müşteriyle iletişime geç. Liman değişikliği için müşteri talebini onayladıktan sonra planı yenile.</p>');
  function draw(cost,product){
   let a=vals(p),count=a.mode?a.count:1,weight=Math.ceil(Math.max(a.d3,a.d0*a.d1*a.d2/3000))*count;
   get(p,'count').disabled=!a.mode;
   const remaining=r.pv_departure?(Date.parse(r.pv_departure)-Date.now())/36e5-(cfg?.buffer||0):Infinity;
   p.querySelector('.meta').textContent=cents(a.d3*count)+' kg gerçek ağırlık · '+weight+' kg/desi · '+(Number.isFinite(remaining)?'Liman payı sonrası '+remaining.toFixed(1)+' saat':'Kalkış saati teyit edilmeli')+' · Tahmini tutarlar';
   const todayTR=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
   const sameDay=h=>(!r.eta_date||String(r.eta_date).slice(0,10)<=todayTR)&&new Date(Date.now()+h*36e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})===todayTR;
   const alt=pref>=0&&pref!==a.speed;
   why.parentElement.hidden=!alt;
   const w=Math.max(a.d3,a.d0*a.d1*a.d2/3000);
   const choices=[...active,6].map(i=>{
    const n=names[i],t=cfg?.routes[i],h=t?.hours,price=estimate(i,a,t,count,w);
    const late=h>=remaining||a.speed===1&&!sameDay(h),heavy=i===8?a.d3*count>Math.min(t?.cap||20,20):t?.cap&&(i===4||i===5?weight:w)>t.cap;
    const blocked=heavy||i===8&&a.city!==1||[4,5].includes(i)&&![1,2].includes(a.city);
    const stale=i<2&&(Date.now()-Date.parse(t?.at)>30*864e5||cfg?.checks?.[i]?.changed||cfg?.checks?.[i]?.ok===false);
    const note=heavy?'Kapasite aşıldı':blocked?'Rota uygun değil veya eksik':late?'Süreyi teyit et':i===8&&!a.marti?'Tahmin · uygulamadan teyit et':price==null||!h?'Tutar veya süre gir':stale?'Tarifeyi doğrula':a.risk&&!t?.safe?'Güvenceyi doğrula':'';
    return {n,i,h,price,blocked,note,eligible:!note&&price>0}
   });
   const best=choices.filter(v=>v.eligible&&Number.isFinite(remaining)).sort((x,y)=>(a.speed===2?x.h-y.h:0)||x.price-y.price||x.h-y.h||Number(cfg.stats?.[y.i]?.count||0)-Number(cfg.stats?.[x.i]?.count||0))[0];
   choices.sort((x,y)=>+(y.i===selected)-+(x.i===selected)||(a.sort===3?+(y===best)-+(x===best):0)||+(x.price==null)-+(y.price==null)||(a.sort===2?(x.h||Infinity)-(y.h||Infinity):a.sort===1?y.price-x.price:x.price-y.price));
   const root=p.querySelector('.routes');
   root.innerHTML=choices.map(v=>'<button type="button" class="route" data-i="'+v.i+'" aria-pressed="'+(selected===v.i)+'" '+(v.blocked?'disabled':'')+'><span>'+(selected===v.i?'✓ ':'')+v.n+(v===best?' (Önerilen)':'')+'<br><small>'+(v.h?v.h+' sa. · ':'')+v.note+(cfg?.stats?.[v.i]?' · '+Number(cfg.stats[v.i].count)+' teslimat':'')+'</small></span><b>'+(v.price==null?'Gir →':money(v.price))+'</b></button>').join('');
   root.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;selected=+b.dataset.i;const v=choices.find(x=>x.i===selected);for(const k of ['actual','charge'])get(p,k).value=v.price??'';get(p,'hours').value=v.h||'';get(p,'verified').value=0;card.liveDirty=true;recalcQuote(card)};
   const commission=(cfg?.card||0)/100,service=fee(cost,rates(),commission),total=Math.round((product+service+a.charge)*100)/100,profit=total*(1-commission)-cost-a.actual-a.pack,coins=Math.floor(total/100);
   const error=a.speed===1&&!sameDay(a.hours)?'Bugün yetişmiyor. Alternatif teslimat öner.':!cfg||version!==cfg.version?'Ayarları ve siparişi yeniden yükle.':cost<1000?'Asgari toplam alış 1.000 TL.':!Number.isInteger(count)||count<1||!weight||!a.d0||!a.d1||!a.d2||!a.d3?'Paket ölçülerini kontrol et.':selected<0?'Teslimat yöntemini seç.':!Number.isFinite(remaining)?'Önce geminin kalkış saatini teyit et.':alt&&why.value.trim().length<8?'Müşteriye teslimatın neden değiştiğini açıkla.':selected===8&&(!a.marti||!a.km||cents(a.actual)!==cents(a.marti))?'Martı mesafesi ve gerçek teklif tutarı gerekli.':selected===7&&(!a.bir||cents(a.actual)!==cents(a.bir+a.port))?'Bir Günde ücretini ve liman giderini doğrula.':selected===4&&rides.some((_,j)=>a['rides'+j]&&!a['fare'+j])?'Biniş tutarını gir.':selected===1&&!a.dzone?'DHL bölgesini seç.':selected===0&&a.zone===2?'İl içi / il dışı rotayı doğrula.':choices.find(v=>v.i===selected).blocked||a.hours>=remaining?'Teslimat süresi veya kapasite uygun değil.':!val('charge')||!val('actual')||!a.hours||!a.verified?'Gideri, teslimat bedelini, süreyi ve rotayı doğrula.':'';
   p.querySelector('.tilesBox').innerHTML=tiles([['Ürün bedeli',product],['Hizmet',service],['Teslimat',a.charge],['Teklif',total],['Tahmini kazanç',profit],['Coin karşılığı sonrası',profit-coins]])+'<small>+ '+coins+' P · Kupon, vergi ve diğer giderler hariç</small>';
   p.querySelector('.warn').textContent=error||(profit<coins?'Dikkat, Coin karşılığı sonrası zarar riski var.':'');
   plan={...a,v3:true,portName:r.delivery_port,departure:r.pv_departure,reason:alt?why.value.trim():'',selected,weight,version,total,service,revision:r.quote_revision??0,method:names[selected],error,profit};return total
  }
  p.oninput=e=>{
   const k=e.target.dataset.k;if(!k)return;card.liveDirty=true;
   if(k==='mode'){for(let j=2;j<4;j++)get(p,'d'+j).value=size[j]*(+val('mode')?1:q)}
   if(!['sort','verified'].includes(k))get(p,'verified').value=0;
   if(!['sort','verified','actual','charge','hours','pack','speed'].includes(k)){selected=-1;for(const f of ['actual','charge','hours'])get(p,f).value=''}
   recalcQuote(card)
  };
  return {draw,submit(){recalcQuote(card);if(plan.error)throw Error(plan.error);if([...p.querySelectorAll('input')].some(el=>!el.reportValidity()))throw Error('Planı kontrol et.');if(!confirm(money(plan.total)+' tutarlı teklifi gönder?\n'+plan.method+' · Tahmini kazanç '+money(plan.profit)+'\nKupon ve vergi hariç.'))throw Error('Gönderim iptal edildi.');return {...plan}}}
 }
 return {estimate,mount,load,settings,tierPrice,parseTiers,extraFee:n=>fee(n,rates(),(cfg?.card||0)/100)}
})();
