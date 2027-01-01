/* PORTIVA · Product choices. The same descriptor is used in checkout and sourcing. */
window.pvWear=(()=>{
 'use strict';
 const groups=[['Erkek','Men'],['Kadın','Women'],['Unisex','Unisex'],['Erkek çocuk','Boys'],['Kız çocuk','Girls'],['Bebek','Baby'],['Unisex çocuk','Unisex child']];
 const audienceBits={'':0,'Erkek':1,'Kadın':2,'Unisex':3,'Unisex çocuk':4,'Erkek çocuk':5,'Kız çocuk':6,'Bebek':4};
 const audienceFor=bits=>['','Erkek','Kadın','Unisex','Unisex çocuk','Erkek çocuk','Kız çocuk','Unisex çocuk'][bits];
 const babySize=value=>/^(0–3|3–6|6–9|9–12|12–18|18–24) (ay|mo)$/.test(value);
 const fits=[['Slim Fit','Dar kalıp','Slim cut'],['Regular Fit','Normal kalıp','Classic cut'],['Relaxed Fit','Rahat kalıp','Relaxed cut'],['Oversize','Bol kalıp','Oversized cut']];
 const t=(tr,en)=>document.documentElement.lang==='en'?en:tr;
 const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
 const colors=[
 ['Siyah','Black','#202124'],['Mavi','Blue','#356ab3'],['Kırmızı','Red','#c52d38'],['Pembe','Pink','#e8a5b7'],['Bej','Beige','#dcc9aa'],['Beyaz','White','#ffffff'],
 ['Lacivert','Navy','#122742'],['Bordo','Burgundy','#722638'],['Kahverengi','Brown','#79513b'],['Yeşil','Green','#38734b'],['Haki','Khaki','#777b50'],['Gri','Grey','#96999e'],
 ['Buz mavisi','Ice blue','#b5d8e7'],['Petrol mavisi','Petrol blue','#17576a'],['Gece mavisi','Midnight blue','#1c2848'],['Koyu mavi','Dark blue','#244485'],['Açık mavi','Light blue','#92c6ef'],['Saks mavisi','Royal blue','#244ad4'],['Gök mavisi','Sky blue','#74beee'],['Turkuaz','Turquoise','#27b7ba'],['Antrasit','Charcoal','#383e42'],['Füme','Smoke grey','#555860'],['Açık gri','Light grey','#cdd0d4'],['Koyu gri','Dark grey','#474a50'],['Ekru','Ecru','#f1e8d5'],['Kırık beyaz','Off white','#f6f4eb'],['Krem','Cream','#fff1cf'],['Kum beji','Sand','#cfb38b'],['Taba','Tan','#b67949'],['Karamel','Caramel','#bd7e45'],['Koyu kahverengi','Dark brown','#492f26'],['Sarı','Yellow','#f9ca29'],['Hardal','Mustard','#dea735'],['Turuncu','Orange','#f46b25'],['Kiremit','Terracotta','#b65032'],['Mercan','Coral','#f67968'],['Somon','Salmon','#f49a89'],['Vişne','Cherry','#90203a'],['Koyu kırmızı','Dark red','#921821'],['Pudra','Blush','#f2c3c4'],['Toz pembe','Powder pink','#f9d0df'],['Fuşya','Fuchsia','#d42581'],['Lila','Lilac','#c3a4da'],['Mor','Purple','#763c97'],['Lavanta','Lavender','#a99dd3'],['Mint','Mint','#96e3bd'],['Zümrüt yeşili','Emerald green','#16794d'],['Koyu yeşil','Dark green','#154332'],['Açık yeşil','Light green','#a0d08a'],['Zeytin yeşili','Olive green','#6f7839'],['Orman yeşili','Forest green','#175440'],['Bebek mavisi','Baby blue','#abd7fb'],['Gül kurusu','Dusty rose','#b76d7d'],['Taş','Stone','#c8bfae'],['Vizon','Taupe','#998474']
 ];
 const aliases={'gray':'grey','navy blue':'navy','dark gray':'dark grey','light gray':'light grey','petrol':'petrol blue','saks':'royal blue','pudra pembesi':'blush','mint yesili':'mint','hardal sarisi':'mustard','haki yesili':'khaki','emerald':'emerald green','olive':'olive green','siyha':'black','kirmzi':'red','laciver':'navy','beyz':'white'};
 const shades=new Map();
 for(const row of colors)for(const v of row.slice(0,2))shades.set(clean(v),row);
 for(const [key,v] of Object.entries(aliases))shades.set(key,shades.get(v));
 const shade=v=>shades.get(clean(v));
 function scanColor(text){
  const words=clean(text).split(' '),hits=new Set();
  for(let i=0;i<words.length;i++){
   const two=words[i+1]&&shade(words[i]+' '+words[i+1]);
   const match=two||shade(words[i]);if(!match)continue;
   if(two)i++;
   if(!['tas','petrol'].includes(words[i])||words.length===1)hits.add(match);
  }
  return hits.size===1?[...hits][0]:null;
 }
 const optionSets={
  neck:['Yaka tipi','Neckline',['Bisiklet','Crew neck'],['V yaka','V-neck'],['Polo','Polo']],
  sole:['Taban','Sole',['Kauçuk','Rubber'],['EVA','EVA'],['Kaymaz','Non-slip']],
  lining:['Astar','Lining',['Astarlı','Lined'],['Astarsız','Unlined'],['Polar','Fleece']],
  sock:['Çorap boyu','Sock length',['Patik','No-show'],['Bilek','Ankle'],['Uzun','Crew']],
  multipack:['Paket','Pack',['Tekli','Single'],['3’lü','3 pack'],['5’li','5 pack']],

  collar:['Yaka','Collar',['Klasik','Classic'],['Düğmeli','Button-down'],['Hakim','Mandarin']],
  sleeves:['Kol','Sleeves',['Uzun','Long'],['Kısa','Short']],
  hood:['Kapüşon','Hood',['Kapüşonlu','Hooded'],['Kapüşonsuz','No hood']],
  zip:['Fermuar','Zip',['Fermuarlı','Zip-up'],['Fermuarsız','Pullover']],
  leg:['Paça','Leg',['Düz','Straight'],['Dar','Tapered'],['Lastikli','Cuffed']],
  material:['Malzeme','Material',['Deri','Leather'],['Süet','Suede'],['Tekstil','Textile'],['Sentetik','Synthetic']],
  reflect:['Reflektör','Reflective strips',['Reflektörlü','Reflective'],['Reflektörsüz','Non-reflective']],
  safety:['Koruma','Protection',['Çelik burun','Steel toe'],['Kompozit burun','Composite toe']],
  water:['Su koruması','Water protection',['Su geçirmez','Waterproof'],['Su itici','Water repellent']]
 };
 function options(id,type){
  if([4,5,25,67].includes(id))return ['neck','sleeves'];
  if([2,26,37].includes(id))return ['lining','hood','water'];
  if([30,95,96].includes(id))return ['sock','multipack'];
  if([78,79,80,81,84].includes(id))return ['multipack'];
  if([8,43,76].includes(id))return ['collar','sleeves'];
  if([6,68,69].includes(id))return ['hood','zip'];
  if(type==='shoe')return id===44||id===45?['material','sole','safety','water']:['material','sole'];
  if(type==='pants')return [32,33,34].includes(id)?['leg','reflect']:['leg'];
  if([35,36,37,38,39].includes(id))return ['reflect','water'];
  if(id===40||id===41)return ['hood','water'];
  if(id===90)return ['material'];
  return [];
 }
 function parseChoices(text){
  const choices={};
  for(const value of (text||'').split(' / ')){
   for(const [key,[tr,en,...opts]] of Object.entries(optionSets)){
    const opt=opts.find(o=>tr+': '+o[0]===value);if(opt)choices[key]=opt[0];
   }
  }
  return choices;
 }
 function describe(values,translated=false){
  return Object.entries(optionSets).flatMap(([key,[tr,en,...opts]])=>{
   const opt=opts.find(o=>values[key]===o[0]);if(!opt)return [];
   return [(translated?t(tr,en):tr)+': '+(translated?t(...opt):opt[0])];
  }).join(' / ');
 }
 function infer(name){
  const s=terms(name),tone=scanColor(s);
  const fit=[[/\b(oversize[d]?|bol kalip)\b/,'Oversize'],[/\b(slim( fit)?|dar kalip)\b/,'Slim Fit'],[/\b(regular( fit)?|normal kalip)\b/,'Regular Fit'],[/\b(relaxed( fit)?|rahat kalip)\b/,'Relaxed Fit']].find(([re])=>re.test(s))?.[1];
  const opts={};
  if(/\b(hoodie|hooded|kapusonlu)\b/.test(s))opts.hood='Kapüşonlu';
  if(/\b(fermuarli|zip|zipped)\b/.test(s))opts.zip='Fermuarlı';
  if(/\b(kisa kollu|short sleeves?)\b/.test(s))opts.sleeves='Kısa';
  if(/\b(uzun kollu|long sleeves?)\b/.test(s))opts.sleeves='Uzun';
  if(/\b(reflektorlu|reflective)\b/.test(s))opts.reflect='Reflektörlü';
  if(/\b(deri|leather)\b/.test(s))opts.material='Deri';
  const fabric=[['Pamuk','Cotton'],['Keten','Linen'],['Yün','Wool'],['Polyester','Polyester']].find(row=>row.some(v=>(' '+s+' ').includes(' '+clean(v)+' ')));
  return {color:tone?t(...tone):'',wear_fit:fit||'',specs:fabric?t(...fabric):'',opts};
 }
 const named=(list,value)=>list.find(([name])=>name===value);
 const local=(list,value)=>{const pair=list.find(([tr,en])=>value===tr||value===en);return pair?t(...pair):value};
 // IDs are the zero-based WebP filenames. Test compound terms before generic types.
 const corrections={
  ayakabi:'ayakkabi',ayakabisi:'ayakkabisi',ayakkbi:'ayakkabi',ayakkab:'ayakkabi',ayakkkabi:'ayakkabi',
  pantoln:'pantolon',pantalon:'pantolon',pantlan:'pantolon',pantlon:'pantolon',pantlonu:'pantolonu',pantolnu:'pantolonu',pantalonu:'pantolonu',
  esortman:'esofman',esofmon:'esofman',esofmani:'esofman',esofmanalti:'esofman alti',
  tshrt:'tshirt',tisrt:'tisort',tshort:'tshirt',tisortum:'tisort',tisortsu:'tisort',
  kapsonlu:'kapusonlu',kapson:'kapusonlu',kapuson:'kapusonlu',swetshirt:'sweatshirt',sweatshirtu:'sweatshirt',sutyeni:'sutyen',sutyenler:'sutyen',sutyenim:'sutyen',
  baksir:'boxer',baksor:'boxer',bokser:'boxer',boxser:'boxer',isbotu:'is botu',gogle:'goggles',boxershort:'boxer',sweatpant:'sweatpants',pantalonun:'pantolon',kullot:'kulot',kulod:'kulot',
  reflektor:'reflektorlu',reflektorli:'reflektorlu',reflektorluu:'reflektorlu',
  isayakkabisi:'is ayakkabisi',ispantolonu:'is pantolonu',celikburunlu:'celik burunlu',
  iccamasiri:'ic camasiri',icgiyim:'ic giyim',yagmurlk:'yagmurluk',eldivn:'eldiven',
  cekt:'ceket',gozlukleri:'gozluk',corabi:'corap',gomlegi:'gomlek'
 };
 function terms(s){
  return clean(s).split(' ').map(k=>Object.hasOwn(corrections,k)?corrections[k]:k).join(' ')
   .replace(/\bayak kabi/g,'ayakkabi').replace(/\bt (?:shirt|sort)\b/g,'tshirt')
   .replace(/\b(?:t shirts|tee shirt)\b/g,'tshirt').replace(/\bsweat shirt\b/g,'sweatshirt')
   .replace(/\bya[g]?mur luk\b/g,'yagmurluk').replace(/\bworkwear\b/g,'work');
 }
 function classify(text,who='',color=''){
  const s=terms(text);
  if(!s||/\b(kilif\w*|telefon|phone|screen|bagci[kg]\w*|boyasi|polish|shoe lace\w*|insole\w*|tabanlik\w*|tamir|yedek parca|saat kayisi|watch strap|shoe care|parfum|deodorant)\b/.test(s))return null;
  const has=re=>re.test(s);
  const tint=clean(color)||s,black=/\b(siyah|black)\b/.test(tint),brown=/\b(kahverengi|kahve|brown|taba|tan|cognac|konyak)\b/.test(tint);
  const woman=who&&who!=='Unisex'?['Kadın','Kız çocuk'].includes(who):has(/\b(kadin|bayan|kiz|ladies|women\w*|female|girl\w*)\b/);
  const junior=who?/çocuk|Bebek/.test(who):has(/\b(cocuk|bebek|baby|kid\w*|child\w*|boy\w*|girl\w*)\b/);
  const work=has(/\b(is|isci|santiye|mesai|atolye|guvenlik|emniyet|koruyucu|mesleki|endustriyel|celik (?:burun\w*|uc\w*)|kompozit burun\w*|safety|industrial|protective|steel toe\w*|composite toe|s[123][lps]?|work|jobsite|ppe)\b/);
  const hi=has(/\b(reflektor\w*|yansitici|fosforlu|reflective|hi vis|high visibility|ikaz)\b/);
  const rain=has(/\b(yagmurluk\w*|yagmurlug\w*|raincoat|rainwear|rain suit|rain jacket|rain coat)\b/);
  const insulated=has(/\b(termal|thermal|base layer|iclik\w*|iclig\w*|long johns)\b/);
  const winter=has(/\b(kislik|kar|kisin|winter|snow|insulated|su gecirmez|waterproof)\b/);
  const leather=has(/\b(deri|leather)\b/),hike=has(/\b(outdoor|trekking|doga|dag|yuruyus|hiking|hike|trail|mountain)\b/);
  const zipped=has(/\b(fermuarli|fermuar|zip\w*)\b/);
  const weld=has(/\b(kaynak\w*|weld\w*)\b/);
  const set=has(/\b(takim\w*|set|alt ust|ust alt|suit|two piece)\b/);
  const bottom=has(/\b(alt|alti|bottom\w*|tayt|leggings|pants|long johns)\b/);
  if(weld&&has(/\b(onluk\w*|onlugu|apron)\b/))return 42;
  if(has(/\b(eldiven\w*|glove\w*)\b/))return weld?48:work||has(/\b(nitril|nitrile|montaj)\b/)?47:94;
  if(has(/\b(gozluk\w*|gozlug\w*|goggles?|glasses|eyewear)\b/)&&(work||weld||has(/\bgoggles?\b/)))return 49;
  if(weld&&has(/\b(maske\w*|helmet|mask|shield|baslik)\b/))return 53;
  if(has(/\b(baret\w*|hard ?hat|safety helmet|construction helmet)\b/))return 50;
  if(has(/\b(ear ?muffs?|noise protection headphones|ear defenders|hearing protection)\b/)||has(/\b(kulaklik\w*|kulakligi|kulak koruyucu\w*)\b/)&&has(/\b(gurultu|koruyucu\w*|is|ses onleyici)\b/))return 51;
  if(has(/\b(respirator\w*|gas mask|filter mask|dust mask|half face mask)\b/)||has(/\bmaske\w*\b/)&&has(/\b(filtre\w*|toz|gaz|solunum|ffp\w*|is)\b/))return 52;
  if(has(/\b(cizme\w*|wellies|wellington\w*|rain boots?|rubber (?:work )?boots?)\b/))return work||has(/\b(lastik|pvc|kaucuk|su gecirmez|yagmur|rubber|rain|wellies|wellington\w*)\b/)?46:65;
  if(has(/\b(bot|botu|botlar\w*|boots?)\b/))return work?45:hike?59:winter?60:woman&&has(/\b(tall|knee high|uzun)\b/)?65:13;
  if(has(/\b(crocs?|clogs?|sabo\w*)\b/))return 63;
  if(has(/\b(terlik\w*|terlig\w*|slides?|slippers?|flip flops?)\b/))return has(/\b(ev|house|home|indoor|pelus|slippers?)\b/)?62:has(/\b(dus|havuz|banyo|shower|pool)\b/)||black?61:29;
  if(has(/\b(ayakkabi\w*|sneakers?|trainers?|shoes?|loafer\w*|oxford\w*|kundura|mokasen|stiletto|pumps?|heels?|footwear)\b/)){
   if(work)return 44;
   if(has(/\b(topuklu|stiletto|pumps?|heels?)\b/))return 64;
   if(has(/\b(loafer\w*|mokasen|lofer)\b/))return 56;
   if(hike)return 58;
   if(junior)return 27;
   if(leather&&has(/\b(gunluk|casual|sneakers?|spor|trainers?)\b/))return 57;
   if(leather||has(/\b(klasik|classic|formal|oxford\w*|dress shoes?|kundura)\b/))return brown?55:54;
   return black?28:12;
  }
  if(has(/\b(corap\w*|corab\w*|socks?)\b/))return insulated||winter||has(/\b(yun|wool)\b/)?95:black||has(/\b(pack|paketi|set)\b/)?96:30;
  if(has(/\b(pijama\w*|pyjama\w*|pajama\w*|sleepwear)\b/))return woman?89:88;
  if(insulated){
   if(set)return 85;
   if(bottom)return 86;
   if(has(/\b(ust|ustu|top|shirt|tisort|tshirt|undershirt)\b/))return 87;
   if(!has(/\b(mont\w*|ceket\w*|pantolon\w*|termos|termometre|kamera|macun|yazici)\b/))return 85;
  }
  if(has(/\b(sutyen\w*|bra|bras|bralet\w*|bustiyer)\b/))return has(/\b(spor\w*|sport\w*|fitness|yoga)\b/)?83:82;
  if(has(/\b(atlet\w*|camisole|cami|tank top|undershirt\w*|singlet)\b/))return woman||has(/\b(camisole|cami)\b/)?84:80;
  if(has(/\b(boxer\w*|baksir\w*|boxer briefs)\b/))return 78;
  if(has(/\b(panties|panty|knickers|kulot\w*|slip|briefs?)\b/))return woman||has(/\b(panties|panty|knickers)\b/)?81:79;
  if(has(/\b(ic camasir\w*|ic giyim|underwear|lingerie)\b/))return woman||has(/\blingerie\b/)?81:78;
  if(has(/\b(kartlik\w*|kartlig\w*|card ?holder|card wallet|card case)\b/))return 92;
  if(has(/\b(cuzdan\w*|wallet\w*)\b/))return 91;
  if(has(/\b(kemer\w*|belt)\b/))return 90;
  if(has(/\b(kol saati|kol saat|wrist ?watch|analog watch|classic watch|steel watch)\b/)||s==='watch'||s==='saat')return 93;
  if(has(/\b(valiz\w*|bavul\w*|suitcase\w*|luggage|trolley case|carry on)\b/))return 99;
  if(has(/\b(canta\w*|bags?|duffel|duffle|crossbody)\b/)){
   if(has(/\b(sirt|backpack)\b/))return null;
   if(has(/\b(omuz|capraz|postaci|shoulder|crossbody|messenger)\b/))return 97;
   if(has(/\b(spor|gym|duffel|duffle|seyahat|travel|sport\w*|fitness)\b/))return 98;
  }
  if(has(/\b(gunes gozlugu|sunglasses|sirt cantasi|backpack)\b/))return null;
  if(rain)return set?41:40;
  if(has(/\b(yelek\w*|yeleg\w*|vest\w*|waistcoat)\b/))return hi||has(/\b(sari|yellow|safety)\b/)?39:38;
  if(has(/\b(tulum\w*|coveralls?|boiler ?suit|overalls?|romper|onesie|zibin)\b/)){
   if(junior||has(/\b(romper|onesie|zibin)\b/))return 24;
   return hi||/\b(turuncu|orange)\b/.test(tint)?36:35;
  }
  if(has(/\b(esofman\w*|tracksuit\w*|track suit|joggers?|sweatpants|track pants)\b/))return (bottom&&!set)||has(/\b(joggers?|sweatpants)\b/)?73:72;
  if(has(/\b(polar\w*|fleece)\b/))return 70;
  if(has(/\b(ruzgarlik\w*|ruzgarlig\w*|windbreaker|wind jacket|windcheater)\b/))return 71;
  if(has(/\b(ceket\w*|jacket\w*|mont\w*|blazer|puffer|parka)\b/)){
   if(work||hi)return 37;
   if(leather)return brown?1:woman?16:0;
   if(has(/\b(kot|denim|jean)\b/))return 17;
   return has(/\b(mont\w*|puffer|parka)\b/)?junior?26:2:18;
  }
  if(has(/\b(trenckot|trenchcoat|trench coat)\b/))return 3;
  if(has(/\b(kaban\w*|palto|overcoat|wool coat)\b/))return 19;
  if(has(/\b(takim elbise\w*|business suit|formal suit|two piece suit)\b/)||s==='suit'||has(/\b(mens suit|men s suit|two piece business suit)\b/))return 77;
  if(has(/\b(pantolon\w*|kot|jeans?|trousers?|pants|chino)\b/)){
   const cargo=has(/\b(kargo|cargo|cok cepli|multi pocket)\b/);
   if(hi)return 33;
   if(work)return cargo?34:32;
   if(cargo)return 74;
   if(has(/\b(keten|linen)\b/))return 75;
   return has(/\b(kot|jeans?|denim)\b/)?9:10;
  }
  if(has(/\b(sweatshirt\w*|sweat|hoodie|hooded sweatshirt|kapusonlu)\b/))return zipped?69:has(/\b(hoodie|kapusonlu|hooded)\b/)?6:68;
  if(has(/\bpolo\b/)&&!has(/\b(parfum|belts?|canta|saat|gozluk)\b/))return 66;
  if(has(/\b(tshirt\w*|tisort\w*|tee)\b/))return has(/\b(uzun kol\w*|long sleeve\w*)\b/)?67:junior?25:black?5:4;
  if(has(/\b(gomlek\w*|gomleg\w*|shirt\w*)\b/)){
   if(has(/\b(kaptan|zabit\w*|denizci|uniform\w*|officer\w*|captain\w*|epaulet\w*)\b/))return 43;
   return has(/\b(ekose|oduncu|plaid|flannel|checked|checkered)\b/)?76:8;
  }
  if(has(/\b(kazak\w*|sweater|triko|jumper)\b/))return 7;
  if(has(/\b(sort|shorts)\b/))return 11;
  if(has(/\b(sapka\w*|cap)\b/))return 14;
  if(has(/\b(bere|beanie)\b/))return 15;
  if(has(/\b(elbise\w*|dress)\b/))return 20;
  if(has(/\b(etek\w*|skirt)\b/))return 21;
  if(has(/\b(bluz|blouse)\b/))return 22;
  if(has(/\b(tayt|leggings)\b/))return 23;
  if(has(/\b(atki|scarf)\b/))return 31;
  return null;
 }


 function categoryFor(name){
  const id=classify(name);
  const profile=matchProduct(name);
  if(profile&&(id==null||profile.cat===3||profile.id==='e5'&&clean(name).includes('kulaklik')||profile.id==='e8'||profile.id==='o16'))return profile.cat;
  if(id==null)return -1;
  if(id>=49&&id<=53)return 3;
  if(id===93)return 0;
  return 1;
 }
 function kind(name){
  const id=classify(name);
  if(id!=null){
   if([12,13,27,28,29,44,45,46].includes(id)||(id>=54&&id<=65))return 'shoe';
   if([9,10,32,33,34,74,75].includes(id))return 'pants';
   if([14,15].includes(id))return 'hat';
   if([30,47,48,90,94,95,96].includes(id))return 'other';
   if([31,42,49,50,51,52,53,91,92,93,97,98,99].includes(id))return 'accessory';
   if(id===82)return 'bra';
   if(id>=78&&id<=89)return 'underwear';
   return 'top';
  }
  const s=clean(name);
  if(/\b(gozluk|canta|sirt cantasi|sunglasses|backpack|bag|handbag|cuzdan|wallet|scarf|atki|sal|esarp|boyunluk)\b/.test(s))return 'accessory';
  if(/\b(sandalet\w*|krampon|sandals?)\b/.test(s))return 'shoe';
  if(/\b(hat|cap|beanie)\b/.test(s))return 'hat';
  if(/\b(kar maskesi|balaclava|kravat|tie)\b/.test(s))return 'other';
  return 'top';
 }
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(i+a));
 function guide(name,who){
  const type=kind(name),baby=who==='Bebek',kid=/çocuk$/.test(who),junior=kid||baby;
  const months=['0–3','3–6','6–9','9–12','12–18','18–24'].map(x=>x+t(' ay',' mo'));
  const years=['2–3','4–5','6–7','8–9','10–11','12–13','14–15'].map(x=>x+t(' yaş',' yr'));
  const age=junior?[...months,...years]:years;
  const sizes=classify(name)===90?['80','85','90','95','100','105','110','115'].map(x=>x+' cm'):type==='accessory'||type==='bra'?[]:type==='shoe'?(junior?range(16,35):range(35,48)):
   type==='hat'?[t('Standart','One size'),'S','M','L','XL']:junior?age:
   type==='pants'||type==='other'?[]:['XS','S','M','L','XL','XXL','3XL','4XL'];
  return {type,sizes,pants:type==='pants',fit:!baby&&!!clean(name)&&['top','pants'].includes(type),fabric:!['shoe','accessory'].includes(type)};
 }
 // Human-readable, version-compatible storage for request_items.specs and extra product notes.
 function decode(s){
  const opts=/\nTercihler: ([^\n]+)$/.exec(s||'');
  const extra=opts&&describe(parseChoices(opts[1]))===opts[1]?opts[1]:'';
  if(extra)s=s.slice(0,opts.index);
  const match=/^Kim için: ([^\n]+)(?:\nKalıp: ([^\n]+))?(?:\nKumaş: ([\s\S]*))?$/.exec(s||'');
  if(!match||!named(groups,match[1])||(match[2]&&!named(fits,match[2])))return {audience:'',fit:'',fabric:s||''};
  return {audience:match[1],fit:match[2]||'',fabric:match[3]||'',extra};
 }
 function encode(audience,fit,fabric,extra='',preview=false){
  if(!named(groups,audience))throw Error(t('Ürünün kim için olduğunu seç.','Choose who the item is for.'));
  const value=['Kim için: '+audience,named(fits,fit)&&'Kalıp: '+fit,fabric&&'Kumaş: '+fabric,extra&&'Tercihler: '+extra].filter(Boolean).join('\n');
  if(!preview&&value.length>1000)throw Error(t('Kumaş tercihini biraz kısalt.','Shorten the fabric preference.'));
  return value;
 }
 function parseNote(note){
  const values={},keys={'Kategori':'category','Marka':'brand','Model':'model','Beden':'size','Renk':'color','Özellikler':'specs','Paket':'package_preference','Açıklama':'description'};
  let current='';
  for(const part of String(note||'').split(' · ')){
   const pos=part.indexOf(': '),key=pos>0&&Object.hasOwn(keys,part.slice(0,pos))?keys[part.slice(0,pos)]:'';
   if(key&&current!=='description'&&!(key in values)){current=key;values[key]=part.slice(pos+2)}
   else if(current)values[current]+=' · '+part;
  }
  return values.category?values:{description:note};
 }
 function normalize(item){
  if(item.category==='Ek ürün'&&!item.specs&&/^Kategori: (?:Giyim|Elektronik|Teknik Malzemeler|Diğer|Kişisel İhtiyaçlar|Yiyecek ve İçecek)(?: · |$)/.test(item.description||''))return {...item,...parseNote(item.description)};
  return item;
 }
 function data(item){return item.category==='Giyim'?decode(item.specs):{audience:'',fit:'',fabric:''}}
 function rows(it){
  const item=normalize(it),{audience,fit,fabric}=data(item);
  const other=unpackOther(item);
  return [[t('Kim için','For'),local(groups,audience)],[t('Marka','Brand'),item.brand],['Model',item.model],
    [t('Beden','Size'),item.size?.replace(/ (ay|mo)$/,t(' ay',' mo')).replace(/ (yaş|yr)$/,t(' yaş',' yr')).replace(/^(Standart|One size)$/,t('Standart','One size'))],
    [t('Renk','Colour'),local(colors,item.color)],[t('Kalıp','Fit'),fit],
    item.category==='Giyim'?[t('Kumaş','Fabric'),fabric]:[t('Özellikler','Specifications'),other.text],[t('Tercihler','Preferences'),item.category==='Giyim'?describe(parseChoices(data(item).extra),true):describeOther(other.values,true)],[t('Alerjen notu','Allergen note'),other.allergy]];
 }
 function query(it,full=false){
  const item=normalize(it),{audience,fit,fabric}=data(item);
  const fields=item.category==='Giyim'?[item.brand,audience,local(colors,item.color),fit,item.product_name,item.model,full&&item.size,full&&fabric,full&&data(item).extra]:
   [item.product_name,item.brand,item.model,item.color,full&&item.package_preference,full&&describeOther(unpackOther(item).values)];
  return [...new Set(fields.filter(Boolean))].join(' ').replace(/\s+/g,' ').trim().slice(0,250);
 }
 const input=(form,name)=>form.elements.namedItem(name);
 function pack(form){
  const who=input(form,'wear_audience').value,mode=guide(input(form,'product_name').value,who);
  return encode(who,mode.fit&&input(form,'wear_fit').value,mode.fabric&&input(form,'specs').value.trim(),input(form,'wear_options').value);
 }
 function restore(form,item){
  if(item.category!=='Giyim')return restoreOther(form,item);
  const {audience,fit,fabric}=data(item);
  input(form,'wear_audience').value=audience;input(form,'wear_fit').value=fit;input(form,'specs').value=fabric;
  input(form,'wear_options').value=data(item).extra||'';
  input(form,'wear_locks').value=['color','wear_fit','specs',...Object.keys(optionSets)].join(' ');
 }
 function markup(){
  return `<div class="ps-field ps-wide pw-group" data-no-translate>
    <input type="hidden" name="wear_audience">
    <div class="pw-title" id="pw-who"></div>
    <div class="pw-picks pw-who" role="group" aria-labelledby="pw-who" aria-describedby="pw-help pw-result pw-error"></div>
    <small id="pw-help" class="pw-help"></small><div id="pw-result" class="pw-result" role="status" aria-live="polite"></div><small role="alert" id="pw-error" hidden></small></div>`;
 }
 function validate(form){
  const field=input(form,'wear_audience');
  if(!field||named(groups,field.value))return true;
  const error=form.querySelector('#pw-error'),group=form.querySelector('.pw-who');
  error.textContent=t('Devam etmek için ürünü kimin kullanacağını seç.','Choose who this item is for to continue.');
  error.hidden=false;group.setAttribute('aria-invalid','true');
  group.querySelector('button').focus({preventScroll:true});group.scrollIntoView({block:'center'});return false;
 }
 function paint(root,html,key){
  if(root.dataset.pwKey!==key){root.innerHTML=html;root.dataset.pwKey=key}
 }
 function press(root,selector,selected){
  for(const button of root.querySelectorAll(selector)){
   const state=String(selected(button));
   if(button.getAttribute('aria-pressed')!==state)button.setAttribute('aria-pressed',state);
  }
 }
 // Names and labels are local. A customer's text never becomes markup or a remote query.
 const departments=['Elektronik','Giyim','Kişisel İhtiyaçlar','Teknik Malzemeler','Yiyecek ve İçecek','Diğer'];
 const departmentEN=['Electronics','Clothing','Personal care','Tools & equipment','Food & drink','Other'];
 const profiles=[
  {"id":"e0","cat":0,"names":["telefon","iphone","smartphone","phone","cep telefonu","galaxy","akıllı telefon","mobile phone"],"keys":["storage","sim","warranty"],"en":"Phone"},
  {"id":"e1","cat":0,"names":["tablet","ipad"],"keys":["storage","network"],"en":"Tablet"},
  {"id":"e2","cat":0,"names":["laptop","macbook","dizüstü","dizüstü bilgisayar","notebook pc","bilgisayar"],"keys":["cpu","ram","disk"],"en":"Laptop"},
  {"id":"e3","cat":0,"names":["monitör","monitor","ekran"],"keys":["screen","resolution","refresh"],"en":"Monitor"},
  {"id":"e4","cat":0,"names":["projeksiyon","projektör","projector","mini projeksiyon"],"keys":["resolution","network"],"en":"Projector"},
  {"id":"e5","cat":0,"names":["kulaklık","headphones","kulak üstü kulaklık","headset","kulakliklar"],"keys":["ear","wireless","anc","mic"],"en":"Headphone"},
  {"id":"e6","cat":0,"names":["kulak içi kulaklık","earbuds","airpods","in ear headphones"],"keys":["wireless","anc","mic"],"en":"Earbud"},
  {"id":"e7","cat":0,"names":["hoparlör","speaker","bluetooth hoparlör"],"keys":["wireless","power"],"en":"Speaker"},
  {"id":"e8","cat":0,"names":["akıllı saat","smartwatch","smart watch","apple watch"],"keys":["network"],"en":"Smartwatch"},
  {"id":"e9","cat":0,"names":["oyun kolu","gamepad","game controller","joystick"],"keys":["platform","wireless"],"en":"Controller"},
  {"id":"e10","cat":0,"names":["powerbank","power bank","taşınabilir şarj cihazı"],"keys":["battery","power","plug"],"en":"Power bank"},
  {"id":"e11","cat":0,"names":["şarj kablosu","usb kablo","charging cable","usb cable","type c kablo","usb c kablo"],"keys":["plug","length","power"],"en":"Cable"},
  {"id":"e12","cat":0,"names":["şarj aleti","şarj adaptörü","charger","adaptör","adapter"],"keys":["power","plug"],"en":"Charger"},
  {"id":"e13","cat":0,"names":["usb hub","usb çoklayıcı","usb çoğaltıcı"],"keys":["plug","ports"],"en":"USB hub"},
  {"id":"e14","cat":0,"names":["ssd","harici disk","external drive","hard disk","hdd"],"keys":["disk","plug"],"en":"Drive"},
  {"id":"e15","cat":0,"names":["fotoğraf makinesi","kamera","camera"],"keys":["resolution"],"en":"Camera"},
  {"id":"e16","cat":0,"names":["aksiyon kamerası","action camera","gopro"],"keys":["resolution"],"en":"Action camera"},
  {"id":"e17","cat":0,"names":["webcam","web kamerası"],"keys":["resolution","mic"],"en":"Webcam"},
  {"id":"e18","cat":0,"names":["mouse","fare"],"keys":["wireless"],"en":"Mouse"},
  {"id":"e19","cat":0,"names":["klavye","keyboard"],"keys":["wireless","layout"],"en":"Keyboard"},
  {"id":"e20","cat":0,"names":["router","modem","yönlendirici"],"keys":["network"],"en":"Router"},
  {"id":"e21","cat":0,"names":["hdmi kablo","hdmi kablosu","hdmi cable","hdmi"],"keys":["length","resolution"],"en":"HDMI"},
  {"id":"e22","cat":0,"names":["usb bellek","flash bellek","flash drive","usb stick"],"keys":["storage","plug"],"en":"Flash drive"},
  {"id":"e23","cat":0,"names":["hafıza kartı","sd kart","micro sd","microsd","memory card","sd card"],"keys":["storage"],"en":"Memory card"},
  {"id":"e24","cat":0,"names":["telsiz","walkie talkie","el telsizi"],"keys":["band"],"en":"Radio"},
  {"id":"p0","cat":2,"names":["parfüm","perfume","cologne"],"keys":["scent","smell","volume"],"en":"Perfume"},
  {"id":"p1","cat":2,"names":["şampuan","shampoo"],"keys":["hair","volume","formula"],"en":"Shampoo"},
  {"id":"p2","cat":2,"names":["diş macunu","toothpaste"],"keys":["care","aroma","weight"],"en":"Toothpaste"},
  {"id":"p3","cat":2,"names":["deodorant","deodorant sprey"],"keys":["deo","smell","volume"],"en":"Deodorant"},
  {"id":"p4","cat":2,"names":["güneş kremi","sunscreen","sun cream"],"keys":["spf","skin","volume"],"en":"Sunscreen"},
  {"id":"p5","cat":2,"names":["tıraş makinesi","traş makinesi","shaver"],"keys":["usage","charge"],"en":"Shaver"},
  {"id":"p6","cat":2,"names":["tıraş bıçağı","razor"],"keys":["pack"],"en":"Razor"},
  {"id":"p7","cat":2,"names":["diş fırçası","toothbrush"],"keys":["bristle","pack"],"en":"Toothbrush"},
  {"id":"p8","cat":2,"names":["elektrikli diş fırçası","electric toothbrush","şarjlı diş fırçası"],"keys":["bristle","charge"],"en":"Electric toothbrush"},
  {"id":"p9","cat":2,"names":["ağız gargarası","gargara","mouthwash"],"keys":["aroma","volume"],"en":"Mouthwash"},
  {"id":"p10","cat":2,"names":["duş jeli","shower gel"],"keys":["smell","volume"],"en":"Shower gel"},
  {"id":"p11","cat":2,"names":["sabun","soap"],"keys":["smell","weight"],"en":"Soap"},
  {"id":"p12","cat":2,"names":["yüz kremi","face cream","nemlendirici"],"keys":["skin","volume"],"en":"Face cream"},
  {"id":"p13","cat":2,"names":["el kremi","hand cream"],"keys":["skin","volume"],"en":"Hand cream"},
  {"id":"p14","cat":2,"names":["roll on","rollon"],"keys":["smell","volume"],"en":"Roll-on"},
  {"id":"p15","cat":2,"names":["havlu","towel"],"keys":["fibre"],"en":"Towel"},
  {"id":"p16","cat":2,"names":["termos","thermos","flask"],"keys":["volume","body"],"en":"Flask"},
  {"id":"p17","cat":2,"names":["tarak","saç fırçası","hairbrush","comb"],"keys":["hair"],"en":"Comb"},
  {"id":"p18","cat":2,"names":["bakım çantası","toiletry bag","toiletries bag"],"keys":["fibre"],"en":"Toiletry bag"},
  {"id":"p19","cat":2,"names":["saç kurutma makinesi","hair dryer","fön makinesi"],"keys":["voltage"],"en":"Hair dryer"},
  {"id":"p20","cat":2,"names":["tıraş köpüğü","shaving foam"],"keys":["skin","volume"],"en":"Shaving foam"},
  {"id":"p21","cat":2,"names":["saç kesme makinesi","hair clipper","trimmer"],"keys":["usage","charge"],"en":"Hair clipper"},
  {"id":"p22","cat":2,"names":["ıslak mendil","wet wipes"],"keys":["pack","formula"],"en":"Wet wipe"},
  {"id":"p23","cat":2,"names":["mendil","tissue","tissues"],"keys":["pack"],"en":"Tissue"},
  {"id":"p24","cat":2,"names":["tırnak makası","nail clipper"],"keys":["pack"],"en":"Nail clipper"},
  {"id":"t0","cat":3,"names":["matkap","drill","vidalama","cordless drill","şarjlı matkap"],"keys":["source","voltage","chuck"],"en":"Drill"},
  {"id":"t1","cat":3,"names":["anahtar takımı","anahtar seti","wrench set","spanner set"],"keys":["unit","pieces"],"en":"Wrench set"},
  {"id":"t2","cat":3,"names":["multimetre","multimeter","multimetre cihazı","voltmetre"],"keys":["meter"],"en":"Multimeter"},
  {"id":"t3","cat":3,"names":["kumpas","caliper","calipers"],"keys":["reach","meter"],"en":"Caliper"},
  {"id":"t4","cat":3,"names":["el feneri","fener","flashlight","torch"],"keys":["lumens","source"],"en":"Flashlight"},
  {"id":"t5","cat":3,"names":["kaynak maskesi","welding mask","welding helmet"],"keys":["dimming"],"en":"Welding mask"},
  {"id":"t6","cat":3,"names":["baret","hard hat","hardhat"],"keys":["chin"],"en":"Hard hat"},
  {"id":"t7","cat":3,"names":["iş eldiveni","koruyucu eldiven","work gloves","safety gloves"],"keys":["glove","coating"],"en":"Glove"},
  {"id":"t8","cat":3,"names":["halat","rope","palamar halatı"],"keys":["thick","ropeLength","ropeType"],"en":"Rope"},
  {"id":"t9","cat":3,"names":["iş gözlüğü","koruyucu gözlük","safety goggles","safety glasses"],"keys":["lens"],"en":"Goggles"},
  {"id":"t10","cat":3,"names":["tornavida","screwdriver"],"keys":["tip"],"en":"Screwdriver"},
  {"id":"t11","cat":3,"names":["pense","pliers"],"keys":["toolLength"],"en":"Pliers"},
  {"id":"t12","cat":3,"names":["ingiliz anahtarı","ayarlı anahtar","adjustable wrench"],"keys":["toolLength"],"en":"Adjustable wrench"},
  {"id":"t13","cat":3,"names":["çekiç","hammer"],"keys":["weight"],"en":"Hammer"},
  {"id":"t14","cat":3,"names":["lokma takımı","lokma anahtar takımı","socket set","socket wrench set"],"keys":["unit","pieces"],"en":"Socket set"},
  {"id":"t15","cat":3,"names":["şerit metre","tape measure","mezura"],"keys":["ropeLength"],"en":"Tape measure"},
  {"id":"t16","cat":3,"names":["alet çantası","toolbox","tool box"],"keys":["body"],"en":"Toolbox"},
  {"id":"t17","cat":3,"names":["taşlama makinesi","angle grinder","spiral taşlama"],"keys":["source","voltage"],"en":"Angle grinder"},
  {"id":"t18","cat":3,"names":["su terazisi","spirit level"],"keys":["toolLength"],"en":"Spirit level"},
  {"id":"t19","cat":3,"names":["alyan takımı","alyan seti","allen key set"],"keys":["unit","pieces"],"en":"Allen keys"},
  {"id":"t20","cat":3,"names":["karabina","carabiner"],"keys":["body"],"en":"Carabiner"},
  {"id":"t21","cat":3,"names":["kafa feneri","headlamp"],"keys":["lumens","source"],"en":"Headlamp"},
  {"id":"t22","cat":3,"names":["kulak koruyucu","kulak tıkacı kulaklık","ear defenders","gürültü önleyici kulaklık"],"keys":["ear"],"en":"Ear protection"},
  {"id":"t23","cat":3,"names":["elektrik kablosu","electric cable"],"keys":["ropeLength"],"en":"Electrical cable"},
  {"id":"t24","cat":3,"names":["cıvata","civata","somun","bolt","nuts and bolts"],"keys":["unit","pack"],"en":"Fastener"},
  {"id":"f0","cat":4,"names":["kahve","coffee","filtre kahve","türk kahvesi","espresso","çekirdek kahve","kahvesi"],"keys":["coffee","grind","roast"],"en":"Coffee"},
  {"id":"f1","cat":4,"names":["çay","tea","siyah çay","yeşil çay","çayı"],"keys":["tea","teaPack"],"en":"Tea"},
  {"id":"f2","cat":4,"names":["çikolata","chocolate","çikolatası"],"keys":["choc","flavour"],"en":"Chocolate"},
  {"id":"f3","cat":4,"names":["kuruyemiş","nuts","mixed nuts","kuru yemiş"],"keys":["nut","salt"],"en":"Nut"},
  {"id":"f4","cat":4,"names":["enerji içeceği","energy drink","red bull","monster energy"],"keys":["sugar","flavour"],"en":"Energy drink"},
  {"id":"f5","cat":4,"names":["protein bar","protein çubuğu","protein barı"],"keys":["flavour","sugar"],"en":"Protein bar"},
  {"id":"f6","cat":4,"names":["bisküvi","cookie","biscuits","biscuit","cookies"],"keys":["flavour","sugar"],"en":"Biscuit"},
  {"id":"f7","cat":4,"names":["cips","chips","crisps"],"keys":["snack","salt"],"en":"Crisps"},
  {"id":"f8","cat":4,"names":["su","içme suyu","water","bottled water"],"keys":["bottle"],"en":"Water"},
  {"id":"f9","cat":4,"names":["meyve suyu","juice","portakal suyu"],"keys":["fruit","sugar"],"en":"Juice"},
  {"id":"f10","cat":4,"names":["süt","milk"],"keys":["milk"],"en":"Milk"},
  {"id":"f11","cat":4,"names":["kola","cola","coke","pepsi"],"keys":["sugar","bottle"],"en":"Cola"},
  {"id":"f12","cat":4,"names":["maden suyu","soda","sparkling water"],"keys":["fruit","bottle"],"en":"Sparkling water"},
  {"id":"f13","cat":4,"names":["bal","honey"],"keys":["honey"],"en":"Honey"},
  {"id":"f14","cat":4,"names":["fıstık ezmesi","peanut butter"],"keys":["sugar","salt"],"en":"Peanut butter"},
  {"id":"f15","cat":4,"names":["noodle","noodles","hazır noodle"],"keys":["snack"],"en":"Noodle"},
  {"id":"f16","cat":4,"names":["pirinç","rice"],"keys":["rice"],"en":"Rice"},
  {"id":"f17","cat":4,"names":["makarna","pasta"],"keys":["shape"],"en":"Pasta"},
  {"id":"f18","cat":4,"names":["ton balığı","tuna","tuna balığı"],"keys":["oil"],"en":"Tuna"},
  {"id":"f19","cat":4,"names":["zeytinyağı","olive oil"],"keys":["bottle"],"en":"Olive oil"},
  {"id":"f20","cat":4,"names":["kraker","crackers"],"keys":["salt","snack"],"en":"Cracker"},
  {"id":"f21","cat":4,"names":["kuru kayısı","dried apricots"],"keys":["sugar"],"en":"Apricot"},
  {"id":"f22","cat":4,"names":["yulaf","oats","yulaf ezmesi"],"keys":["flavour"],"en":"Oat"},
  {"id":"f23","cat":4,"names":["antep fıstığı","pistachios"],"keys":["nut","salt"],"en":"Pistachio"},
  {"id":"f24","cat":4,"names":["jelibon","gummy candy","şekerleme"],"keys":["fruit","sugar"],"en":"Candy"},
  {"id":"o0","cat":5,"names":["kitap","book"],"keys":["language","cover"],"en":"Book"},
  {"id":"o1","cat":5,"names":["defter","notebook"],"keys":["paper","lines"],"en":"Notebook"},
  {"id":"o2","cat":5,"names":["kalem","pen"],"keys":["ink"],"en":"Pen"},
  {"id":"o3","cat":5,"names":["kupa","mug","kupa bardak"],"keys":["volume"],"en":"Mug"},
  {"id":"o4","cat":5,"names":["seyahat yastığı","travel pillow","boyun yastığı"],"keys":["fibre"],"en":"Travel pillow"},
  {"id":"o5","cat":5,"names":["şemsiye","umbrella"],"keys":["body"],"en":"Umbrella"},
  {"id":"o6","cat":5,"names":["asma kilit","padlock"],"keys":["lock"],"en":"Padlock"},
  {"id":"o7","cat":5,"names":["satranç","chess"],"keys":["body"],"en":"Chess"},
  {"id":"o8","cat":5,"names":["iskambil","playing cards"],"keys":["pack"],"en":"Playing card"},
  {"id":"o9","cat":5,"names":["futbol topu","soccer ball","football"],"keys":["ball"],"en":"Football"},
  {"id":"o10","cat":5,"names":["vantilatör","fan"],"keys":["source"],"en":"Fan"},
  {"id":"o11","cat":5,"names":["okuma lambası","masa lambası","reading lamp"],"keys":["source"],"en":"Lamp"},
  {"id":"o12","cat":5,"names":["dürbün","binoculars"],"keys":["zoom"],"en":"Binocular"},
  {"id":"o13","cat":5,"names":["pusula","compass"],"keys":["body"],"en":"Compass"},
  {"id":"o14","cat":5,"names":["dürbün çantası","binocular case"],"keys":["fibre"],"en":"Case"},
  {"id":"o15","cat":5,"names":["çalar saat","alarm clock"],"keys":["meter"],"en":"Alarm clock"},
  {"id":"o16","cat":5,"names":["valiz düzenleyici","packing cubes"],"keys":["pieces"],"en":"Packing cube"},
  {"id":"o17","cat":5,"names":["yoga matı","yoga mat"],"keys":["thick"],"en":"Yoga mat"},
  {"id":"o18","cat":5,"names":["direnç bandı","resistance bands"],"keys":["pieces"],"en":"Resistance band"},
  {"id":"o19","cat":5,"names":["el yayı","hand grip strengthener"],"keys":["pieces"],"en":"Hand grip"},
  {"id":"o20","cat":5,"names":["matara","water bottle","suluk"],"keys":["volume","body"],"en":"Bottle"},
  {"id":"o21","cat":5,"names":["dambıl","dumbbell","dumbbells"],"keys":["weight"],"en":"Dumbbell"},
  {"id":"o22","cat":5,"names":["çamaşır torbası","laundry bag"],"keys":["fibre"],"en":"Laundry bag"},
  {"id":"o23","cat":5,"names":["uyku maskesi","sleep mask","eye mask"],"keys":["fibre"],"en":"Sleep mask"},
  {"id":"o24","cat":5,"names":["şişme yatak","air mattress"],"keys":["body"],"en":"Air mattress"}
 ];
 const attributes={
  "storage":[["Depolama","Storage"],["64 GB","64 GB"],["128 GB","128 GB"],["256 GB","256 GB"],["512 GB","512 GB"],["1 TB","1 TB"]],
  "disk":[["Disk","Drive"],["256 GB","256 GB"],["512 GB","512 GB"],["1 TB","1 TB"],["2 TB","2 TB"],["4 TB","4 TB"]],
  "sim":[["SIM","SIM"],["Nano SIM","Nano SIM"],["eSIM","eSIM"],["Çift SIM","Dual SIM"]],
  "warranty":[["Garanti","Warranty"],["Üretici","Manufacturer"],["İthalatçı","Importer"]],
  "network":[["Bağlantı","Connectivity"],["Wi-Fi","Wi-Fi"],["4G","4G"],["5G","5G"]],
  "cpu":[["İşlemci","Processor"],["Intel","Intel"],["AMD","AMD"],["Apple Silicon","Apple Silicon"]],
  "ram":[["RAM","RAM"],["8 GB","8 GB"],["16 GB","16 GB"],["32 GB","32 GB"],["64 GB","64 GB"]],
  "screen":[["Ekran","Screen"],["24″","24″"],["27″","27″"],["32″","32″"]],
  "resolution":[["Çözünürlük","Resolution"],["HD","HD"],["Full HD","Full HD"],["2K","2K"],["4K","4K"]],
  "refresh":[["Yenileme","Refresh rate"],["60 Hz","60 Hz"],["120 Hz","120 Hz"],["144 Hz","144 Hz"],["165 Hz","165 Hz"]],
  "ear":[["Kulaklık tipi","Style"],["Kulak içi","In-ear"],["Kulak üstü","Over-ear"]],
  "wireless":[["Bağlantı","Connection"],["Kablolu","Wired"],["Bluetooth","Bluetooth"],["2.4 GHz","2.4 GHz"]],
  "anc":[["Gürültü engelleme","Noise cancellation"],["Aktif","Active"],["Pasif","Passive"]],
  "mic":[["Mikrofon","Microphone"],["Mikrofonlu","With mic"],["Mikrofonsuz","No mic"]],
  "platform":[["Platform","Platform"],["PC","PC"],["Xbox","Xbox"],["PlayStation","PlayStation"],["Switch","Switch"]],
  "battery":[["Kapasite","Capacity"],["5000 mAh","5000 mAh"],["10000 mAh","10000 mAh"],["20000 mAh","20000 mAh"],["30000 mAh","30000 mAh"]],
  "power":[["Güç","Power"],["15 W","15 W"],["20 W","20 W"],["30 W","30 W"],["45 W","45 W"],["65 W","65 W"],["100 W","100 W"]],
  "plug":[["Uç tipi","Connector"],["USB-C","USB-C"],["USB-A","USB-A"],["Lightning","Lightning"],["Micro USB","Micro USB"]],
  "ports":[["Port sayısı","Ports"],["3","3"],["4","4"],["6","6"],["8","8"]],
  "length":[["Uzunluk","Length"],["0.5 m","0.5 m"],["1 m","1 m"],["2 m","2 m"],["3 m","3 m"],["5 m","5 m"]],
  "layout":[["Tuş düzeni","Layout"],["TR Q","TR Q"],["TR F","TR F"],["US","US"],["UK","UK"]],
  "band":[["Bant","Band"],["VHF","VHF"],["UHF","UHF"]],
  "scent":[["Yoğunluk","Concentration"],["EDP","EDP"],["EDT","EDT"],["Parfum","Parfum"]],
  "smell":[["Koku","Scent"],["Odunsu","Woody"],["Çiçeksi","Floral"],["Ferah","Fresh"],["Kokusuz","Unscented"]],
  "volume":[["Hacim","Volume"],["30 ml","30 ml"],["50 ml","50 ml"],["100 ml","100 ml"],["150 ml","150 ml"],["250 ml","250 ml"],["500 ml","500 ml"],["1 L","1 L"]],
  "hair":[["Saç tipi","Hair type"],["Kuru","Dry"],["Yağlı","Oily"],["Normal","Normal"],["Boyalı","Coloured"]],
  "formula":[["İçerik","Formula"],["Parfümsüz","Fragrance free"],["Alkolsüz","Alcohol free"],["Sülfatsız","Sulphate free"]],
  "care":[["Bakım","Care"],["Hassasiyet","Sensitivity"],["Beyazlatıcı","Whitening"],["Günlük","Daily"]],
  "aroma":[["Aroma","Flavour"],["Nane","Mint"],["Meyve","Fruit"],["Aromasız","Unflavoured"]],
  "weight":[["Ağırlık","Weight"],["50 g","50 g"],["100 g","100 g"],["250 g","250 g"],["500 g","500 g"],["1 kg","1 kg"],["2 kg","2 kg"],["5 kg","5 kg"]],
  "deo":[["Tip","Type"],["Sprey","Spray"],["Roll-on","Roll-on"],["Stick","Stick"]],
  "spf":[["SPF","SPF"],["15","15"],["30","30"],["50","50"],["50+","50+"]],
  "skin":[["Cilt tipi","Skin type"],["Hassas","Sensitive"],["Kuru","Dry"],["Yağlı","Oily"],["Karma","Combination"]],
  "usage":[["Kullanım","Use"],["Kuru","Dry"],["Islak ve kuru","Wet and dry"]],
  "charge":[["Besleme","Power"],["Şarjlı","Rechargeable"],["Pilli","Battery"],["Kablolu","Corded"]],
  "pack":[["Paket içi","Pack size"],["Tekli","Single"],["2'li","Pair"],["3'lü","3 pack"],["6'lı","6 pack"],["12'li","12 pack"]],
  "bristle":[["Sertlik","Firmness"],["Yumuşak","Soft"],["Orta","Medium"],["Sert","Hard"]],
  "fibre":[["Malzeme","Material"],["Pamuk","Cotton"],["Mikrofiber","Microfibre"],["Polyester","Polyester"]],
  "body":[["Malzeme","Material"],["Çelik","Steel"],["Alüminyum","Aluminium"],["Plastik","Plastic"]],
  "source":[["Besleme","Power source"],["Akülü","Rechargeable"],["Pilli","Battery"],["Kablolu","Corded"]],
  "voltage":[["Voltaj","Voltage"],["12 V","12 V"],["18 V","18 V"],["20 V","20 V"],["24 V","24 V"],["110 V","110 V"],["220 V","220 V"]],
  "chuck":[["Mandren","Chuck"],["10 mm","10 mm"],["13 mm","13 mm"],["SDS Plus","SDS Plus"]],
  "unit":[["Ölçü sistemi","Units"],["Metrik","Metric"],["İnç","Imperial"]],
  "pieces":[["Parça sayısı","Pieces"],["3","3"],["5","5"],["6","6"],["8","8"],["10","10"],["12","12"],["24","24"]],
  "meter":[["Gösterge","Display"],["Dijital","Digital"],["Analog","Analogue"]],
  "reach":[["Ölçüm aralığı","Range"],["0–150 mm","0–150 mm"],["0–200 mm","0–200 mm"],["0–300 mm","0–300 mm"]],
  "lumens":[["Işık akısı","Brightness"],["300 lm","300 lm"],["500 lm","500 lm"],["1000 lm","1000 lm"],["2000 lm","2000 lm"]],
  "dimming":[["Kararma","Shade"],["Otomatik","Automatic"],["Sabit","Fixed"]],
  "chin":[["Çene bağı","Chin strap"],["Bağlı","With strap"],["Bağsız","Without strap"]],
  "glove":[["Beden","Size"],["7","7"],["8","8"],["9","9"],["10","10"],["11","11"]],
  "coating":[["Kaplama","Coating"],["Nitril","Nitrile"],["Lateks","Latex"],["PU","PU"]],
  "thick":[["Kalınlık","Thickness"],["6 mm","6 mm"],["8 mm","8 mm"],["10 mm","10 mm"],["12 mm","12 mm"],["16 mm","16 mm"]],
  "ropeLength":[["Uzunluk","Length"],["3 m","3 m"],["5 m","5 m"],["10 m","10 m"],["20 m","20 m"],["50 m","50 m"],["100 m","100 m"]],
  "ropeType":[["Lif","Fibre"],["Polyester","Polyester"],["Poliamid","Polyamide"],["Polipropilen","Polypropylene"]],
  "lens":[["Cam","Lens"],["Şeffaf","Clear"],["Füme","Smoke"]],
  "tip":[["Uç","Tip"],["Düz","Slotted"],["Yıldız","Phillips"],["Torx","Torx"]],
  "toolLength":[["Uzunluk","Length"],["150 mm","150 mm"],["180 mm","180 mm"],["200 mm","200 mm"],["250 mm","250 mm"],["300 mm","300 mm"]],
  "coffee":[["Tür","Type"],["Filtre","Filter"],["Türk kahvesi","Turkish coffee"],["Espresso","Espresso"],["Hazır","Instant"]],
  "grind":[["Öğütme","Grind"],["Çekirdek","Whole bean"],["İnce","Fine"],["Orta","Medium"],["Kalın","Coarse"]],
  "roast":[["Kavurma","Roast"],["Açık","Light"],["Orta","Medium"],["Koyu","Dark"]],
  "tea":[["Tür","Type"],["Siyah çay","Black tea"],["Yeşil çay","Green tea"],["Bitki çayı","Herbal tea"]],
  "teaPack":[["Sunum","Format"],["Poşet","Bags"],["Dökme","Loose leaf"]],
  "choc":[["Çeşit","Type"],["Sütlü","Milk"],["Bitter","Dark"],["Beyaz","White"]],
  "flavour":[["Aroma","Flavour"],["Sade","Plain"],["Vanilya","Vanilla"],["Çikolatalı","Chocolate"],["Fındıklı","Hazelnut"],["Meyveli","Fruit"]],
  "nut":[["İşleme","Preparation"],["Çiğ","Raw"],["Kavrulmuş","Roasted"]],
  "salt":[["Tuz","Salt"],["Tuzlu","Salted"],["Tuzsuz","Unsalted"]],
  "sugar":[["Şeker","Sugar"],["Şekersiz","Sugar free"],["Şekerli","Sweetened"],["İlave şekersiz","No added sugar"]],
  "snack":[["Çeşit","Flavour"],["Sade","Plain"],["Acılı","Spicy"],["Peynirli","Cheese"]],
  "bottle":[["Ambalaj","Container"],["Cam","Glass"],["Kutu","Can"],["PET","PET"]],
  "fruit":[["Aroma","Flavour"],["Portakal","Orange"],["Elma","Apple"],["Limon","Lemon"],["Karışık","Mixed"]],
  "milk":[["Tür","Type"],["Tam yağlı","Whole"],["Yarım yağlı","Semi-skimmed"],["Laktozsuz","Lactose free"]],
  "honey":[["Tür","Type"],["Çiçek","Blossom"],["Çam","Pine"]],
  "rice":[["Çeşit","Variety"],["Baldo","Baldo"],["Basmati","Basmati"],["Jasmine","Jasmine"]],
  "shape":[["Çeşit","Shape"],["Spagetti","Spaghetti"],["Penne","Penne"],["Burgu","Fusilli"]],
  "oil":[["Sos","Packing"],["Suda","In water"],["Zeytinyağlı","In olive oil"]],
  "language":[["Dil","Language"],["Türkçe","Turkish"],["İngilizce","English"]],
  "cover":[["Cilt","Cover"],["Sert","Hardback"],["Karton","Paperback"]],
  "paper":[["Boyut","Size"],["A4","A4"],["A5","A5"],["A6","A6"]],
  "lines":[["Sayfa","Pages"],["Çizgili","Lined"],["Kareli","Grid"],["Düz","Plain"]],
  "ink":[["Mürekkep","Ink"],["Siyah","Black"],["Mavi","Blue"],["Kırmızı","Red"]],
  "lock":[["Kilit","Mechanism"],["Şifreli","Combination"],["Anahtarlı","Key"]],
  "ball":[["Numara","Size"],["3","3"],["4","4"],["5","5"]],
  "zoom":[["Büyütme","Magnification"],["7×","7×"],["8×","8×"],["10×","10×"]]
 };
 const productAliases=profiles.flatMap(p=>p.names.map(n=>[clean(n),p])).sort((a,b)=>b[0].length-a[0].length);
 function matchProduct(name,cat){
  const n=clean(name).replace(/(iphone|ipad|galaxy|gopro)(\d)/g,'$1 $2');
  if(!n||cat==='Giyim')return;
  const text=' '+n+' ';
  for(const [word,profile] of productAliases){
   if(cat&&cat!=='Diğer'&&cat!==departments[profile.cat])continue;
   if(!text.includes(' '+word+' '))continue;
   if(profile.id==='e0'&&/\b(kilif\w*|koruyucu\w*|stand\w*|case|holder|cover|cable|charger|cam|tutucu\w*|kablosu|sarj\w*)\b/.test(n))continue;
   if(word==='su'&&/\b(su gecirmez|su matarasi|su isiticisi)\b/.test(n))continue;
   return profile;
  }
 }
 const colourable=new Set('e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 e10 e11 e12 e15 e16 e18 e19 e20 e24 t6 t7 t8 t16 t23 p5 p7 p8 p15 p16 p17 p18 p19 p21 o1 o3 o4 o5 o6 o10 o11 o14 o15 o16 o17 o18 o20 o22 o23 o24'.split(' '));
 const emit=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
 function describeOther(values,translated=false){
  return Object.keys(values).flatMap(key=>{
   if(!Object.hasOwn(attributes,key))return [];
   const [label,...list]=attributes[key],v=list.find(pair=>pair[0]===values[key]);
   return v?[(translated?t(...label):label[0])+': '+(translated?t(...v):v[0])]:[];
  }).join(' / ');
 }
 function unpackOther(item){
  let text=item.specs||'',values={},allergy='';
  const m=/(?:^|\n)Tercihler: ([^\n]+)$/.exec(text);
  const profile=matchProduct(item.product_name,item.category);
  if(m&&profile){
   for(const key of profile.keys){
    const [label,...opts]=attributes[key];
    const pair=opts.find(o=>m[1].split(' / ').includes(label[0]+': '+o[0]));
    if(pair)values[key]=pair[0];
   }
   if(describeOther(values)===m[1])text=text.slice(0,m.index);else values={};
  }
  const a=/(?:^|\n)Alerjen notu: ([^\n]+)$/.exec(text);
  if(a&&item.category===departments[4]){allergy=a[1];text=text.slice(0,a.index)}
  return {text,values,allergy};
 }
 function packOther(form){
  const val=k=>input(form,k)?.value.trim(),allergy=val('pv_allergy'),prefs=val('pv_preferences');
  const out=[val('specs'),allergy&&'Alerjen notu: '+allergy,prefs&&'Tercihler: '+prefs].filter(Boolean).join('\n');
  if(out.length>1000)throw Error(t('Ürün özelliklerini '+(out.length-1000)+' karakter kısalt.','Shorten the details by '+(out.length-1000)+' characters.'));
  return out||null;
 }
 function restoreOther(form,item){
  const {text,values,allergy}=unpackOther(item);
  for(const [k,v] of Object.entries({specs:text,pv_preferences:describeOther(values),pv_allergy:allergy,pv_overrides:'color package_preference '+(matchProduct(item.product_name,item.category)?.keys||[]).join(' ')})){
   const field=input(form,k);if(field)field.value=v;
  }
 }
 function recommend(key,name){
  if(!['storage','disk','ram','battery','coffee','tea','choc','wireless','volume','power','length','plug','bristle','ear','sugar','deo','paper','lines','salt','language','sim','cpu','platform'].includes(key))return '';
  const tidy=s=>' '+clean(s).replace(/(\d) *(gb|tb|mah|ml|w|m|l)\b/g,'$1$2')+' ';
  const n=tidy(name);
  if(key==='sugar'&&/\b(ilave sekersiz|no added sugar)\b/.test(n))return 'İlave şekersiz';
  if(key==='sugar'&&/\b(sekersiz|sugar free)\b/.test(n))return 'Şekersiz';
  const matches=attributes[key].slice(1).filter(pair=>pair.some(v=>n.includes(tidy(v))));
  return matches.length===1?matches[0][0]:'';
 }
 function summary(form,title,labels,selected){
  const find=s=>form.querySelector(s);
  find('.pw-optional').textContent=title;
  const chosen=selected.filter(Boolean);
  find('.pw-extra-note').textContent=chosen.join(' · ')||labels.filter(Boolean).join(' · ');
  find('.pw-extra').classList.toggle('has-picks',!!chosen.length);
  find('.pw-badge').textContent=chosen.length?String(chosen.length):'+';
 }
 function configureOther(form,changed){
  const get=k=>input(form,k),find=s=>form.querySelector(s),prefs=get('pv_preferences');
  if(!prefs)return;
  const cat=Number(prefs.dataset.category),category=departments[cat],name=get('product_name').value;
  const p=matchProduct(name,category),active=cat===5&&p?.cat!==5?null:p,keys=active?.keys||[];
  const lang=document.documentElement.lang,root=find('.pw-specific'),locks=get('pv_overrides');
  const manual=new Set(locks.value.split(' ').filter(Boolean)),palette=colourable.has(active?.id)||!p&&cat===0;
  if(changed&&['color','package_preference'].includes(changed.name))manual.add(changed.name);
  const current=get('color'),qty=get('package_preference');
  if(!prefs.dataset.last&&current.value)manual.add("color");
  if(!prefs.dataset.last&&qty?.value)manual.add("package_preference");
  if(!palette&&prefs.dataset.last&&prefs.dataset.last!==(active?.id||'-')){
   current.value='';manual.delete('color');
  }
  if(!manual.has('color'))current.value=palette&&name?infer(name).color:'';
  if(qty&&!manual.has('package_preference'))qty.value=name.match(/\b\d+(?:[.,]\d+)?\s*(?:g|gr|kg|ml|cl|l|lt)\b/i)?.[0]||'';
  if(prefs.dataset.last&&prefs.dataset.last!==(active?.id||'-')){
   for(const key of Object.keys(attributes))if(!keys.includes(key))manual.delete(key);
  }
  prefs.dataset.last=active?.id||'-';
  const values=unpackOther({specs:'Tercihler: '+prefs.value,category,product_name:name}).values;
  for(const key of keys)if(!manual.has(key))values[key]=recommend(key,name);
  locks.value=[...manual].join(' ');
  prefs.value=describeOther(values);
  root.hidden=!keys.length;
  paint(root,keys.map(k=>{
   const [label,...opts]=attributes[k];
   return '<div><div class="pw-title" id="pv-opt-'+k+'">'+t(...label)+'</div><div class="pw-options" role="group" aria-labelledby="pv-opt-'+k+'">'+opts.map(([tr,en],i)=>'<button type="button" data-pv-key="'+k+'" data-index="'+i+'">'+t(tr,en)+'</button>').join('')+'</div></div>';
  }).join(''),lang+keys.join());
  press(root,'button',b=>values[b.dataset.pvKey]===attributes[b.dataset.pvKey][+b.dataset.index+1][0]);
  const title=[['Teknik özellikler','Specifications'],null,['Ürün tercihleri','Product preferences'],['Ölçü ve donanım','Size and features'],['İçerik ve ambalaj','Contents and packaging'],['Ürün detayları','Item details']][cat];
  const display=active?.names[0].replace(/\b(usb|ssd|hdmi)\b/g,s=>s.toUpperCase());
  const label=active?t(display[0].toLocaleUpperCase('tr')+display.slice(1)+' tercihleri',active.en+' preferences'):t(...title);
  const note=get('specs');
  summary(form,label,[...keys.slice(0,3).map(k=>t(...attributes[k][0])),!keys.length&&t('Ölçü, malzeme veya diğer istekler','Size, material or special requests')],[...keys.map(k=>attributes[k].slice(1).find(pair=>pair[0]===values[k])).filter(Boolean).map(pair=>t(...pair)),note.value.trim()]);
  find('.pw-note').textContent=cat===3?t('Ölçü ve teknik özellikler','Dimensions and specifications'):t('Diğer özellikler','Other details');
  note.placeholder=t('Eklemek istediğin bir detay varsa yaz','Add any other details');
  if(cat===3&&['t5','t6','t7','t9','t22'].includes(active?.id)){
   find('.pw-note').textContent=t('Koruma sınıfı veya standart','Protection class or standard');
   note.placeholder=t('Gereken standardı belirt','Specify the required standard');
  }
  if(cat===4){
   find('.pw-allergy').textContent=t('Alerjen notu (isteğe bağlı)','Allergen note (optional)');
   get('pv_allergy').placeholder=t('Örn. Fındık içermemeli','e.g. Must not contain hazelnuts');
  }
  const move=find('.pw-move');
  const recommended=cat===5?categoryFor(name):-1;
  move.hidden=recommended<0||recommended===5;
  if(!move.hidden){
   move.textContent=t(departments[recommended]+' seçeneklerini aç →','Use '+departmentEN[recommended]+' options →');
   move.onclick=()=>{
    const selector=document.getElementById('pvCategory');
    if(!selector)return;
    const details=note.value.trim(),desc=get('description');
    if(details&&desc){
     const combined=[desc.value,details].filter(Boolean).join('\n');
     if(combined.length>desc.maxLength&&desc.maxLength>0){showMessage(t('Önce notunu biraz kısalt.','Shorten your note first.'),'error');return}
     if(!desc.value.split('\n').includes(details))desc.value=combined;
    }
    selector.value=departments[recommended];selector.dispatchEvent(new Event('change',{bubbles:true}));
   };
  }
  visuals(form,{category,product_name:name,color:current.value,brand:get('brand').value},palette||!!current.value);
  if(!prefs.dataset.bound){
   prefs.dataset.bound='1';
   root.addEventListener('click',e=>{
    const b=e.target.closest('[data-pv-key]');if(!b)return;
    const key=b.dataset.pvKey,chosen=attributes[key][Number(b.dataset.index)+1][0];
    const profile=matchProduct(get('product_name').value,category);
    if(!profile?.keys.includes(key))return;
    const data=unpackOther({category,product_name:get('product_name').value,specs:'Tercihler: '+prefs.value}).values;
    const sorted={};data[key]=data[key]===chosen?'':chosen;
    for(const k of profile.keys)sorted[k]=data[k];
    locks.value+=' '+key;prefs.value=describeOther(sorted);emit(prefs);
   });
  }
  if(!form.dataset.otherBound){
   form.dataset.otherBound='1';
   form.addEventListener('input',e=>{
    if(get('pv_preferences')&&e.target.name)configureOther(form,e.target);
   },true);
  }
 }
 function bindViewer(form){
  const find=s=>form.querySelector(s),view=find('.pw-view'),card=find('.pw-live');
  const stage=find('.pw-stage'),art=find('.pw-zoom-art'),zoom=find('.pw-zoom');
  const points=new Map();
  let scale=1,x=0,y=0,start,dist,base,last=0,scroll=0,swipe=false;
  function render(next=scale){
   scale=Math.min(3,Math.max(1,next));
   const dx=Math.max(0,(art.offsetWidth*scale-stage.clientWidth)/2),dy=Math.max(0,(art.offsetHeight*scale-stage.clientHeight)/2);
   x=Math.max(-dx,Math.min(dx,x));y=Math.max(-dy,Math.min(dy,y));
   art.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
   zoom.textContent=scale>1?'−  1×':'+  2×';
   zoom.setAttribute('aria-label',scale>1?t('Gerçek boyut','Reset zoom'):t('Yakınlaştır','Zoom in'));
  }
  const toggle=()=>{x=0;y=0;render(scale>1?1:2)};
  const close=()=>{if(view.open)view.close()};
  card.onclick=()=>{
   if(view.open)return;
   scroll=window.scrollY;
   view.showModal();
   document.documentElement.classList.add('pw-viewing');
   sync(form);
   x=0;y=0;last=0;points.clear();render(1);
   find('.pw-close').focus({preventScroll:true});
  };
  view.addEventListener('close',()=>{
   document.documentElement.classList.remove('pw-viewing');
   art.replaceChildren();delete art.dataset.pwKey;
   if(card.isConnected&&card.getClientRects?.().length){card.focus({preventScroll:true});window.scrollTo(0,scroll)}
  });
  view.addEventListener('click',e=>{if(e.target===view)close()});
  find('.pw-close').onclick=close;
  zoom.onclick=toggle;
  const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  stage.onpointerdown=e=>{
   if(e.button!==0)return;
   stage.setPointerCapture(e.pointerId);
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(points.size===1){start={x:e.clientX,y:e.clientY};swipe=true}
   else{dist=distance();base=scale;swipe=false;last=0}
  };
  stage.onpointermove=e=>{
   const prev=points.get(e.pointerId);if(!prev)return;
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(points.size===2&&dist)render(base*distance()/dist);
   else if(points.size===1&&scale>1){x+=e.clientX-prev.x;y+=e.clientY-prev.y;render()}
  };
  stage.onpointerup=e=>{
   if(!points.delete(e.pointerId)||!swipe||points.size)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(scale===1&&dy>82&&Math.abs(dx)<dy*.65){close();return}
   if(Math.hypot(dx,dy)<9){
    const now=Date.now();
    if(e.pointerType==='mouse'||now-last<310){toggle();last=0}else last=now;
   }
  };
  stage.onpointercancel=stage.onlostpointercapture=e=>points.delete(e.pointerId);
 }
 function visuals(form,item,palette=true){
  const get=k=>input(form,k),find=s=>form.querySelector(s),lang=document.documentElement.lang;
  const current=get('color'),tone=shade(current.value),swatches=find('.pw-colors'),view=find('.pw-view');
  const more=find('.pw-more'),expanded=more.getAttribute('aria-expanded')==='true';
  if(swatches.dataset.pwKey&&swatches.dataset.pwKey!==lang&&tone)current.value=t(...tone);
  item.color=current.value;
  const btns=colors.slice(0,12).map(([tr,en,hex])=>'<button type="button" aria-label="'+t(tr,en)+'" title="'+t(tr,en)+'" data-pw-color="'+t(tr,en)+'" style="--swatch:'+hex+'"><span>'+t(tr,en)+'</span></button>').join('');
  const paletteRoot=find('.pw-palette'),config=find('.pw-config');
  paletteRoot.hidden=!palette;
  const clear=find('.pw-clear'),other=find('.pw-other');
  const custom=!!current.value&&!colors.slice(0,12).includes(tone);
  if(!current.value&&current!==document.activeElement)delete current.dataset.user;
  find('.pw-custom').hidden=!custom&&!current.dataset.user;
  other.hidden=!expanded||!find('.pw-custom').hidden;
  other.textContent=t('+ Farklı renk belirt','+ Specify another colour');
  current.placeholder=t('Örn. Antrasit','e.g. Charcoal');
  current.setAttribute('aria-label',t('Farklı renk','Other colour'));
  find('#pw-color-title').textContent=t('Renk','Colour');
  find('.pw-value').classList.toggle('pw-known',!!tone);
  find('.pw-value').style.backgroundColor='';
  if(tone)find('.pw-value').style.setProperty?.('--swatch',tone[2]);
  find('.pw-value').textContent=current.value.trim()||t('İsteğe bağlı','Optional');
  more.textContent=expanded?t('Daha az','Show less'):t('+6 renk','+6 colours');
  clear.hidden=!current.value;clear.setAttribute('aria-label',t('Rengi temizle','Clear colour'));
  swatches.classList.toggle('pw-expanded',expanded);
  const card=find('.pw-live'),pick=pvPictures.local(item);
  const photo=typeof previewUrl==='string'&&previewUrl;
  card.hidden=!photo&&!pick.src&&pick.product==null;
  config.hidden=card.hidden&&!palette;
  const label=photo?t('Fotoğrafın','Your photo'):t('Temsili görsel','Illustration');
  const conflict=palette&&current.value&&infer(item.product_name).color&&shade(infer(item.product_name).color)!==tone;
  const hint=conflict?t('Seçtiğin renk esas alınır.','Your colour selection takes priority.'):!card.hidden&&palette&&current.value&&!pvPictures.canDye(pick,item)?t('Görselin rengi sabit.','Image colour is fixed.'):'';
  find('.pw-hint').textContent=hint;
  find('.pw-live-label').textContent=label;
  card.setAttribute('aria-label',t('Görseli büyüt','Enlarge image')+' · '+item.product_name);
  const draw=art=>{
   if(card.hidden)return;
   if(photo){
    if(art.dataset.pwKey!==photo){const image=new Image();image.alt='';image.src=photo;art.replaceChildren();art.append(image);art.dataset.pwKey=photo}
   }else{
    const key=JSON.stringify([pick.src,pick.product,tone?.[2],item.specs,lang]);
    if(art.dataset.pwKey!==key)paint(art,pvPictures.html(item),key);
   }
  };
  draw(find('.pw-live-art'));
  const showColours=el=>{
   paint(el,btns,lang);
   press(el,'button',b=>!!tone&&shade(b.dataset.pwColor)===tone);
  };
  showColours(swatches);
  if(view.open){
   draw(find('.pw-zoom-art'));
   find('.pw-view-name').textContent=item.product_name;
   find('.pw-view-info').textContent=[label,current.value,hint].filter(Boolean).join(' · ');
   const second=find('.pw-view-colors');second.hidden=!palette||!!photo;
   if(!second.hidden)showColours(second);
   find('.pw-close').setAttribute('aria-label',t('Kapat','Close'));
  }
  if(!config.dataset.bound){
   config.dataset.bound='1';
   more.onclick=()=>{more.setAttribute('aria-expanded',String(more.getAttribute('aria-expanded')!=='true'));sync(form)};
   other.onclick=()=>{current.dataset.user='1';find('.pw-custom').hidden=false;other.hidden=true;current.focus();current.select?.()};
   clear.onclick=()=>{delete current.dataset.user;current.value='';emit(current);swatches.querySelector('button').focus()};
   config.addEventListener('click',e=>{
    const button=e.target.closest('[data-pw-color]');if(!button)return;
    delete current.dataset.user;
    current.value=button.getAttribute('aria-pressed')==='true'?'':button.dataset.pwColor;
    emit(current);
   });
   bindViewer(form);
  }
 }
 function configure(form,mode,changed){
  const get=key=>input(form,key),find=s=>form.querySelector(s),name=get('product_name').value;
  const opts=get('wear_options'),locked=get('wear_locks'),lang=document.documentElement.lang;
  const automatic=infer(name),id=classify(name,get('wear_audience').value),keys=options(id,mode.type);
  
  const manual=new Set(locked.value.split(' ').filter(Boolean));
  if(changed&&['color','specs','wear_fit'].includes(changed.name))manual.add(changed.name);
  for(const key of ['color','specs','wear_fit']){
   const el=get(key);
   if(!opts.dataset.ready&&el.value&&el.value!==automatic[key])manual.add(key);
   if(!changed&&el.value&&!opts.dataset.lastName&&!name)manual.add(key);
   if(!manual.has(key))el.value=automatic[key];
  }
  if(!mode.fit)get('wear_fit').value='';
  opts.dataset.ready='1';opts.dataset.lastName=name;
  const choices=parseChoices(opts.value);
  for(const key of Object.keys(optionSets)){
   if(!keys.includes(key)){delete choices[key];manual.delete(key)}
   else if(!manual.has(key))choices[key]=automatic.opts[key]||'';
  }
  locked.value=[...manual].join(' ');
  opts.value=describe(choices);
  const root=find('.pw-specific');
  root.hidden=!keys.length;
  paint(root,keys.map(k=>{
   const [tr,en,...items]=optionSets[k];
   return '<div><div class="pw-title" id="pw-opt-'+k+'">'+t(tr,en)+'</div><div class="pw-options" role="group" aria-labelledby="pw-opt-'+k+'">'+items.map(([a,b])=>'<button type="button" data-pw-option="'+k+'" data-opt="'+a+'">'+t(a,b)+'</button>').join('')+'</div></div>';
  }).join(''),lang+keys.join());
  press(root,'button',b=>choices[b.dataset.pwOption]===b.dataset.opt);
  const size=get('size'),belt=id===90;
  if(belt)find('.pw-size-title').textContent=t('Uzunluk (cm)','Length (cm)');
  size.placeholder=belt?t('Örn. 105 cm','e.g. 105 cm'):t('Beden veya ölçü yaz','Enter size or measurements');
  const otherSize=find('.pw-other-size'),box=size.closest('.ps-input');
  const manualSize=size.value&&!mode.sizes.includes(size.value)&&!(mode.pants&&/^(W\d+( \/ L\d+)?|L\d+)$/.test(size.value));
  if(mode.sizes.includes(size.value)||!size.value&&document.activeElement!==size)delete size.dataset.custom;
  box.hidden=!!((mode.sizes.length||mode.pants)&&!manualSize&&!size.dataset.custom);
  otherSize.hidden=!box.hidden;
  otherSize.textContent=mode.type==='shoe'?t('+ Farklı numara','+ Other size'):t('+ Farklı ölçü','+ Other size');
  otherSize.onclick=()=>{box.hidden=false;otherSize.hidden=true;size.dataset.custom='1';size.focus()};
  const titles=mode.type==='shoe'?t('Taban ve malzeme','Sole and material'):
    keys.includes('lining')?t('Astar ve kapüşon','Lining and hood'):
    keys.includes('collar')||keys.includes('neck')?t('Yaka, kol ve kalıp','Neckline, sleeves and fit'):
    keys.includes('sock')?t('Çorap boyu ve paket','Sock length and pack'):
    keys.includes('multipack')?t('Kumaş ve paket','Fabric and pack'):
    keys.includes('zip')?t('Kapüşon ve fermuar','Hood and zip'):
    keys.includes('leg')?t('Paça ve kalıp','Leg and fit'):
    mode.fit?t('Kalıp ve kumaş','Fit and fabric'):t('Ürün detayları','Item details');
  const labels=[mode.fit&&t('Kalıp','Fit'),mode.fabric&&t('Kumaş','Fabric'),...keys.map(k=>t(...optionSets[k]))].filter(Boolean);
  find('.pw-extra').hidden=!labels.length;
  summary(form,titles,[t('İsteğe bağlı','Optional'),...labels.filter(l=>!titles.toLowerCase().includes(l.toLowerCase()))],
   [mode.fabric&&get('specs').value,get('wear_fit').value,...keys.map(k=>optionSets[k].slice(2).find(row=>row[0]===choices[k])).filter(Boolean).map(r=>t(...r))]);
  visuals(form,{category:'Giyim',product_name:name,color:get('color').value,brand:get('brand').value,
    specs:encode(get('wear_audience').value||'Unisex',get('wear_fit').value,mode.fabric?get('specs').value:'',opts.value,true)});
  if(!opts.dataset.bound){
   opts.dataset.bound='1';
   root.addEventListener('click',e=>{
    const btn=e.target.closest('[data-pw-option]');if(!btn)return;
    const key=btn.dataset.pwOption,values=parseChoices(opts.value);
    values[key]=values[key]===btn.dataset.opt?'':btn.dataset.opt;
    opts.value=describe(values);locked.value+=' '+key;emit(opts);
   });
  }
 }
 function sync(form,changed){
  const field=input(form,'wear_audience');if(!field){configureOther(form,changed);return;}
  const who=field.value,get=name=>input(form,name),find=s=>form.querySelector(s);
  const lang=document.documentElement.lang,mode=guide(get('product_name').value,who);
  const title=find('#pw-who'),choices=find('.pw-who');
  paint(title,t('Kim için?','Who is it for?')+'<span class="ps-star" aria-hidden="true">*</span>',lang);
  const bits=choices.dataset.pwAudience===who?Number(choices.dataset.pwBits||0):audienceBits[who]||0;
  choices.dataset.pwBits=String(bits);choices.dataset.pwAudience=who;
  paint(choices,[[1,'Erkek','Men'],[2,'Kadın','Women'],[4,'Çocuk','Child']].map(([bit,tr,en])=>`<button type="button" data-pw-who="${bit}"><span class="pw-dot" aria-hidden="true"></span><span>${t(tr,en)}</span></button>`).join(''),lang);
  press(choices,'button',b=>!!(bits&Number(b.dataset.pwWho)));
  find('#pw-help').textContent=t('Birden fazla seçenek işaretleyebilirsin.','You can select more than one option.');
  find('#pw-result').textContent=who&&(![1,2].includes(bits))?'✓ '+local(groups,who):'';
  if(who){find('#pw-error').hidden=true;choices.removeAttribute('aria-invalid')}
  const fit=find('.pw-fit'),panel=find('.pw-fit-field');
  panel.hidden=!mode.fit;
  if(!mode.fit&&clean(get('product_name').value))get('wear_fit').value='';
  paint(panel.querySelector('.pw-title'),t('Kalıp','Fit')+'<small>'+t('İsteğe bağlı','Optional')+'</small>',lang);
  paint(fit,fits.map(([k,tr,en])=>`<button type="button" data-pw-fit="${k}">${k}<small>${t(tr,en)}</small></button>`).join(''),lang);
  press(fit,'button',b=>b.dataset.pwFit===get('wear_fit').value);
  find('.pw-fabric').hidden=!mode.fabric;
  const error=find('#pw-error');
  if(!who&&!error.hidden)error.textContent=t('Devam etmek için ürünü kimin kullanacağını seç.','Choose who this item is for to continue.');
  const list=find('.pw-sizes'),size=get('size');
  // If a previously suggested size no longer applies, drop it. Keep free-text measurements.
  const former=(list.dataset.pwKey||'').split('|'),old=size.value.trim();
  const translated=old.replace(/ (ay|mo)$/,t(' ay',' mo')).replace(/ (yaş|yr)$/,t(' yaş',' yr')).replace(/^(Standart|One size)$/,t('Standart','One size'));
  const oldSuggestion=old&&former.includes(old);
  const oldPair=list.dataset.pwPair==='yes'&&/^(W\d{1,3}( \/ L\d{1,3})?|L\d{1,3})$/.test(old);
  if((oldSuggestion&&!mode.sizes.includes(translated))||(oldPair&&!mode.pants)){
   size.value='';size.closest('.ps-field')?.classList.remove('ps-valid');
  }else if(mode.sizes.includes(translated)&&translated!==old)size.value=translated;
  list.dataset.pwPair=mode.pants?'yes':'no';
  const value=size.value.trim();
  const label=mode.type==='shoe'?t('Ayakkabı numarası · EU','Shoe size · EU'):mode.pants?t('Bel ve boy','Waist and length'):t('Beden / Numara','Size');
  paint(find('.pw-size-title'),label,label);
  list.hidden=!mode.sizes.length;
  paint(list,mode.sizes.map(n=>`<button type="button" data-ps-size="${n}">${n}</button>`).join(''),mode.sizes.join('|'));
  list.classList.toggle('pw-numbers',mode.type==='shoe');
  list.classList.toggle('pw-ages',mode.sizes.some(s=>s.includes(' '))&&mode.type!=='hat');
  press(list,'button',b=>b.dataset.psSize.toLowerCase()===value.toLowerCase());
  const pair=find('.pw-pair');pair.hidden=!mode.pants;
  paint(pair,['W','L'].map((ch,i)=>`<label>${i?t('Boy (L)','Length (L)'):t('Bel (W)','Waist (W)')}<input inputmode="numeric" type="text" placeholder="${i?34:32}" maxlength="3" data-pw-part="${ch}" autocomplete="off"></label>`).join(''),lang);
  for(const unit of pair.querySelectorAll('input')){
   const match=value.match(new RegExp('(?:^|/\\s*)'+unit.dataset.pwPart+'(\\d{1,3})(?:\\s*/|$)','i'));
   if(document.activeElement!==unit)unit.value=match?.[1]||'';
  }
  configure(form,mode,changed);
  press(fit,'button',b=>b.dataset.pwFit===get('wear_fit').value);
  if(!form.dataset.pwBound){
   form.dataset.pwBound='yes';
   const change=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
   form.addEventListener('click',e=>{
    if(!get('wear_audience'))return;
    const button=e.target.closest('[data-pw-who],[data-pw-fit]');if(!button)return;
    const {pwWho,pwFit}=button.dataset;
    const el=get(pwWho?'wear_audience':'wear_fit');
    if(pwWho){
     const group=find('.pw-who'),bits=Number(group.dataset.pwBits||0)^Number(pwWho);
     el.value=audienceFor(bits);group.dataset.pwBits=String(bits);group.dataset.pwAudience=el.value;
    }else el.value=button.getAttribute('aria-pressed')==='true'?'':pwFit;
    change(el);
   });
   form.addEventListener('input',e=>{
    const target=e.target;
    if(!get('wear_audience'))return;
    if(target.dataset.pwPart){
     target.value=target.value.replace(/[^0-9]/g,'');
     get('size').value=Array.from(form.querySelectorAll('[data-pw-part]')).filter(el=>el.value).map(el=>el.dataset.pwPart+el.value).join(' / ');
    }
    if(target.name==='size'){
     const audience=get('wear_audience'),group=find('.pw-who');
     if(Number(group.dataset.pwBits)&4){
      if(babySize(target.value))audience.value='Bebek';
      else if(audience.value==='Bebek'&&/ (yaş|yr)$/.test(target.value))audience.value=audienceFor(Number(group.dataset.pwBits));
      group.dataset.pwAudience=audience.value;
     }
    }
    if(target.dataset.pwPart||['product_name','wear_audience','wear_fit','color','size','brand','specs','wear_options'].includes(target.name))sync(form,target);
   },true);
  }
 }
 const searchPool=[...profiles,...[['iş ayakkabısı','Work shoes'],['iş pantolonu','Work trousers'],['spor ayakkabı','Trainers'],['deri ceket','Leather jacket'],['sweatshirt','Sweatshirt'],['tişört','T-shirt'],['gömlek','Shirt'],['iç çamaşırı','Underwear'],['mont','Jacket'],['pantolon','Trousers'],['çorap','Socks']].map(names=>({cat:1,names,en:names[1]}))];
 function distance(a,b){
  if(Math.abs(a.length-b.length)>2)return 9;
  const rows=[Array.from({length:b.length+1},(_,i)=>i)];
  for(let i=1;i<=a.length;i++){
   const row=rows[i]=[i];
   for(let j=1;j<=b.length;j++){
    row[j]=Math.min(rows[i-1][j]+1,row[j-1]+1,rows[i-1][j-1]+Number(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],rows[i-2][j-2]+1)
   }
  }
  return rows[a.length][b.length]
 }
 function suggestions(q,en){
  const key=clean(q);if(key.length<3||key.length>42)return [];
  const out=[];
  for(const p of searchPool){
   const title=en?p.en:p.names[0];if(!title)continue;
   let score=9;
   for(const s of [...p.names,p.en]){
    const word=clean(s);if(!word)continue;
    if(word===key)score=0;
    else if(word.startsWith(key))score=Math.min(score,1);
    else if(word.includes(key))score=Math.min(score,2);
    else if(key.length>=4&&distance(word,key)<=(key.length>=8?2:1))score=Math.min(score,3)
   }
   if(score<9&&!out.some(x=>x.title===title))out.push({title,cat:p.cat,score})
  }
  return out.sort((a,b)=>a.score-b.score||a.title.length-b.title.length).slice(0,3)
 }
 return {suggestions,packOther,matchProduct,shade,infer,parseChoices,describe,markup,sync,validate,restore,pack,query,rows,data,normalize,parseNote,guide,clean,encode,decode,t,classify,categoryFor};
})();
