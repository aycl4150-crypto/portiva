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
 function breakdown(note,total,en){
  const m=/^PV9 (\d+\.\d+) (\d+\.\d+)\n?/.exec(note||'');if(!m)return '';
  return [[en?'Products':'Ürünler',total-m[1]-m[2]],[en?'Sourcing & service':'Tedarik ve hizmet',m[1]],[en?'Shipping & port delivery':'Kargo ve liman teslimatı',m[2]]].map(([k,v])=>'<div class="pvx-line" style="display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:6px 0">'+k+'<b>'+money(v)+'</b></div>').join('')
 }
 return {same,key,rates,fee,money,breakdown,strip:s=>(s||'').replace(/^PV9 \d+\.\d+ \d+\.\d+\n?/,''),set:d=>{dictionary=Object.fromEntries(Object.entries(d||{}).map(([k,v])=>[fold(k),fold(v)]))}}
})();
