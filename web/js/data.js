// Balance data: heroes, skills, items. cost/cooldown arrays are indexed by skill level - 1.
export const HEROES={
 aylin:{n:'أيلين',en:'Aylin',title:'قنّاصة الأثير',role:'رامية',rk:'mm',spec:'هجوم بعيد / انفجار',pas:{n:'نبض الأثير',d:'كل رابع ضربة عادية تنفجر وتصيب اللي حوالين الهدف بـ 55% من هجومها.'},lane:'bot',hp:1500,hpL:125,atk:118,atkL:9,arm:24,armL:3,spd:7.0,range:8.6,as:.95,ranged:1,col:'#29e3dc',st:[4,9,5,5],
  story:'حارسة المدينة العائمة، بتشيل مدفع بيشتغل بنبض الأثير نفسه.',
  sk:[{n:'قذيفة الأثير',d:'تطلق قذيفة تنفجر عند أول عدو وتصيب اللي حواليه.',aim:'dir',rng:13,w:1.3,cd:[8,7.5,7,6.5,6],mp:45,b:110,l:45,atk:.9},
      {n:'اندفاع الضوء',d:'انزلاق سريع للأمام، وبعده الضربة الجاية أقوى وسرعة الهجوم تزيد 3 ثواني.',aim:'dir',rng:5.8,w:1,cd:[11,10,9,8,7],mp:35,b:60,l:30,atk:.5,dash:1},
      {n:'شعاع السماء',d:'شعاع هائل يخترق كل الأعداء على خط طويل.',aim:'dir',rng:23,w:2.4,cd:[42,36,30],mp:100,b:300,l:150,atk:1.4}]},
 azar:{n:'آزار',en:'Azar',title:'سيف الجمر',role:'محارب',rk:'fight',spec:'اشتباك / ضرر مستمر',pas:{n:'قلب الأسد',d:'كل ما دمه يقل هجومه يزيد لحد 30%، وتحت نص الدم يسرق 12% حياة.'},lane:'top',hp:1850,hpL:165,atk:122,atkL:9,arm:32,armL:4,spd:7.1,range:2.7,as:.9,col:'#ff6a1e',st:[7,8,5,6],
  story:'آخر فرسان الأسد. سيفه اتصبّ من بركان لسه صاحي.',
  sk:[{n:'سيف اللهب',d:'ضربة واسعة قدامه تحرق الأعداء 3 ثواني.',aim:'dir',rng:5,w:5,cone:1,cd:[6.5,6,5.5,5,4.5],mp:35,b:100,l:42,atk:.85},
      {n:'درع الجمر',d:'درع يمتص الضرر ويحرق اللي يقرب منه.',aim:'self',rng:3.6,cd:[13,12,11,10,9],mp:45,b:35,l:14,atk:.15,sh:150,shL:65,shHp:.08},
      {n:'إعصار النار',d:'يدور بسيفه ويضرب كل اللي حواليه، ويقدر يتحرك.',aim:'self',rng:4.4,cd:[38,33,28],mp:90,b:62,l:34,atk:.38}]},
 nyra:{n:'نيرا',en:'Nyra',title:'ملكة الكسوف',role:'ساحرة',rk:'mage',spec:'انفجار / تحكم',pas:{n:'أثر الكسوف',d:'كل إصابة بمهاراتها تسيب علامة. العلامة الثالثة تنفجر بضرر سحري إضافي 7% من دم الهدف.'},lane:'mid',hp:1420,hpL:115,atk:62,atkL:3,ap:95,apL:14,arm:20,armL:2.6,spd:6.9,range:8.2,as:.8,ranged:1,magic:1,col:'#b45cff',st:[3,10,8,8],
  story:'بتفتح أبواب الكسوف بإيدها، والنجوم بتسمع كلامها.',
  sk:[{n:'سهام الفراغ',d:'تطلق خمس شظايا سحرية على شكل مروحة.',aim:'dir',rng:12.5,w:3.4,cd:[6,5.6,5.2,4.8,4.4],mp:45,b:70,l:26,ap:.42},
      {n:'هلال القمر',d:'هلال ينزل على المكان، يضر ويشلّ الأعداء لحظة، ويديها درع.',aim:'point',rng:10.5,r:3.3,cd:[12,11,10,9,8],mp:60,b:95,l:42,ap:.6,stun:1.1,sh:110,shL:45},
      {n:'الثقب الأسود',d:'ثقب يسحب الأعداء لمركزه ويضربهم باستمرار.',aim:'point',rng:12.5,r:5.6,cd:[45,39,33],mp:120,b:58,l:32,ap:.32}]},
 borgan:{n:'بورغان',en:'Borgan',title:'حصن الشمال',role:'دبابة',rk:'tank',spec:'حماية / تحكم',pas:{n:'جلد الجليد',d:'كل 9 ثواني من غير ضرر ياخد درع 9% من دمه، واللي يضربه عن قرب يتبطّأ.'},lane:'roam',hp:2250,hpL:215,atk:98,atkL:6,arm:46,armL:5.5,spd:6.8,range:2.8,as:.78,col:'#58a8ff',st:[10,5,7,5],
  story:'ملك قلعة الجليد. درعه ما اتكسرش من مية سنة.',
  sk:[{n:'مطرقة الجليد',d:'يخبط الأرض بالمطرقة ويبطّئ الأعداء.',aim:'dir',rng:4.6,w:7,cone:1,cd:[8,7.4,6.8,6.2,5.6],mp:40,b:95,l:38,atk:.55,hpk:.035,slow:.45},
      {n:'حصن الصقيع',d:'درع ضخم ويستفز الأعداء القريبين عشان يضربوه هو.',aim:'self',rng:5.4,cd:[15,14,13,12,11],mp:55,b:50,l:20,sh:200,shL:85,shHp:.12},
      {n:'غابة الأشواك',d:'أشواك جليد تطلع في خط مستقيم وترفع الأعداء.',aim:'dir',rng:15,w:3,cd:[44,38,32],mp:110,b:210,l:110,atk:.6,hpk:.05,stun:1.3}]},
 zafir:{n:'ظافر',en:'Zafir',title:'ظلّ الغابة',role:'سفّاح',rk:'ass',spec:'انقضاض / خطف',pas:{n:'ظلّ الغابة',d:'ضرباته من ورا الهدف أقوى 25%، وكل قتلة ترجّعله 15% من دمه.'},lane:'jungle',hp:1580,hpL:135,atk:128,atkL:10,arm:26,armL:3.2,spd:7.6,range:2.5,as:1.05,col:'#38f07c',st:[4,10,9,8],
  story:'محدش شاف وشّه. اللي شاف خناجره ما لحقش يحكي.',
  sk:[{n:'نصلا الزمرد',d:'ينقضّ للأمام ويضرب اللي حواليه. لو قتل بطل ترجع المهارة فورًا.',aim:'dir',rng:7,w:1.6,cd:[8,7.4,6.8,6.2,5.6],mp:35,b:105,l:42,atk:.95,dash:1},
      {n:'عباءة الظل',d:'يختفي ثانيتين ونص ويجري أسرع، والضربة الجاية ضررها مضاعف.',aim:'self',rng:0,cd:[16,15,14,13,12],mp:50,b:60,l:35,atk:.7},
      {n:'مخالب الريح',d:'ست طعنات خاطفة حوالين أقرب عدو، أقوى على اللي دمه قليل.',aim:'unit',rng:6.5,cd:[36,31,26],mp:90,b:46,l:25,atk:.4}]},
 cela:{n:'سيلا',en:'Cela',title:'جناح الفجر',role:'رامية',rk:'mm',spec:'هجوم بعيد / مطاردة',pas:{n:'ريش الفجر',d:'كل ضربة عادية تزوّد سرعة هجومها 5% لحد 6 مرات.'},lane:'bot',hp:1460,hpL:120,atk:116,atkL:9.5,arm:23,armL:2.9,spd:7.1,range:9,as:1.02,ranged:1,col:'#6fc0ff',st:[3,9,7,6],bonus:1,
  story:'قوسها من ريش طائر الفجر، وسهمها بيوصل قبل صوته.',
  sk:[{n:'وابل السهام',d:'ثلاث أسهم بلورية مع بعض.',aim:'dir',rng:13.5,w:2.4,cd:[7,6.5,6,5.5,5],mp:40,b:78,l:30,atk:.7},
      {n:'جناح الهلال',d:'قفزة خفيفة وسرعة هجوم زيادة 3 ثواني.',aim:'dir',rng:5.6,w:1,cd:[12,11,10,9,8],mp:35,b:0,l:0,dash:1},
      {n:'سهم السماء',d:'سهم ضخم يعبر الخريطة ويشلّ أول بطل يصيبه.',aim:'dir',rng:120,w:2.4,cd:[46,40,34],mp:100,b:260,l:135,atk:1.1,stun:1.2}]},
 sidra:{n:'سدرة',en:'Sidra',title:'حارسة الشجرة المباركة',role:'داعمة',rk:'sup',spec:'شفاء / حماية',pas:{n:'ندى السدرة',d:'كل ما مهارتها تصيب عدو أو تساعد زميل، أضعف زميل قريب بيرجعله 4% من دمه.'},lane:'roam',hp:1560,hpL:130,atk:70,atkL:4,ap:80,apL:12,arm:26,armL:3.2,spd:7.0,range:8,as:.85,ranged:1,magic:1,col:'#ff8fa8',st:[5,4,9,4],
  story:'لما اتولدت، شجرة السدر اللي في نص الواحة فتّحت في عز الشتاء. من يومها والورد بيطلع مكان ما بتمشي.',
  sk:[{n:'نسمة الورد',d:'موجة ورد تعدّي من الكل: تضر الأعداء وترجّع دم للزمايل اللي في طريقها.',aim:'dir',rng:12,w:2.2,cd:[7,6.5,6,5.5,5],mp:50,b:80,l:34,ap:.55,hb:90,hl:38,hap:.45},
      {n:'درع البتلات',d:'درع ليها ولأضعف زميل قريب، ومعاه سرعة حركة ثانيتين.',aim:'self',rng:8,cd:[13,12,11,10,9],mp:60,b:0,l:0,sh:190,shL:80,shAp:.7},
      {n:'بستان الحياة',d:'وردة عملاقة تفتّح على الأرض: تثبّت الأعداء لحظة وتبطّئهم، وتشفي زمايلك 5 ثواني.',aim:'point',rng:11,r:5.2,cd:[50,44,38],mp:120,b:120,l:70,ap:.5,hb:55,hl:28,hap:.16,stun:1}]}};
export const IDS=Object.keys(HEROES);
/* items: s = stats */
export const ITEMS=[
 {id:'dagger',n:'خنجر البداية',c:350,cat:'atk',s:{atk:14}},
 {id:'ring',n:'خاتم الريح',c:450,cat:'atk',s:{as:.12}},
 {id:'mace',n:'مطرقة الغضب',c:830,cat:'atk',s:{atk:30,pen:.08},from:['dagger']},
 {id:'sword',n:'سيف الأثير',c:900,cat:'atk',s:{atk:38,cdr:.05},from:['dagger']},
 {id:'fang',n:'ناب الدم',c:1650,cat:'atk',s:{atk:62,ls:.16},from:['sword','dagger'],p:'سرقة حياة 16%'},
 {id:'bow',n:'قوس العاصفة',c:1550,cat:'atk',s:{atk:28,as:.4,crit:.12},from:['ring','dagger']},
 {id:'crit',n:'نصل النجمة',c:2050,cat:'atk',s:{atk:72,crit:.28},from:['mace','dagger'],p:'الضربة الحرجة ضعف الضرر'},
 {id:'axe',n:'فأس الجبابرة',c:1800,cat:'atk',s:{atk:55,hp:420,pen:.25},from:['mace','vest'],p:'يخترق 25% من الدرع'},
 {id:'sickle',n:'منجل الصياد',c:1950,cat:'atk',s:{atk:68,cdr:.1,pen:.1,hunt:1},from:['mace','dagger'],p:'لما مهارتك تصيب بطل، سرعتك تزيد 25% ثانيتين'},
 {id:'exec',n:'نصل الحسم',c:1950,cat:'atk',s:{atk:64,ls:.05,exe:.25},from:['sword','dagger'],p:'ضررك أعلى 25% على اللي دمه تحت النص'},
 {id:'spear',n:'رمح الريح',c:1850,cat:'atk',s:{as:.45,atk:18,spd:.35,wind:1},from:['ring','ring'],p:'كل ثالث ضربة عادية تنط على 3 أعداء قريبين'},
 {id:'dusk',n:'نصل الغسق',c:1900,cat:'atk',s:{atk:45,hp:400,arm:15,cdr:.08,dusk:1},from:['mace','vest'],p:'بعد أي مهارة، الضربة الجاية ضررها زيادة 70% من هجومك'},
 {id:'wand',n:'عصا المبتدئ',c:400,cat:'mag',s:{ap:24}},
 {id:'book',n:'كتاب الحكمة',c:450,cat:'mag',s:{ap:14,cdr:.05}},
 {id:'orb',n:'كرة الفراغ',c:1000,cat:'mag',s:{ap:62,mp:250},from:['wand']},
 {id:'tome',n:'كتاب الكسوف',c:1600,cat:'mag',s:{ap:85,cdr:.14},from:['orb','book']},
 {id:'thunder',n:'صولجان الرعد',c:1900,cat:'mag',s:{ap:75,mp:300,spd:.3,bolt:1},from:['orb','book'],p:'كل 6 ثواني مهارتك تنزّل صاعقة على لحد 3 أعداء'},
 {id:'frost',n:'عصا الصقيع',c:1750,cat:'mag',s:{ap:70,hp:500,frost:1},from:['wand','vest'],p:'المهارات تبطّئ الأعداء 22% ثانية ونص'},
 {id:'staff',n:'صولجان الأسياد',c:2200,cat:'mag',s:{ap:150},from:['orb','wand']},
 {id:'crystal',n:'البلورة المقدسة',c:2150,cat:'mag',s:{ap:95,apk:.22},from:['orb','wand'],p:'قوتك السحرية كلها تزيد 22%'},
 {id:'eye',n:'عين العرّاف',c:1900,cat:'mag',s:{ap:70,mpen:.4},from:['orb','book'],p:'يخترق 40% من المقاومة السحرية'},
 {id:'mask',n:'بلورة الروح',c:1750,cat:'mag',s:{ap:80,hp:380,ls:.14},from:['orb','vest'],p:'المهارات ترجّع 14% دم'},
 {id:'shield',n:'درع الحارس',c:450,cat:'def',s:{arm:16}},
 {id:'vest',n:'صديري الجلد',c:400,cat:'def',s:{hp:230}},
 {id:'cloak',n:'عباءة المسافر',c:850,cat:'def',s:{arm:18,hp:220},from:['vest']},
 {id:'plate',n:'صدر الجليد',c:1450,cat:'def',s:{arm:48,hp:350,cdr:.08},from:['shield','vest']},
 {id:'heart',n:'قلب العملاق',c:1850,cat:'def',s:{hp:1150,reg:18},from:['vest','vest'],p:'تجديد دم مستمر'},
 {id:'thorn',n:'درع الأشواك',c:1700,cat:'def',s:{arm:72,thorn:.22},from:['shield','shield'],p:'يرجّع 22% من ضرر الهجوم'},
 {id:'wreath',n:'إكليل الشفاء',c:1700,cat:'def',s:{hp:600,arm:28,cdr:.08,healk:.3},from:['cloak','vest'],p:'أي شفاء أو درع عليك يزيد 30%'},
 {id:'wings',n:'أجنحة الملكة',c:1950,cat:'def',s:{atk:20,hp:700,cdr:.1,wings:1},from:['cloak','dagger'],p:'تحت 40% دم، الضرر عليك يقل 30%'},
 {id:'winter',n:'هالة الشتاء',c:1800,cat:'def',s:{arm:58,mp:300,cdr:.1,aura:1},from:['shield','book'],p:'الأعداء القريبين سرعة هجومهم تقل 25%'},
 {id:'aegis',n:'تاج الخلود',c:2100,cat:'def',s:{arm:35,hp:550,rez:1},from:['shield','cloak'],p:'يرجعك للحياة مرة كل 3 دقايق'},
 {id:'boots',n:'حذاء الريح',c:400,cat:'move',s:{spd:.6}},
 {id:'boots2',n:'حذاء الهجوم',c:900,cat:'move',s:{spd:.95,as:.18},from:['boots']},
 {id:'boots3',n:'حذاء الصمود',c:900,cat:'move',s:{spd:.95,arm:24},from:['boots']},
 {id:'boots4',n:'حذاء الأثير',c:900,cat:'move',s:{spd:.95,cdr:.12},from:['boots']},
 {id:'roam',n:'حذاء التجوال',c:900,cat:'move',s:{spd:1.05,hp:250,roam:1},from:['boots'],p:'ضرر زمايلك القريبين يزيد 8%، وتاخد ذهب مستمر من غير ما تضرب جنود'},
 {id:'jungle',n:'حذاء الأدغال',c:900,cat:'move',s:{spd:.95,atk:10,jg:.3},from:['boots'],need:'smite',p:'ضررك على الوحوش يزيد 30%. لازم معاه تعويذة القصاص'}];
export const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));export const BASIC=ITEMS.filter(i=>i.c<=1000&&i.cat!=='move').map(i=>i.id);
/* price after counting the parts already owned, and which parts are used up */
export function priceOf(id,items){const pool=[...items],use=[];const need=k=>{const f=ITEM[k].from||[];let c=ITEM[k].c;for(const q of f){const i=pool.indexOf(q);if(i>=0){pool.splice(i,1);use.push(q);c-=ITEM[q].c}else c-=ITEM[q].c-need(q)}return c};return{c:need(id),use}}
export const BUILD={aylin:['boots2','fang','bow','crit','exec','aegis'],cela:['boots2','spear','bow','crit','fang','wings'],azar:['boots3','dusk','axe','exec','wings','heart'],zafir:['jungle','sickle','exec','crit','axe','aegis'],nyra:['boots4','thunder','tome','crystal','eye','frost'],borgan:['roam','winter','plate','wreath','thorn','aegis'],sidra:['roam','wreath','tome','frost','winter','aegis']};
/* battle spells: one is picked before the match */
export const SPELLS={
 flash:{n:'وميض',d:'تختفي وتظهر على بعد 6 أمتار في اتجاه حركتك.',cd:75},
 sprint:{n:'السرعة',d:'سرعة حركتك تزيد 50% لمدة 6 ثواني وما تتبطّأش.',cd:70},
 heal:{n:'الشفاء',d:'ترجّع 22% من دمك و12% لزمايلك القريبين.',cd:60},
 smite:{n:'القصاص',d:'ضرر حقيقي ضخم على أقرب وحش، ولو بطل يتبطّأ. يزوّد ضررك على الوحوش 35%.',cd:32},
 execute:{n:'الإعدام',d:'ضرر حقيقي على أقرب بطل، أقوى كل ما دمه يقل. لو قتلته الانتظار يقل 40%.',cd:68},
 aegis:{n:'الدرع',d:'درع كبير 5 ثواني ليك ولأقرب زميل.',cd:62},
 purify:{n:'التطهير',d:'تفك أي شلل أو تبطيء، ومناعة ثانية ونص. تشتغل وإنت مشلول.',cd:72},
 petrify:{n:'التحجير',d:'تشلّ الأعداء اللي حواليك أقل من ثانية وتبطّئهم.',cd:70},
 inspire:{n:'الحماس',d:'سرعة هجومك تزيد 60% وتخترق نص الدرع 5 ثواني.',cd:58},
 vengeance:{n:'الانتقام',d:'الضرر عليك يقل 35% لمدة 4 ثواني، ونسبة منه ترجع للي ضربك.',cd:66},
 flame:{n:'طلقة اللهب',d:'قذيفة نار تحرق أول بطل وتزقه لورا.',cd:48},
 arrival:{n:'الانتقال',d:'بعد 3 ثواني تنتقل لأقرب برج ليك من خط المواجهة في مسارك.',cd:80}};
export const MYSPELL={aylin:'inspire',cela:'purify',azar:'vengeance',nyra:'flash',borgan:'petrify',zafir:'smite',sidra:'heal'};
export const LANE={top:'مسار الخبرة',mid:'المسار الأوسط',bot:'مسار الذهب',jungle:'الأدغال',roam:'التجوال'};
export const LANED={top:'خبرة أسرع. مناسب للمحارب.',mid:'أقصر مسار. مناسب للساحر.',bot:'ذهب أكتر من الجنود. مناسب للرامي.',jungle:'قتل الوحوش بتعويذة القصاص. مناسب للسفّاح.',roam:'تتنقل بين المسارات وتحمي زمايلك. للدبابة والداعم.'};
export const ROLE={mm:'رامي',tank:'دبابة',fight:'محارب',mage:'ساحر',ass:'سفّاح',sup:'داعم'};
export const RANKS=['برونزي','فضي','ذهبي','بلاتيني','ماسي','أستاذ','أسطوري','أثيري'],DIVS=['III','II','I'];
export const rankOf=st=>{const t=Math.min(7,Math.floor(st/12));return t===7?{t,div:'',star:st-84,of:0,n:RANKS[7]}:{t,div:DIVS[Math.floor(st%12/4)],star:st%4,of:4,n:RANKS[t]}};
export const CATS={atk:'هجوم',mag:'سحر',def:'دفاع',move:'حركة'};
/* emblems: a small stat page per role plus three talents, unlocked at levels 1, 4 and 8 */
export const EMB={
 all:{n:'العام',i:'i_crest',s:[['hp',40,10],['ad',1,.35],['reg',1,.3]]},
 tank:{n:'الدبابة',i:'o_tank',s:[['hp',60,14],['arm',2,.6],['reg',1,.4]]},
 ass:{n:'السفّاح',i:'o_ass',s:[['atk',2,.6],['pen',.01,.003],['spd',.05,.008]]},
 mage:{n:'الساحر',i:'o_mage',s:[['ap',4,1.2],['cdr',.01,.003],['mpen',.01,.003]]},
 fight:{n:'المحارب',i:'o_fight',s:[['atk',2,.6],['ls',.01,.002],['arm',1.5,.4]]},
 sup:{n:'الداعم',i:'o_sup',s:[['hp',40,9],['cdr',.01,.003],['healk',.02,.004]]},
 mm:{n:'الرامي',i:'o_mm',s:[['as',.015,.004],['atk',2,.5],['ls',.01,.002]]}};
export const EMAX=15,TALLV=[1,4,8],TAL=[
 [{n:'خفّة',i:'t_boots',d:'سرعة حركتك أعلى.',s:{spd:.22}},{n:'ضراوة',i:'t_sword',d:'هجوم أو قوة سحرية زيادة حسب بطلك.',s:{ad:9}},{n:'حيوية',i:'t_heart',d:'دم أكتر من أول المباراة.',s:{hp:160}},{n:'صلابة',i:'t_vest',d:'درع زيادة.',s:{arm:7}}],
 [{n:'تركيز',i:'t_book',d:'انتظار المهارات أقل 5%.',s:{cdr:.05}},{n:'عطش',i:'t_fang',d:'سرقة حياة 4%.',s:{ls:.04}},{n:'اختراق',i:'t_spear',d:'اختراق درع وسحر 6%.',s:{pen:.06,mpen:.06}},{n:'تجدد',i:'t_wreath',d:'دمك يرجع أسرع.',s:{reg:7}}],
 [{n:'صاعقة',i:'t_thunder',d:'ضربتك على بطل تعمل ضرر حقيقي إضافي. كل 12 ثانية.',k:'burst'},{n:'وليمة',i:'t_exec',d:'القتل أو المساعدة يرجّع 14% من دمك وطاقتك.',k:'feast'},{n:'الملاذ الأخير',i:'t_aegis',d:'لو دمك نزل تحت 30% تاخد درع. كل 45 ثانية.',k:'guard'},{n:'مطاردة',i:'t_wings',d:'إصابة بطل تسرّعك 18% لثانيتين. كل 8 ثواني.',k:'chase'}]];
export const TALDEF={all:[1,0,0],tank:[3,3,2],ass:[1,2,1],mage:[1,0,0],fight:[2,1,2],sup:[2,0,2],mm:[1,1,3]};
export const emStats=(id,lv)=>EMB[id].s.map(([k,b,p])=>[k,b+p*(lv-1)]);
export const emCost=lv=>({u:20+lv*14,g:80+lv*70});
export const STAT={atk:['هجوم',v=>'+'+v],ap:['قوة سحرية',v=>'+'+v],hp:['دم',v=>'+'+v],mp:['طاقة',v=>'+'+v],arm:['درع',v=>'+'+v],mpen:['اختراق سحري',v=>'+'+Math.round(v*100)+'%'],as:['سرعة هجوم',v=>'+'+Math.round(v*100)+'%'],crit:['ضربة حرجة',v=>'+'+Math.round(v*100)+'%'],cdr:['تقليل الانتظار',v=>'+'+Math.round(v*100)+'%'],spd:['سرعة حركة',v=>'+'+Math.round(v*10)],reg:['تجديد دم',v=>'+'+v],ls:['سرقة حياة',v=>'+'+Math.round(v*100)+'%'],pen:['اختراق درع',v=>'+'+Math.round(v*100)+'%'],healk:['قوة الشفاء',v=>'+'+Math.round(v*100)+'%'],ad:['قوة متكيّفة',v=>'+'+v]};
export const MODES={
 classic:{n:'كلاسيك',s:'5 ضد 5 · ثلاث مسارات',d:'مباراة كاملة من غير تأثير على رتبتك.',gold:1.15,wave:26,k:1},
 rank:{n:'رانك',s:'العب على رتبتك',d:'الفوز بنجمة، والخسارة تنقص نجمة.',gold:1.15,wave:26,k:1},
 brawl:{n:'مشاجرة',s:'خريطة بمسار واحد',d:'جسر ضيق، بداية قوية، ومن غير استرجاع.',gold:1.9,wave:18,k:.62,brawl:1},
 arcade:{n:'فوضى الأثير',s:'مهارات من غير طاقة',d:'انتظار المهارات أقل 60%، والطاقة ببلاش.',gold:1.9,wave:20,k:.75,may:1},
 custom:{n:'مخصص',s:'على مزاجك',d:'اختار عدد اللاعبين والخريطة والذهب وقوة الأعداء.',gold:1.15,wave:24,k:.9},
 train:{n:'تدريب',s:'أعداء سهلين',d:'جرّب أي بطل، حتى اللي لسه ما اشتريتوش.',gold:1.6,wave:24,k:.8,diff:0}};
export const MAPS={forest:{n:'غابة الأثير',s:'صباح مشمس'},desert:{n:'واحة الرمال',s:'رمال وحرّ'},ice:{n:'قمم الجليد',s:'ثلج بينزل'},night:{n:'ليل الكسوف',s:'ضوء قمر ويراعات'}};
export const FREE=['aylin','azar','nyra','borgan'],HPRICE={zafir:{g:1600,d:90},cela:{g:1600,d:90},sidra:{g:2000,d:110},aylin:{g:1200,d:70},azar:{g:1200,d:70},nyra:{g:1200,d:70},borgan:{g:1200,d:70}};
export const DIFF=['سهل','متوسط','صعب'];
export const MON={wolf:{n:'ذئب الظل',hp:900,atk:62,g:75,x:90,r:1.2,h:3.7},toad:{n:'ضفدع البلور',hp:1150,atk:70,g:85,x:100,r:1.4,h:3.6},golem:{n:'غول الصخر',hp:1350,atk:76,g:95,x:110,r:1.5,h:4.2},bird:{n:'طائر الجمر',hp:900,atk:74,g:80,x:95,r:1.3,h:4},treant:{n:'حارس الغابة',hp:2000,atk:98,g:120,x:150,r:1.7,h:5.4,buff:'red'},crystal:{n:'عملاق البلور',hp:2000,atk:92,g:120,x:150,r:1.7,h:5.2,buff:'blue'},cobra:{n:'الكوبرا الملكية',hp:9500,atk:235,g:260,x:420,r:2.6,h:8.6,boss:1},dragon:{n:'تنين الحمم',hp:6200,atk:185,g:190,x:320,r:2.7,h:8.4,boss:1}};
