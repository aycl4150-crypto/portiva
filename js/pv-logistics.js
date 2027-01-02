window.PVLog=(()=>{
 const day=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
 const same=(start,h)=>day(start)===day(start+h*36e5);
 function slot(start,h,speed,opening=9,closing=17){
  if(!Number.isFinite(start)||!(h>0))return NaN;
  const hour=3600000,mid=t=>Date.parse(day(t)+'T00:00:00+03:00'),sun=m=>new Date(m+3*hour).getUTCDay()===0;
  if(speed===2)return start+h*hour;
  let m=mid(start);
  if(speed===1&&(sun(m)||start>=m+closing*hour))return NaN;
  if(start>=m+closing*hour)m+=24*hour;
  if(sun(m))m+=24*hour;
  let finish=Math.max(start,m+opening*hour)+h*hour;
  if(speed===1)return finish<=m+closing*hour?finish:NaN;
  m=mid(finish);
  if(finish>m+closing*hour)m+=24*hour;
  if(sun(m))m+=24*hour;
  return Math.max(finish,m+opening*hour)
 }
 const names=['PTT','DHL eCommerce',null,null,'PORTIVA Kurye · Motorsuz','PORTIVA Kurye · Motorlu','Diğer / Manuel','Bir Günde Kargo','Martı Kurye','Elden teslimat'];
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
   const table=t.matrix||dhl,row=table[a.file?0:w<=.5?1:Math.min(100,Math.ceil(w))+1],extra=a.file?0:Math.max(0,Math.ceil(w)-100);
   const val=j=>row[j]+extra*table[102][j];
   return cents(count*(val(a.dzone-1)+a.aa*val(5)+a.at*val(6)+a.ins*val(7))+a.port)
  }
  if(i===4){
   const fare=rides.reduce((v,_,j)=>v+a['fare'+j]*a['rides'+j],0)+a.other;
   return fare?cents(fare+a.labor):null
  }
  if(i===5&&a.km&&t?.fuel&&t?.litres)return cents(2*a.km*(t.fuel*t.litres/100+t.wear)+a.toll+a.labor);
  if(i===7&&a.bir)return cents(a.bir+a.port);
  if(i===9)return cents(a.hand);
  if(i===8&&(a.marti||a.km))return cents(a.marti||a.km*(t?.per10||525)/10);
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
  p.innerHTML='<h4>Teslimat ve maliyet yönetimi</h4><small>Tarife sürümü '+Number(cfg.version)+' · Tüm ücretler TL. Yalnızca işaretlenen tarifeler yayımlanır. Canlı fiyat alınmaz.</small><div class="cells">'+num('card','Kart komisyonu (%)',cfg.card)+num('pack','Paketleme gideri',cfg.pack)+num('buffer','Liman payı (saat)',cfg.buffer)+num('opens','Pzt–Cmt açılış · saat',cfg.opens??9,'1')+num('closes','Kapanış · saat',cfg.closes??17,'1')+select('store','PORTIVA Mağazası',['Kapalı','Açık'])+'</div>'+
  '<button type="button" class="general">Genel ayarları kaydet</button><div role="status" aria-live="polite"></div>'+
  active.map(i=>{
   const r=cfg.routes[i]||{},st=cfg.checks?.[i];
   const hint={0:'PTT · İl içi ve il dışı fiyatlar. 48 saat başlangıç tahminidir.',1:'DHL · 02.01.2026 PDF, KDV ve posta ek hizmet bedeli dahil. Bölgeyi teklif sırasında seç.',4:'Bilet ve aktarma giderlerini sipariş üzerinde gir.',5:'Gidiş ve dönüş otomatik hesaplanır.',7:'Gönderi ücretini sipariş üzerinde teyit et.',8:'İstanbul · En fazla 20 kg. Tahmini ücret tek yön içindir.'};
   return '<details><summary>'+names[i]+' · '+(r.hours&&(i!==1||r.pdf26)?'Tanımlı':'Teyit bekliyor')+(st?.changed?' · Kaynak değişti':'')+'</summary><p>'+hint[i]+'</p>'+
    (i<2||i===7?'<a target="_blank" rel="noopener" href="'+(links[i]||'https://www.birgundekargo.com/')+'">Kaynağa git ↗</a> '+(st?(st.ok?'Erişildi':'Erişilemedi')+' '+new Date(st.at).toLocaleString('tr-TR'):''):'')+
    '<div class="cells">'+num('hours'+i,'Toplam süre · sa.',r.hours||(i===0?48:''))+num('cap'+i,[4,5,8].includes(i)?'Azami kg':'Azami kg/desi',r.cap||({4:10,5:20,8:20}[i]||''))+select('safe'+i,'Hassas ürün',['Teyitsiz','Güvence doğrulandı'])+
    (i===0?num('incIn0','Ek birim · il içi',r.increment?.[0]??20)+num('incOut0','Ek birim · il dışı',r.increment?.[1]??30):i===5?num('litres','L / 100 km',r.litres)+num('fuel','TL / litre',r.fuel)+num('wear','Bakım · TL / km',r.wear??0):i===8?num('per10','10 km tahmini',r.per10||525):'')+'</div>'+
    (i===0?'<label>Kg/desi • il içi • il dışı (noktalı virgülle ayır)<textarea id="tiers0" rows="6"></textarea></label>':'')+
    '<label><input style="display:inline;width:auto" type="checkbox" id="ok'+i+'"> Kontrol ettim, yayımla</label></details>'
  }).join('')+'<details><summary>Marka sözlüğü</summary><textarea rows="4"></textarea></details><button type="button" class="publish">Seçili tarifeleri ve sözlüğü kaydet</button><div role="status"></div><details><summary>Son değişiklikler</summary><div class="history"></div></details>';
  const editor=document.createElement('details');
  p.querySelector('#ok1').closest('details').querySelector('.cells').after(editor);
  const tariff=cfg.routes[1]||{},matrix=tariff.matrix||dhl;
  editor.innerHTML='<summary>DHL fiyatları · 101 kademe ve ek hizmetler</summary><small>İsteğe bağlı mesafe sınırları (km). Şehir içini rota belirler. Son sınırın üstü Uzak kabul edilir.</small><div class="cells">'+['Yakın','Kısa','Orta'].map((n,j)=>num('lim'+j,n+' üst sınırı',tariff.limits?.[j]??'')).join('')+'</div><div style="overflow:auto;max-height:360px"><table style="width:max-content;border-collapse:separate"><thead style="position:sticky;top:0;background:#eff4f8;z-index:1"><tr>'+['Desi','Şehir içi','Yakın','Kısa','Orta','Uzak','AA','AT','Sigorta'].map(n=>'<th style="padding:7px">'+n+'</th>').join('')+'</tr></thead><tbody>'+matrix.map((row,j)=>'<tr><th style="position:sticky;left:0;background:white">'+(j===0?'Dosya':j===1?'0,5':j===102?'100+':j-1)+'</th>'+row.map((v,k)=>'<td><input aria-label="DHL satır '+(j+1)+' sütun '+(k+1)+'" style="width:100px;margin:0;padding:6px" type="number" min="0" step=".01" value="'+Number(v)+'"></td>').join('')+'</tr>').join('')+'</tbody></table></div><small>100+ satırı ek birim fiyatıdır. Kaydetmek için DHL kutusunu işaretle.</small>';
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
    for(const k of ['card','pack','buffer','opens','closes'])if(!get(p,k).value||!get(p,k).reportValidity())throw Error('Genel ayarları kontrol et.');
    if(!general){
     if(!active.some(i=>p.querySelector('#ok'+i).checked)&&p.querySelector('textarea:not([id])').value===Object.entries(cfg.aliases).map(x=>x.join(' = ')).join('\n'))throw Error('Yayımlamak istediğin tarifenin altındaki kontrol kutusunu işaretle.');
     for(const line of p.querySelector('textarea:not([id])').value.split('\n').filter(x=>x.trim())){
      const [k,v]=line.split('=').map(x=>x.trim());if(!k||!v)throw Error('Sözlüğü kontrol et.');aliases[k]=v
     }
     for(const i of active)if(p.querySelector('#ok'+i).checked){
      const h=a['hours'+i],cap=a['cap'+i];
      if(!h||!cap||i===8&&(!a.per10||cap>20)||i===5&&(!a.fuel||!a.litres)||[...p.querySelector('#ok'+i).closest('details').querySelectorAll('input[type=number]')].some(x=>(!x.value&&!x.dataset.k?.startsWith('lim'))||!x.reportValidity()))throw Error(names[i]+' alanlarını kontrol et.');
      routes[i]={base:0,unit:0,hours:h,cap,safe:!!a['safe'+i]};
      if(i===0)Object.assign(routes[i],{tiers:parseTiers(p.querySelector('#tiers0').value),increment:[a.incIn0,a.incOut0]});
      if(i===1){
       const limits=[0,1,2].map(j=>a['lim'+j]);
       if(limits.some(Boolean)&&!(limits[0]>0&&limits[0]<limits[1]&&limits[1]<limits[2]))throw Error('Üç mesafe sınırını artan sırayla gir veya boş bırak.');
       Object.assign(routes[i],{pdf26:true,limits:limits[0]?limits:[],matrix:[...editor.querySelectorAll('tbody tr')].map(row=>[...row.querySelectorAll('input')].map(el=>Number(el.value)))})
      }
      if(i===5)Object.assign(routes[i],{fuel:a.fuel,litres:a.litres,wear:a.wear});
      if(i===8)routes[i].per10=a.per10
     }
    }
    const next=await rpc('save',{version:cfg.version,card:a.card,pack:a.pack,buffer:a.buffer,opens:a.opens,closes:a.closes,store:!!a.store,routes,aliases:general?cfg.aliases:aliases});
    cfg=next;PVValue.set(cfg.aliases);document.dispatchEvent(new CustomEvent('pv9store',{detail:cfg.store}));
    if(general){msg.textContent='Genel ayarlar kaydedildi. Tarife taslakların korundu.';p.querySelector('h4+small').textContent='Tarife sürümü '+cfg.version+' · Açık teklifleri yenile.'}
    else{settings();document.querySelector('#pv9settings [role=status]').textContent=Object.keys(routes).length+' tarife ve ayarlar kaydedildi. Açık teklifleri yenile.'}
   }catch(e){msg.textContent=e.message}finally{b.disabled=false}
  };
  const history=p.querySelector('.history');
  for(const h of cfg.history.filter(h=>h.dhl)){
   const d=document.createElement('details');d.innerHTML='<summary>DHL · v'+Number(h.v)+'</summary><small>Dosya, 0,5, 1–100 ve ek birim · Şehir içi / Yakın / Kısa / Orta / Uzak / AA / AT / Sigorta</small><pre style="overflow:auto;max-height:230px"></pre>';
   d.querySelector('pre').textContent=tierText(h.dhl);history.append(d)
  }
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
  const feeBox=document.createElement('div');
  feeBox.className='fee48';
  feeBox.innerHTML='<label>Hizmet bedeli (₺)<input type="number" min="0" max="99999999.99" step="0.01" inputmode="decimal" placeholder="0,00"></label><div><small></small><button type="button">Öneriyi uygula</button></div>';
  const feeField=feeBox.querySelector('input'),restoreFee=feeBox.querySelector('button'),suggestion=feeBox.querySelector('small');
  const priceGrid=card.querySelector('.item-grid .price-grid');
  if(items.length===1&&priceGrid?.classList.contains('compact48')){
   priceGrid.classList.add('feeGrid48');priceGrid.querySelector('.line-total').closest('label').before(feeBox)
  }else{
   feeBox.classList.add('whole48');card.querySelector('.item-grid').append(feeBox);
   feeField.closest('label').firstChild.nodeValue='Siparişin hizmet bedeli (₺)';
  }
  const single481=priceGrid?.classList.contains('feeGrid48');
  let subtotal481;
  if(single481){
   subtotal481=priceGrid.querySelector('.line-total');
   subtotal481.classList.add('included481');
   const hint=document.createElement('small');
   hint.className='feeHint481';hint.textContent='Hizmet bedeli dahil';
   subtotal481.closest('label').append(hint);
  }else{
   for(const line of card.querySelectorAll('.item-grid .line-total')){
    const label=line.closest('label');
    if(label)label.firstChild.nodeValue='Ürün bedeli (hizmet hariç)';
   }
   const group=document.createElement('section');group.className='sum481';
   group.innerHTML='<span>Ürünler toplamı</span><strong></strong><small>Hizmet bedeli dahil</small>';
   feeBox.append(group);subtotal481=group.querySelector('strong');
  }
  subtotal481.setAttribute('aria-live','polite');
  const lastFee=/^PV9 ([0-9.]+) /.exec(r.quote_note||'');
  let manualFee=false,firstFee=true;
  feeField.oninput=()=>{manualFee=true;invalidate();card.liveDirty=true;recalcQuote(card)};
  restoreFee.onclick=()=>{manualFee=false;invalidate();card.liveDirty=true;recalcQuote(card)};
  function quoteFee(cost,commission){
   const suggested=fee(cents(cost),rates(),commission);
   if(firstFee&&lastFee&&Number(lastFee[1])!==suggested){
    manualFee=true;feeField.value=lastFee[1]
   }
   firstFee=false;
   if(!manualFee)feeField.value=cost?suggested.toFixed(2):'';
   suggestion.textContent=manualFee?'Öneri · '+money(suggested):cost?'Otomatik · '+money(suggested):'Alış fiyatıyla hesaplanır';
   restoreFee.hidden=!manualFee;
   const valid=feeField.value!==''&&feeField.validity.valid;
   return {suggested,valid,amount:valid?cents(+feeField.value):0}
  }
  const portKey=String(r.delivery_port||'').trim().toLocaleLowerCase('tr').replace(/\s+/g,' ');
  const profile=cfg?.ports?.[portKey];
  const city=/istanbul|ambar(lı|li)|marport|haydarpaşa|tuzla|kumport|pendik|zeyport/.test(portKey)?1:/kocaeli|tekirdağ|gebze|derince|izmit|yarımca|asıyaport|asyaport/.test(portKey)?2:0;
  p.innerHTML='<style>.pv9 .v4info{padding:12px 14px;border-radius:12px;background:#f2f6fa;line-height:1.65;font-size:13px}.pv9 .v4info b{display:block;font-size:15px}.pv9 .v4routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(278px,100%),1fr));gap:7px;margin:12px 0}.pv9 .v4routes button.route{margin:0;align-content:center;padding:12px;min-height:72px}.pv9 .v4routes small{display:block;margin-top:4px}.pv9 .v4routes b{white-space:nowrap}.pv9 .v4routes .tag{color:#08745f;font-size:12px}.pv9 [hidden]{display:none!important}.pv9 .v4price{border-top:1px solid #dde4ed;padding-top:8px}.pv9 .v4sub{margin:10px 0;color:#486077;font-size:13px}.pv9 .v4routes button[data-rank="2"]:not(:hover,:focus,[aria-pressed=true]){opacity:.61;background:#f1f4f7}.pv9 .v4routes button[data-rank="2"] small{color:#8c380a}.pv9 .v4routes button[data-rank="1"] small{color:#885109}.pv9 .v4routes button:focus-visible{outline:2px solid #18476a;outline-offset:2px}.pv9 details.advanced{border:1px solid #dce5ef;border-radius:12px;padding:0 14px;background:#f9fbfd}.pv9 .advanced>summary{color:#132f48}.pv9 .advanced details[open]>summary{padding-bottom:3px}</style><h4>Teslimat planı</h4><div class="v4info"></div><div class="cells">'+select('speed','Sunulan teslimat',speeds)+select('sort','Sırala',['Ucuzdan pahalıya','Pahalıdan ucuza','En hızlı','Önerilen'])+num('prep','Hazırlık · sa.',0)+'</div><label class="explain">Alternatif gerekçesi<textarea maxlength="230" rows="2" placeholder="Müşteriye değişikliği ve nedenini açıkla"></textarea></label><div class="routes v4routes"></div><div class="v4sub"></div><details class="advanced"><summary>Gelişmiş teslimat ayarları</summary><div class="cells">'+select('city','Kurye rotası',['Teyit bekliyor','İstanbul içi','Kocaeli / Tekirdağ','Diğer'])+num('km','Tek yön · km')+num('labor','Emek maliyeti',0)+num('port','Kargo sonrası liman',0)+num('hand','Elden teslim gideri',0)+num('pack','Paketleme',cfg?.pack||0)+'</div><details><summary>Paket ve ölçüler</summary><div class="cells">'+select('mode','Paketleme',['Tek / birleşik','Eş paketler'])+num('count','Paket sayısı',q,'1')+['En · cm','Boy · cm','Yükseklik · cm','Ağırlık · kg'].map((s,i)=>num('d'+i,s,size[i]*(i>=2?q:1))).join('')+select('risk','Ürün',['Standart','Hassas / değerli'])+'</div></details></details><div class="v4price cells">'+num('actual','Tahmini gider')+num('charge','Müşteriye teslimat')+num('hours','Taşıma · saat')+'</div><div class="tilesBox"></div><div class="warn" role="status"></div>';
  get(p,'risk').value=+fragile;
  if(r.quote_total){const prior=document.createElement('details');prior.innerHTML='<summary>Kayıtlı teklif · '+money(r.quote_total)+'</summary>'+PVValue.breakdown(r.quote_note,r.quote_total,false)+'<small>Aşağıdaki hesap yeni revizyon içindir. Kaydetmeden önce teslimatı yeniden seç.</small>';p.prepend(prior)}
  const pref=['Standart','Aynı gün','Ekspres'].indexOf(/Teslimat tercihi: (Standart|Aynı gün|Ekspres)$/.exec(r.delivery_note||'')?.[1]);
  const trip=document.createElement('div');
  const yes=(k,n)=>select(k,n,['Yok','Var']);
  trip.innerHTML='<details><summary>PTT · Rota ve ek hizmetler</summary><div class="cells">'+select('zone','Kargo rotası',['İl içi','İl dışı','Teyit bekliyor'])+select('pttBranch','Teslim',['Adrese','İşyeri / Kargomat'])+yes('pttIns','Değer beyanı')+num('pttValue','Toplam beyan',0)+yes('pttControl','Kontrollü teslim')+'</div></details>'+
   '<details><summary>DHL · Bölge ve ek hizmetler</summary><div class="cells">'+num('dkm','DHL mesafe · km')+select('dzone','Tarife bölgesi',['Otomatik','Şehir içi','Yakın','Kısa','Orta','Uzak'])+select('file','Gönderi',['Paket','Dosya'])+yes('aa','AA')+yes('at','AT')+yes('ins','Sigorta')+'</div></details>'+
   '<details><summary>PORTIVA · Yol giderleri</summary><p>Motorsuz için dönüş dahil tüm binişleri gir. Motorlu için tek yön mesafesi ikiyle çarpılır.</p><div class="cells">'+rides.map((n,j)=>num('rides'+j,n+' · biniş',0,'1')+num('fare'+j,'TL / biniş',0)).join('')+num('other','Diğer biletler',0)+num('toll','Motorlu · toplam geçiş',0)+'</div></details>'+
   '<details><summary>Bir Günde ve Martı · Fiyat teyidi</summary><p>Martı için 10 km örneği 509–535 TL. Mesafe hesabı tahminidir. Uygulamadaki tutarı gir.</p><div class="cells">'+num('bir','Bir Günde · kargo')+num('marti','Martı · tek yön')+'</div></details>'+
   '<button type="button" class="savePort">Bu limanın rotasını kaydet</button> <button type="button" class="clearPort">Rotayı sil</button><small role="status"></small>';
  const more=p.querySelector('.advanced');more.append(trip);
  const motor=cfg?.routes?.[5]||{};
  const vehicle=document.createElement('div');vehicle.className='cells';
  vehicle.innerHTML=num('fuel48','Yakıt · ₺/litre',motor.fuel??'')+num('litres48','Tüketim · L/100 km',motor.litres??'')+num('wear48','Bakım · ₺/km',motor.wear??0);
  trip.children[2].append(vehicle);
  const root=p.querySelector('.routes'),rail=document.createElement('div'),focus=document.createElement('div');
  rail.className='rail48';focus.className='focus48';focus.hidden=true;
  const head=document.createElement('button'),editor=document.createElement('div'),summary=p.querySelector('.v4sub'),price=p.querySelector('.v4price');
  head.type='button';head.className='route';head.setAttribute('aria-pressed','true');head.setAttribute('aria-expanded','true');
  editor.className='body48';
  const reset=document.createElement('button');reset.type='button';reset.className='reset48';reset.textContent='Otomatik hesaba dön';
  const formula=document.createElement('p');formula.className='calc48';
  const packet=more.querySelector('details');
  more.firstElementChild.hidden=true;more.open=true;
  more.insertBefore(trip,packet);
  editor.append(more,formula,price,reset,summary);focus.append(head,editor);root.append(focus,rail);
  head.onclick=()=>{editor.hidden=!editor.hidden;head.setAttribute('aria-expanded',String(!editor.hidden))};
  reset.onclick=()=>{auto=autoCharge=autoTime=true;invalidate();card.liveDirty=true;recalcQuote(card)};
  const drafts=new Map();
  const costKeys=['city','km','labor','pack','port','actual','charge','hours'];
  function snapshot(){return Object.fromEntries(costKeys.map(k=>[k,get(p,k).value]))}
  let defaults;
  function choose(i){
   if(selected>=0)drafts.set(selected,{fields:snapshot(),auto,autoCharge,autoTime});
   const saved=drafts.get(i);
   for(const [k,v] of Object.entries(saved?.fields||defaults))get(p,k).value=v;
   auto=saved?.auto??true;autoCharge=saved?.autoCharge??true;autoTime=saved?.autoTime??true;
   selected=i;showSettings(i);editor.hidden=false;head.setAttribute('aria-expanded','true');
   invalidate();card.liveDirty=true;recalcQuote(card);
   head.focus({preventScroll:true});if(head.getBoundingClientRect().top<85)head.scrollIntoView({block:'center'})
  }
  rail.onclick=e=>{const b=e.target.closest('button.route');if(b)choose(+b.dataset.i)};
  get(p,'sort').value='3';
  more.hidden=true;
  const groups={
   0:'port zone pttBranch pttIns pttValue pttControl',
   1:'port dkm dzone file aa at ins',
   4:'city labor other '+rides.map((_,j)=>'rides'+j+' fare'+j).join(' '),
   5:'city km labor toll fuel48 litres48 wear48',6:'',7:'port bir',8:'city km marti',9:'hand'
  };
  function showSettings(i){
   const relevant=new Set(groups[i].split(' '));
   msg.textContent='';
   packet.open=[0,1].includes(i);
   const caption=packet.querySelector('summary');
   caption.textContent='Paket ve ölçüler';
   for(const k of ['actual','charge','hours'])get(p,k).readOnly=k==='actual'&&[7,8,9].includes(i);
   more.hidden=false;more.open=true;
   more.querySelector('summary').textContent=names[i]+' · Teslimat ayarları';
   for(const el of more.querySelectorAll('[data-k]')){
    const k=el.dataset.k;
    el.closest('label').hidden=!(relevant.has(k)||['mode','count','risk','d0','d1','d2','d3','pack'].includes(k));
   }
   for(const panel of trip.querySelectorAll('details')){
    const visible=[...panel.querySelectorAll('[data-k]')].some(el=>relevant.has(el.dataset.k));
    panel.hidden=!visible;panel.open=visible;
    if(!visible)continue;
    if([4,5,7,8].includes(i)){
     panel.querySelector('summary').textContent=({4:'Toplu taşıma',5:'Geçiş giderleri',7:'Kargo teklifi',8:'Martı fiyat teyidi'})[i];
     panel.querySelector('p').textContent=({4:'Gidiş ve dönüş dahil binişleri gir.',5:'Tek yön mesafesi gidiş ve dönüş için ikiyle çarpılır.',7:'Teyit edilen taşıma tutarını gir. Liman gideri ayrıca eklenir.',8:'İstanbul içi · En fazla 20 kg. Kilometre tahmin içindir. Güncel Martı fiyatını gir.'})[i];
    }
   }
   for(const b of trip.querySelectorAll('button'))b.hidden=managementRole!=='superadmin'||i===6;
  }
  const keys=['city','km','port','labor','zone','dzone','dkm','other','toll','hand',...rides.flatMap((_,i)=>['rides'+i,'fare'+i])];
  get(p,'city').value=city;get(p,'zone').value=2;
  for(const k of keys)if(profile?.[k]!=null)get(p,k).value=profile[k];
  defaults=snapshot();
  get(p,'speed').value=Math.max(0,pref);
  const why=p.querySelector('textarea'),msg=trip.querySelector('[role=status]');
  for(const b of trip.querySelectorAll('button')){
   b.hidden=managementRole!=='superadmin';
   b.onclick=async()=>{
    const clear=b.className==='clearPort';
    if(!portKey||!confirm(r.delivery_port+' için kayıtlı rotayı '+(clear?'sil':'güncelle')+'?'))return;
    try{
     const a=vals(p),keep=cfg.ports?.[portKey]||{},scope=new Set(groups[selected].split(' '));
     const data=Object.fromEntries(keys.map(k=>[k,scope.has(k)?a[k]:keep[k]??Number(defaults[k]??a[k])]));
     const ports=await rpc('port',{key:portKey,data:clear?null:data,previous:cfg.ports?.[portKey]??null});
     cfg.ports=ports;msg.textContent=clear?'Rota silindi.':'Kaydedildi. Yeni taleplerde otomatik uygulanır.'
    }catch(e){msg.textContent=e.message}
   }
  }
  const save=card.querySelector('.mainQuote .quote-save'),approve=document.createElement('button');
  const status=document.createElement('div'),feedback=card.querySelector('.mainQuote .inline-feedback');
  approve.type='button';approve.textContent='Onayladım';
  status.setAttribute('role','status');
  status.style.cssText='width:100%;color:#354e63;font:600 14px/1.55 system-ui;overflow-wrap:anywhere';
  for(const b of [approve,save])b.style.cssText+=';width:100%;min-height:50px;border-radius:11px;font:700 16px system-ui;cursor:pointer;';
  approve.style.background='#0b253d';approve.style.color='#fff';
  save.before(status,approve);
  let approved=null,lockUntil=0;
  function fingerprint(){
   const {sort,verified,...values}=plan;
   return JSON.stringify([values,card.querySelector('.mainQuote .quote-note').value])
  }
  function paint(){
   approve.style.display=approved===null?'block':'none';
   save.style.display=approved===null?'none':'block';
   status.style.color=approved===null?'#354e63':'#08745f';
   status.textContent=approved===null?'1 / 2  ·  Teslimat planını, maliyetleri ve toplam teklifi kontrol et.':'2 / 2  ·  ✓ Onaylandı  ·  '+plan.method+'  ·  '+money(plan.total);
  }
  function invalidate(){
   if(approved!==null){approved=null;paint()}
  }
  paint();
  card.addEventListener('input',e=>{if(e.target.dataset?.k!=='sort')invalidate()},true);
  function check(){
   recalcQuote(card);
   if(editor.hidden){editor.hidden=false;head.setAttribute('aria-expanded','true')}
   if(plan.error)throw Error(plan.error);
   if([...p.querySelectorAll('input')].some(el=>!el.closest('[hidden]')&&!el.reportValidity()))throw Error('Teslimat alanlarını kontrol et.');
  }
  approve.onclick=()=>{
   if(save.disabled)return;
   try{
    check();
    for(const row of card.querySelectorAll('.item-card')){
     if(row.closest('.extraInline'))continue;
     if(numMoney(row.querySelector('.buy-price').value)===null||!(numMoney(row.querySelector('.sale-price').value)>0))throw Error('Ürünlerin alış ve satış fiyatlarını doldur.');
    }
    feedback.textContent='';approved=fingerprint();lockUntil=Date.now()+500;paint();
   }catch(e){invalidate();feedback.className='inline-feedback error';feedback.textContent=e.message}
  };
  save.addEventListener('click',e=>{
   if(approved===null||Date.now()<lockUntil||e.detail>1){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  why.oninput=()=>{invalidate();card.liveDirty=true;recalcQuote(card)};
  const val=k=>get(p,k).value;
  const etaTime=/^ETA (\d\d:\d\d)/.exec(r.delivery_note||'')?.[1]||'00:00';
  const eta=r.eta_date?Date.parse(r.eta_date+'T'+etaTime+':00+03:00'):0;
  const format=ms=>new Date(ms).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
  const info=p.querySelector('.v4info');
  info.textContent=(r.delivery_port||'Liman')+' · Tercih '+(speeds[pref]||'Belirtilmedi')+(profile?' · Kayıtlı rota':'');
  const meta=document.createElement('b');info.append(meta);
  let auto=true,autoCharge=true,autoTime=true;
  function draw(cost,product,complete=true){
   let a=vals(p),count=a.mode?a.count:1,weight=Math.ceil(Math.max(a.d3,a.d0*a.d1*a.d2/3000))*count;
   get(p,'count').disabled=!a.mode;
   const start=Math.max(Date.now()+a.prep*36e5,eta),end=Date.parse(r.pv_departure)-(cfg?.buffer||0)*36e5;
   const remaining=(end-start)/36e5,finish=h=>slot(start,h,a.speed,cfg?.opens,cfg?.closes);
   const hours=(cfg?.opens??9)+'.00–'+(cfg?.closes??17)+'.00';
   const conflict=Number.isFinite(start)&&new Date(Date.parse(day(start)+'T12:00:00+03:00')).getUTCDay()===0?'Pazar günü yalnız Ekspres uygun. Standart için ilk iş gününü seçebilirsin.':'Aynı gün teslimat '+hours+' aralığına sığmıyor. Standart veya Ekspres seçebilirsin.';
   const limits=cfg?.routes[1]?.limits;
   if(!a.dzone&&a.dkm&&limits?.length===3)a.dzone=2+limits.filter(v=>a.dkm>v).length;
   meta.textContent=cents(a.d3*count)+' kg · '+weight+' kg/desi · '+(Number.isFinite(remaining)?'Varış '+(eta?format(eta):'belirsiz')+' · Kalkış '+format(Date.parse(r.pv_departure))+' · Güvenli sınır '+format(end):'Kalkışı teyit et');
   const alt=pref>=0&&pref!==a.speed;
   why.parentElement.hidden=!alt;
   const w=Math.max(a.d3,a.d0*a.d1*a.d2/3000);
   const choices=[...active,9,6].map(i=>{
    const saved=drafts.get(i),activeNow=i===selected;
    const entry=activeNow?a:{...a,...Object.fromEntries(Object.entries(saved?.fields||defaults).map(([k,v])=>[k,+v]))};
    const n=names[i],t=i===5?{...cfg?.routes[i],fuel:a.fuel48,litres:a.litres48,wear:a.wear48}:cfg?.routes[i];
    const h=(activeNow?!autoTime:saved&&!saved.autoTime)?entry.hours:i===9?1:t?.hours;
    const price=(activeNow?!auto:saved&&!saved.auto)?((activeNow?val('actual'):saved.fields.actual)===''?null:entry.actual):estimate(i,entry,t,count,w);
    const late=(a.speed===1&&!Number.isFinite(finish(.000001)))||remaining<=0||!!h&&(!Number.isFinite(finish(h))||finish(h)>=end),heavy=i===8?a.d3*count>Math.min(t?.cap||20,20):t?.cap&&(i===4||i===5?a.d3*count:w)>t.cap;
    const blocked=heavy||i===8&&entry.city!==1||[4,5].includes(i)&&![1,2].includes(entry.city);
    const stale=i<2&&(Date.now()-Date.parse(t?.at)>30*864e5||cfg?.checks?.[i]?.changed||cfg?.checks?.[i]?.ok===false);
    const unavailable=!!(late||heavy||i===8&&entry.city>1||[4,5].includes(i)&&entry.city===3);
    const note=heavy?'Taşıma kapasitesi aşıldı':late?(!Number.isFinite(finish(h))?'Mesai dışı':'Süre yetersiz'):blocked?(entry.city?'Rota uygun değil':'Bölgeyi seç'):i===7&&!a.bir?'Kargo fiyatını gir':i===0&&a.zone===2?'Rotayı seç':i===1&&!a.dzone?'Bölgeyi seç':i===8&&!a.marti?'Güncel Martı fiyatını gir':price==null||!h?'Tutar veya süre gir':stale?'Tarifeyi doğrula':a.risk&&!t?.safe?'Güvenceyi doğrula':'';
    return {n,i,h,price,blocked,note,rank:unavailable?2:note?1:0,eligible:!note&&price>0}
   });
   const best=choices.filter(v=>v.eligible&&remaining>0&&Number.isFinite(remaining)).sort((x,y)=>(a.speed===2?x.h-y.h:0)||x.price-y.price||x.h-y.h||Number(cfg.stats?.[y.i]?.count||0)-Number(cfg.stats?.[x.i]?.count||0))[0];
   choices.sort((x,y)=>((a.speed===1||a.sort===3)?x.rank-y.rank:0)||(a.sort===3?+(y===best)-+(x===best):0)||+(y.i===selected)-+(x.i===selected)||+(x.price==null)-+(y.price==null)||(a.sort===2?(x.h||Infinity)-(y.h||Infinity):a.sort===1?y.price-x.price:x.price-y.price));

   const current=choices.find(v=>v.i===selected);
   p.querySelector('.v4price').hidden=!current;
   if(current){
    if(auto)get(p,'actual').value=current.price??'';
    if(autoTime)get(p,'hours').value=current.h||'';
    if(autoCharge)get(p,'charge').value=val('actual');
    for(const k of ['actual','charge','hours'])a[k]=+val(k)
   }
   const caption=v=>'<span>'+v.n+(v===best?' <span class="tag">Önerilen</span>':'')+'<small>'+(v.h?v.h+' sa. · ':'')+(v.note||'Uygun')+'</small></span><b>'+(v.price==null?'Tutar gir':money(v.price))+'</b>';
   const markup=choices.filter(v=>v!==current).map(v=>'<button type="button" class="route" data-rank="'+v.rank+'" data-i="'+v.i+'" aria-pressed="false">'+caption(v)+'</button>').join('');
   if(rail._markup!==markup){rail.innerHTML=markup;rail._markup=markup}
   focus.hidden=!current;root.classList.toggle('picked48',!!current);
   reset.hidden=auto&&autoCharge&&autoTime;
   if(current){
    head.innerHTML=caption(current);
    const road=selected===5&&a.km&&a.fuel48&&a.litres48?cents(2*a.km*(a.fuel48*a.litres48/100+a.wear48)):null;
    const fare=rides.reduce((sum,_,j)=>sum+a['fare'+j]*a['rides'+j],a.other);
    formula.textContent=!auto?'Gideri elle belirledin.':road!=null?'Gidiş dönüş '+cents(a.km*2)+' km · Yol '+money(road)+' + geçiş '+money(a.toll)+' + emek '+money(a.labor):selected===4?'Ulaşım '+money(fare)+' + emek '+money(a.labor):selected===8&&!a.marti?'Mesafe tahmini · Güncel Martı tutarını onayla.':selected===6?'Gideri, müşteriye yansıtılacak tutarı ve süreyi gir.':'';
    if(formula.textContent)formula.textContent+=' ';
    formula.textContent+='Paketleme '+money(a.pack)+' · Kazançtan düşülür.';
    if(!autoCharge)formula.textContent+=' Müşteri bedeli elle belirlendi.';
   }
   p.querySelector('.v4sub').textContent=current?current.n+' · '+(Number.isFinite(finish(a.hours))?'Tahmini teslim '+format(finish(a.hours))+' · '+(a.speed===2?'Ekspres 7/24':'Pzt–Cmt '+hours):a.hours?'Uygun saat yok':'Taşıma süresini gir')+([4,5,9].includes(selected)?' · Paket ölçülerinin taşımaya uygunluğunu doğrula.':''):'Süre ve fiyatlar tahminidir. Ayrıntılar için bir yöntem seç.';
   const commission=(cfg?.card||0)/100,service48=quoteFee(cost,commission),service=service48.amount,subtotal=cents(product+service),total=cents(subtotal+a.charge),profit=total*(1-commission)-cost-a.actual-a.pack,coins=Math.floor(total/100);
   subtotal481.textContent=!complete?'Fiyat girilmedi':service48.valid?money(subtotal):'Hizmet bedeli gir';
   const error=selected===5&&auto&&(!a.fuel48||!a.litres48||!a.km)?'Motorlu kurye için mesafeyi, yakıtı ve tüketimi gir.':!service48.valid?'Geçerli bir hizmet bedeli gir.':selected<0?'Teslimat yöntemini seç.':a.hours&&a.speed===1&&!Number.isFinite(finish(a.hours))?conflict:!cfg||version!==cfg.version?'Ayarları ve siparişi yeniden yükle.':cost<1000?'Asgari toplam alış 1.000 TL.':!Number.isInteger(count)||count<1||!weight||!a.d0||!a.d1||!a.d2||!a.d3?'Paket ölçülerini kontrol et.':selected<0?'Teslimat yöntemini seç.':(!r.eta_date||!/^ETA \d\d:\d\d/.test(r.delivery_note||''))?'Geminin varış tarihi ve saati gerekli.':!Number.isFinite(remaining)||!eta?'Önce geminin kalkış saatini teyit et.':alt&&why.value.trim().length<8?'Müşteriye teslimatın neden değiştiğini açıkla.':selected===8&&(!a.marti||cents(a.actual)!==cents(a.marti))?'Martı uygulamasındaki güncel fiyatı gir.':selected===7&&(!a.bir||cents(a.actual)!==cents(a.bir+a.port))?'Bir Günde ücretini ve liman giderini doğrula.':selected===4&&rides.some((_,j)=>a['rides'+j]&&!a['fare'+j])?'Biniş tutarını gir.':selected===1&&!a.dzone?'DHL bölgesini seç.':selected===0&&a.zone===2?'İl içi / il dışı rotayı doğrula.':current.blocked?current.note+' · Seçili yöntemin bölge ve paket bilgilerini kontrol et.':finish(a.hours)>=end?'Teslimat süresi liman güvenlik payına giriyor.':val('charge')===''||val('actual')===''||!a.hours?'Tahmini gideri, teslimat bedelini ve taşıma süresini doldur.':'';
   p.querySelector('.tilesBox').hidden=!current;p.querySelector('.tilesBox').innerHTML=tiles([['Ürün bedeli',product],['Hizmet',service],['Teslimat',a.charge],['Teklif',total],['Tahmini kazanç',profit],['Coin karşılığı sonrası',profit-coins]])+'<small>+ '+coins+' P · Kupon, vergi ve diğer giderler hariç</small>';
   p.querySelector('.warn').textContent=error||(profit<coins?'Dikkat, Coin karşılığı sonrası zarar riski var.':'');
   plan={...a,v3:true,v4:true,v41:true,etaDate:r.eta_date??null,etaStamp:eta||null,portName:r.delivery_port,departure:r.pv_departure,reason:alt?why.value.trim():'',selected,weight,version,total,service,serviceManual:manualFee,serviceSuggested:service48.suggested,revision:r.quote_revision??0,method:names[selected],error,profit};
   if(approved!==null&&approved!==fingerprint())invalidate();
   return total
  }
  p.oninput=e=>{
   const k=e.target.dataset.k;if(!k)return;card.liveDirty=true;
   if(k==='mode'){for(let j=2;j<4;j++)get(p,'d'+j).value=size[j]*(+val('mode')?1:q)}
   if(!['sort','verified'].includes(k))invalidate();
   if(k==='km'&&selected===8){
    get(p,'marti').value='';
    autoCharge=true;
   }
   if(k==='actual')auto=false;
   if(k==='charge')autoCharge=false;
   if(k==='hours')autoTime=false;
   if(selected!==6&&!['sort','verified','actual','charge','hours','pack','speed','prep','risk'].includes(k))auto=true;
   recalcQuote(card)
  };
  return {draw,submit(){
   check();
   if(approved===null||approved!==fingerprint())throw Error('Güncel teklifi önce Onayladım düğmesiyle doğrula.');
   return {...plan,verified:1}
  }}
 }
 return {slot,same,estimate,mount,load,settings,tierPrice,parseTiers,extraFee:n=>fee(n,rates(),(cfg?.card||0)/100)}
})();
