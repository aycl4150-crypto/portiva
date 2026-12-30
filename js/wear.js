/* PORTIVA · Clothing choices. The same descriptor is used in checkout and sourcing. */
window.pvWear=(()=>{
 'use strict';
 const groups=[['Erkek','Men'],['Kadın','Women'],['Unisex','Unisex'],['Erkek çocuk','Boys'],['Kız çocuk','Girls'],['Bebek','Baby'],['Unisex çocuk','Unisex child']];
 const audienceBits={'':0,'Erkek':1,'Kadın':2,'Unisex':3,'Unisex çocuk':4,'Erkek çocuk':5,'Kız çocuk':6,'Bebek':4};
 const audienceFor=bits=>['','Erkek','Kadın','Unisex','Unisex çocuk','Erkek çocuk','Kız çocuk','Unisex çocuk'][bits];
 const babySize=value=>/^(0–3|3–6|6–9|9–12|12–18|18–24) (ay|mo)$/.test(value);
 const fits=[['Slim Fit','Dar kalıp','Slim cut'],['Regular Fit','Normal kalıp','Classic cut'],['Relaxed Fit','Rahat kalıp','Relaxed cut'],['Oversize','Bol kalıp','Oversized cut']];
 const colors=[['Siyah','Black','#191e25'],['Beyaz','White','#fff'],['Lacivert','Navy','#132f5d'],['Gri','Grey','#9099a6'],['Bej','Beige','#e5d4b7'],['Kahverengi','Brown','#89583a'],['Mavi','Blue','#347dcc'],['Yeşil','Green','#1b755b'],['Kırmızı','Red','#cb313b'],['Pembe','Pink','#f4a3bc'],['Sarı','Yellow','#f7c842'],['Turuncu','Orange','#f66b27']];
 const t=(tr,en)=>document.documentElement.lang==='en'?en:tr;
 const clean=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
 const named=(list,value)=>list.find(([name])=>name===value);
 const local=(list,value)=>{const pair=list.find(([tr,en])=>value===tr||value===en);return pair?t(...pair):value};
 // IDs are the zero-based WebP filenames. Test compound terms before generic types.
 const corrections={
  ayakabi:'ayakkabi',ayakabisi:'ayakkabisi',ayakkbi:'ayakkabi',ayakkab:'ayakkabi',ayakkkabi:'ayakkabi',
  pantoln:'pantolon',pantalon:'pantolon',pantlan:'pantolon',pantlon:'pantolon',pantlonu:'pantolonu',pantolnu:'pantolonu',pantalonu:'pantolonu',
  esortman:'esofman',esofmon:'esofman',esofmani:'esofman',esofmanalti:'esofman alti',
  tshrt:'tshirt',tisrt:'tisort',tshort:'tshirt',tisortum:'tisort',tisortsu:'tisort',
  swetshirt:'sweatshirt',sweatshirtu:'sweatshirt',sutyeni:'sutyen',sutyenler:'sutyen',sutyenim:'sutyen',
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
  const zipped=has(/\b(fermuar\w*|zip\w*)\b/);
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
  const sizes=type==='accessory'||type==='bra'?[]:type==='shoe'?(junior?range(16,35):range(35,48)):
   type==='hat'?[t('Standart','One size'),'S','M','L','XL']:junior?age:
   type==='pants'||type==='other'?[]:['XS','S','M','L','XL','XXL','3XL','4XL'];
  return {type,sizes,pants:type==='pants',fit:!baby&&!!clean(name)&&['top','pants'].includes(type),fabric:!['shoe','accessory'].includes(type)};
 }
 // Human-readable, version-compatible storage for request_items.specs and extra product notes.
 function decode(s){
  const match=/^Kim için: ([^\n]+)(?:\nKalıp: ([^\n]+))?(?:\nKumaş: ([\s\S]*))?$/.exec(s||'');
  if(!match||!named(groups,match[1])||(match[2]&&!named(fits,match[2])))return {audience:'',fit:'',fabric:s||''};
  return {audience:match[1],fit:match[2]||'',fabric:match[3]||''};
 }
 function encode(audience,fit,fabric){
  if(!named(groups,audience))throw Error(t('Ürünün kim için olduğunu seç.','Choose who the item is for.'));
  const value=['Kim için: '+audience,named(fits,fit)&&'Kalıp: '+fit,fabric&&'Kumaş: '+fabric].filter(Boolean).join('\n');
  if(value.length>1000)throw Error(t('Kumaş tercihini biraz kısalt.','Shorten the fabric preference.'));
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
  if(item.category==='Ek ürün'&&!item.specs&&/^Kategori: Giyim(?: · |$)/.test(item.description||''))return {...item,...parseNote(item.description)};
  return item;
 }
 function data(item){return item.category==='Giyim'?decode(item.specs):{audience:'',fit:'',fabric:''}}
 function rows(it){
  const item=normalize(it),{audience,fit,fabric}=data(item);
  return [[t('Kim için','For'),local(groups,audience)],[t('Marka','Brand'),item.brand],['Model',item.model],
    [t('Beden','Size'),item.size?.replace(/ (ay|mo)$/,t(' ay',' mo')).replace(/ (yaş|yr)$/,t(' yaş',' yr')).replace(/^(Standart|One size)$/,t('Standart','One size'))],
    [t('Renk','Colour'),local(colors,item.color)],[t('Kalıp','Fit'),fit],
    item.category==='Giyim'?[t('Kumaş','Fabric'),fabric]:[t('Özellikler','Specifications'),item.specs]];
 }
 function query(it,full=false){
  const item=normalize(it),{audience,fit,fabric}=data(item);
  const fields=item.category==='Giyim'?[item.brand,audience,local(colors,item.color),fit,item.product_name,item.model,full&&item.size,full&&fabric]:
   [item.product_name,item.brand,item.model,item.color];
  return [...new Set(fields.filter(Boolean))].join(' ').replace(/\s+/g,' ').trim().slice(0,250);
 }
 const input=(form,name)=>form.elements.namedItem(name);
 function pack(form){
  const who=input(form,'wear_audience').value,mode=guide(input(form,'product_name').value,who);
  return encode(who,mode.fit&&input(form,'wear_fit').value,mode.fabric&&input(form,'specs').value.trim());
 }
 function restore(form,item){
  if(item.category!=='Giyim')return;
  const {audience,fit,fabric}=data(item);
  input(form,'wear_audience').value=audience;input(form,'wear_fit').value=fit;input(form,'specs').value=fabric;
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
 function sync(form){
  const field=input(form,'wear_audience');if(!field)return;
  const who=field.value,get=name=>input(form,name),find=s=>form.querySelector(s);
  const lang=document.documentElement.lang,mode=guide(get('product_name').value,who);
  const title=find('#pw-who'),choices=find('.pw-who');
  paint(title,t('Kim için?','Who is it for?')+'<span class="ps-star" aria-hidden="true">*</span>',lang);
  const bits=choices.dataset.pwAudience===who?Number(choices.dataset.pwBits||0):audienceBits[who]||0;
  choices.dataset.pwBits=String(bits);choices.dataset.pwAudience=who;
  paint(choices,[[1,'Erkek','Men'],[2,'Kadın','Women'],[4,'Çocuk','Child']].map(([bit,tr,en])=>`<button type="button" data-pw-who="${bit}"><span class="pw-dot" aria-hidden="true"></span><span>${t(tr,en)}</span></button>`).join(''),lang);
  press(choices,'button',b=>!!(bits&Number(b.dataset.pwWho)));
  find('#pw-help').textContent=t('Birden fazla seçenek işaretleyebilirsin.','You can select more than one option.');
  find('#pw-result').textContent=who?'✓ '+local(groups,who):'';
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
  const swatches=find('.pw-colors'),color=get('color').value.trim();
  if(swatches.dataset.pwKey&&swatches.dataset.pwKey!==lang&&color)get('color').value=local(colors,color);
  paint(swatches,colors.map(([tr,en,hex])=>`<button type="button" title="${t(tr,en)}" aria-label="${t(tr,en)}" data-pw-color="${t(tr,en)}" style="--swatch:${hex}"></button>`).join(''),lang);
  press(swatches,'button',b=>clean(b.dataset.pwColor)===clean(local(colors,color)));
  if(!form.dataset.pwBound){
   form.dataset.pwBound='yes';
   const change=el=>el.dispatchEvent(new Event('input',{bubbles:true}));
   form.addEventListener('click',e=>{
    const button=e.target.closest('[data-pw-who],[data-pw-fit],[data-pw-color]');if(!button)return;
    const {pwWho,pwFit,pwColor}=button.dataset;
    const el=get(pwWho?'wear_audience':pwFit?'wear_fit':'color');
    if(pwWho){
     const group=find('.pw-who'),bits=Number(group.dataset.pwBits||0)^Number(pwWho);
     el.value=audienceFor(bits);group.dataset.pwBits=String(bits);group.dataset.pwAudience=el.value;
    }else el.value=button.getAttribute('aria-pressed')==='true'?'':pwFit||pwColor;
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
    if(target.dataset.pwPart||['product_name','wear_audience','wear_fit','color','size'].includes(target.name))sync(form);
   },true);
  }
 }
 return {markup,sync,validate,restore,pack,query,rows,data,normalize,parseNote,guide,clean,encode,decode,t,classify,categoryFor};
})();
