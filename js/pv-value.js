window.PVValue=(()=>{
 const fold=s=>String(s??'').toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ');
 let dictionary={};
 function key(k,s){
  let x=fold(s),field=fold(k);
  if(field==='marka')return dictionary[x]||({iphone:'apple',ipad:'apple',macbook:'apple',airpods:'apple',galaxy:'samsung',playstation:'sony','hewlett packard':'hp','h&m':'hm',"levi’s":"levi's"})[x]||x;
  if(field==='model')x=x.replace(/^apple +iphone +/,'iphone ').replace(/^iphone +(?=\d)/,'').replace(/^samsung +galaxy +/,'galaxy ');
  if(field==='renk')x=({black:'siyah',white:'beyaz',red:'kirmizi',blue:'mavi','ice blue':'buz mavisi',navy:'lacivert',burgundy:'bordo',green:'yesil',grey:'gri',gray:'gri',pink:'pembe'})[x]||x;
  if(field==='beden')x=({small:'s',medium:'m',large:'l','extra large':'xl','2xl':'xxl',xxxl:'3xl'})[x]||x;
  if(field==='kumas')x=({cotton:'pamuk',wool:'yun',linen:'keten'})[x]||x;
  const m=x.match(/^(\d+(?:[.,]\d+)?)\s*(kg|gr|g|ml|l|lt|cm|mm|gb|tb|mah|w|v|adet)$/);
  if(m){const [n,u]=({kg:[1000,'g'],gr:[1,'g'],l:[1000,'ml'],lt:[1000,'ml'],cm:[10,'mm']})[m[2]]||[1,m[2]];return Math.round(Number(m[1].replace(',','.'))*n*1e6)/1e6+u}
  return x.replace(/(\d)\s+(gb|tb|mah|mm|ml|kg|w)\b/g,'$1$2')
 }
 const same=(k,a,b)=>key(k,a)===key(k,b);
 const rates=[0,500,1000,2000,5000,10000,20000,25000,50000,100000].map((min_cost,i)=>({min_cost,markup_percent:[100,90,80,70,60,50,40,30,20,15][i]}));
 function fee(cost,rows=rates,card=0){
  let prev=0,floor=0;
  for(const r of rows){const t=+r.min_cost;if(t>cost)break;
   floor=Math.max(floor,t*prev+(cost-t)*(.05+card)/(1-card));prev=r.markup_percent/100}
  return Math.round((Math.max(cost*prev,floor)+1e-8)*100)/100
 }
 const money=n=>Number(n).toLocaleString('tr-TR',{style:'currency',currency:'TRY'});
 function delivery(note,en){
  const line=/^PV9 [0-9.]+ [0-9.]+\nPV3 (\{.*\})\n/.exec(note||'');
  if(!line)return '';
  const clean=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  try{
   const a=JSON.parse(line[1]),m=en?['Standard','Same day','Express']:['Standart','Aynı gün','Ekspres'],alt=a.pref>=0&&a.pref!==a.speed;
   return '<section data-no-translate style="background:'+(alt?'#fff6ed':'#f1f6fa')+';color:#112b42;padding:14px;border-radius:13px;margin:12px 0;font:14px/1.55 system-ui;overflow-wrap:anywhere"><strong style="display:block;font-size:15px">'+(alt?(en?'Alternative delivery':'Alternatif teslimat'):(en?'Delivery plan':'Teslimat planı'))+'</strong>'+
    (alt?(en?'Your choice · ':'Tercihin · ')+m[a.pref]+'<br>':'')+(en?'Offered · ':'Teklifimiz · ')+'<b>'+m[a.speed]+'</b> · '+clean(a.port)+'<br>'+
    (a.v4?(en?'Preparation after payment · ':'Ödeme sonrası hazırlık · ')+clean(a.prep)+(en?' h<br>Transit once ready and in port · ':' sa.<br>Ürün hazır ve gemi limandayken taşıma · '):(en?'Estimated time after payment · ':'Ödeme sonrası tahmini süre · '))+clean(a.hours)+(en?' h':' sa.')+
    (a.window?'<br>'+clean(a.speed===2?(en?'Express 24/7':'Ekspres 7/24'):(en?'Mon–Sat ':'Pzt–Cmt ')+a.window+' TSİ'):'')+
    (alt?'<div style="margin-top:8px">'+clean(a.reason)+'</div><small>'+(en?'Continue to payment only if this plan works for you.':'Plan sana uygunsa ödemeye geç. Uygun değilse sipariş üzerinden bize yazabilirsin.')+'</small>':'')+'</section>'
  }catch{return ''}
 }
 function breakdown(note,total,en){
  const m=/^PV9 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)\n?/.exec(note||'');if(!m)return '';
  return delivery(note,en)+[[en?'Products':'Ürünler',total-m[1]-m[2]],[en?'Sourcing & service':'Tedarik ve hizmet',m[1]],[en?'Shipping & port delivery':'Kargo ve liman teslimatı',m[2]]].map(([k,v])=>'<div class="pvx-line" style="display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:6px 0">'+k+'<b>'+money(v)+'</b></div>').join('')
 }
 return {same,key,rates,fee,money,breakdown,strip:s=>(s||'').replace(/^PV9 [0-9.]+ [0-9.]+\n?(?:PV3 \{.*\}\n)?/,''),set:d=>{dictionary=Object.fromEntries(Object.entries(d||{}).map(([k,v])=>[fold(k),fold(v)]))}}
})();
