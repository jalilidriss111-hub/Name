'use strict';
/* ===== CORE: utils, i18n, data, state, save ===== */
const $=s=>document.querySelector(s),rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let LANG='en';
const I18N={en:{
title:'ModGarage',sub:'Realistic Tuning & Sound Sim',newgame:'New Game',cont:'Continue / Load',about:'About',lang:'العربية',skip:'Skip',resume:'Resume',save:'Save',load:'Load',slot:'Slot',empty:'Empty',quit:'Quit to menu',
money:'Cash',day:'Day',rep:'Reputation',level:'Garage Lv',clout:'Clout',checklist:'Live checklist',nojob:'No active job — check PC messages',
e_use:'Use PC',e_open:'Open box',e_pick:'Pick up',e_trash:'Dispose',e_shelf:'Shelf',e_place:'Put items on shelf',e_car:'Work on car',e_unload:'Unload parts into garage',e_led:'Install LED tube',e_kit:'Build shelf',e_radio:'Place garage speaker',e_radio2:'Garage speaker (music)',e_empty:'Hands full',e_sofa:'Sofa',e_photo:'Photo mode',
photo_hint:'Photo mode: click / Enter to shoot, Esc to cancel',photo_ok:'Photo saved! Post it from the Social app.',
nofree:'No free bay for this car',need_tools:'Buy the Mechanic Tool Set first!',need_part:'Missing part: {0}',
tut1:'Look around with the mouse and walk with WASD (Shift to run). Click the game to capture the mouse.',tut2:'The garage is a mess. Pick up trash (E) and dump it in the green bin. Clear 3 pieces.',tut3:'Sit at the desk (E) and open the PC. Buy 3 LED tubes and the Tool Set from Store.',tut4:'Wait for the delivery outside the door, open the box (E), pick it up and bring it to the shelf (E).',tut5:'Install LED tubes into dead ceiling fixtures (E).',tut6:'Check Messages on the PC and accept your first customer. Then work on the car (E).',tutdone:'Tutorial complete — build your garage empire!',tutskip:'Skip tutorial',
cine1:'Another long day… the shop I worked at just closed.',cine2:'Wait — a garage for rent, right on this street.',cine3:'It is run down, but the rent is low and I have a little savings.',cine4:'Time to open my own tuning shop.',
a_msg:'Messages',a_store:'Parts Store',a_social:'Car-Reels',a_garage:'Garage & Bills',a_music:'Music',a_set:'Settings',
nomsg:'No messages yet. Customers will write soon.',accept:'Accept',decline:'Decline',
k_tint:'window tint',k_ppf:'full PPF wrap',k_body:'a rear spoiler install',k_interior:'new interior trim',k_audio1:'a Stage 1 sound system (door speakers + sub + amp)',k_audio2:'a Stage 2 sound system (doors, tweeters, sub, amp)',
msg_t:'Hi, I drive a {0}. I would like {1}. I can pay ${2}.',
cart:'Cart',checkout:'Checkout (+$5 delivery)',empty_cart:'Cart is empty',add:'Add',total:'Total',ordered:'Order placed. Delivery arrives outside shortly.',delivered:'📦 Delivery arrived outside the shop!',
nomoney:'Not enough cash',seller:'Seller',rated:'Rated',real:'Real',fake:'Counterfeit',std:'Standard',gen:'Genuine',sus:'⚠ looks suspicious',
stock:'Stock',nostock:'Nothing in stock',
posts:'Posts',takephoto:'Take photos in the garage with P. They show up here.',post:'Post',nophotos:'No photos yet — press P in the garage.',likes:'likes',views:'views',
bills:'Bills',pay:'Pay',unpaid:'Unpaid',upg:'Upgrades',buy:'Buy',owned:'Owned',rename:'Rename garage',apply:'Apply',sign:'Sign style',wall:'Wall paint',
u_hex:'Hexagonal LED lights',u_bay:'Second work bay (expand floor)',u_worker:'Hire a worker (auto-unpacks deliveries & tidies, $40/day)',u_branch:'Open a second branch',
rent:'Rent',util:'Utilities',wages:'Wages',fine:'Late fee',
src:'Source',s_synth:'Built-in bass test track',s_file:'My audio file',pickfile:'Choose audio file',yt:'YouTube link',ytnote:'YouTube playback is blocked inside this sandboxed page. It works in a standalone web/APK build.',play:'Play',stop:'Stop',
musvol:'Music volume',sfxvol:'SFX volume',gfx:'Graphics',shadows:'Shadows',res:'Resolution',lighting:'Lighting',cone:'Speaker cone physics',off:'Off',low:'Low',med:'Medium',high:'High',audio:'Audio',language:'Language',
about_t:'ModGarage v0.1 — a browser prototype built with Three.js and WebAudio. Controls: WASD move, Shift run, Mouse look (click to capture), E interact, P photo, Esc pause.',
saved:'Game saved',loaded:'Game loaded',nosave:'No save in this slot',
j_title:'Job',parts:'Parts',steps:'Steps',deliver:'Deliver car',notready:'Finish all steps first',
s_prep:'Clean & prep surfaces',s_tint:'Apply window tint',s_ppf:'Apply PPF film',s_bolts:'Remove bumper bolts',s_fit:'Fit the part',s_torque:'Torque all bolts',s_panels:'Remove door panels / trim',s_fitI:'Fit interior trim',s_mount:'Mount speakers, sub & amp',s_wire:'Wire power, ground, RCA & speakers',s_test:'Head unit tuning & channel test',
hold:'Hold to do',done:'Done',mount:'Mount',remove:'Remove',slotempty:'— empty —',blown:'BLOWN',healthy:'OK',
z_FLm:'Front-L door mid',z_FRm:'Front-R door mid',z_RLm:'Rear-L deck mid',z_RRm:'Rear-R deck mid',z_FLt:'Dash tweeter L',z_FRt:'Dash tweeter R',z_RLt:'Rear tweeter L',z_RRt:'Rear tweeter R',z_SUB:'Trunk subwoofer',z_AMP:'Trunk amplifier',
w_power:'Power (+12V fused)',w_gnd:'Ground (chassis)',w_rca:'RCA signal',w_spk:'Speaker wires',w_help:'Pick a wire, then click the matching terminal on the amp.',w_ok:'Wiring complete!',w_bad:'Wrong terminal! That could short the system. Fuse replaced (-$5).',
hu:'Head unit',vol:'Volume',bass:'Bass',mid:'Mid',treble:'Treble',bal:'Balance L/R',fader:'Fader F/R',testch:'Test channel',tested:'tested',diag:'Diagnostics',nodiag:'No faults.',
d_blown:'{0} BLOWN. Cone torn at ~{1}W while its real rating is {2}W (label says {3}W). {4}',d_fake:'It was a counterfeit part — real capacity is far below the label.',d_over:'The amp delivers more power than this driver can take: lower bass/volume or fit a stronger speaker.',d_nopwr:'Amp has no power/ground/signal wired — only head-unit power ({0}W) reaches speakers.',
review:'Customer review',stars:'Rating',paid:'Paid',rejected:'Work rejected — no payment.',
r1:'Great work, everything sounds and looks perfect!',r2:'Good job, though I noticed some cheap parts.',r3:'Parts felt counterfeit and quality is poor.',r4:'You blew my speaker! Unacceptable.',r5:'Garage was messy, but the job is fine.',r6:'Not everything I asked for was finished.',
bill_due:'Bills are due! Pay them from the PC.',newmsg:'📩 New customer message',lvup:'Garage level up! Better appraisal skills unlocked.',branch_win:'You opened a second branch — you are a tuning mogul!',
hintL2:'Lv2: you can spot suspicious listings',hintL3:'Lv3: full appraisal — tiers revealed',clean:'Cleanliness',st_floor:'Flooring',st_wall:'Walls',st_shelf:'Shelves',st_pc:'Computer',st_door:'Garage door',st_container:'Container',e_swap:'Replace light',e_on:'Turn light on',e_off:'Turn light off',need_light:'buy a light',e_lightson:'Lights ON',e_lightsoff:'Lights OFF',door_open:'Open garage door',door_close:'Close garage door',door_block:'Something is in the doorway',e_sleep:'Sleep until morning',e_toilet:'Use toilet',e_wash:'Wash up',e_shower:'Take a shower',e_eat:'Eat a snack ($4)',e_coffee:'Make coffee ($2)',e_cdopen:'Open container door',e_cdclose:'Close container door',e_clights:'Container light',slept:'You slept well. A new day begins.',m_toilet:'Flushed.',m_wash:'Fresh and clean.',m_shower:'Hot shower — you feel great.',m_eat:'Tasty snack.',m_coffee:'Coffee boost!',tired:'You are exhausted — go sleep in the container!',stat_en:'Energy',stat_hy:'Hygiene',tr1:'Rent a run-down garage. Build your own tuning empire.',tr2:'Order parts online — but beware of counterfeits.',tr3:'Tint, PPF wraps, body kits and custom builds.',tr4:'Wire real car audio. Push it too hard and cones blow.',tr5:'Day & night, social clout, a shop that never sleeps.',c_tools:'Tools & Setup',c_film:'Films',c_body:'Body & Interior',c_audio:'Car Audio',c_room:'Garage Decor'
},ar:{
title:'مود جاراج',sub:'محاكي التعديل والصوتيات الواقعي',newgame:'لعبة جديدة',cont:'متابعة / تحميل',about:'حول اللعبة',lang:'English',skip:'تخطي',resume:'متابعة',save:'حفظ',load:'تحميل',slot:'خانة',empty:'فارغة',quit:'الخروج للقائمة',
money:'المال',day:'اليوم',rep:'السمعة',level:'مستوى الورشة',clout:'الشهرة',checklist:'قائمة المتابعة',nojob:'لا توجد مهمة — راجع رسائل الكمبيوتر',
e_use:'استخدم الكمبيوتر',e_open:'افتح الصندوق',e_pick:'التقط',e_trash:'ارمِ',e_shelf:'الرف',e_place:'ضع القطع على الرف',e_car:'اعمل على السيارة',e_unload:'أفرغ القطع في الورشة',e_led:'ركّب أنبوب LED',e_kit:'ركّب الرف',e_radio:'ضع سماعة الورشة',e_radio2:'سماعة الورشة (موسيقى)',e_empty:'يداك مشغولتان',e_sofa:'أريكة',e_photo:'وضع التصوير',
photo_hint:'وضع التصوير: انقر / Enter للالتقاط، Esc للإلغاء',photo_ok:'تم حفظ الصورة! انشرها من تطبيق السوشيال.',
nofree:'لا توجد منصة فارغة لهذه السيارة',need_tools:'اشترِ طقم العدة أولاً!',need_part:'قطعة ناقصة: {0}',
tut1:'انظر بالماوس وتحرك بـ WASD (Shift للركض). انقر على اللعبة لالتقاط الماوس.',tut2:'الورشة فوضى. التقط القمامة (E) وارمها في الحاوية الخضراء. نظّف 3 قطع.',tut3:'اجلس عند المكتب (E) وافتح الكمبيوتر. اشترِ 3 أنابيب LED وطقم العدة من المتجر.',tut4:'انتظر التوصيل خارج الباب، افتح الصندوق (E)، التقطه وضعه على الرف (E).',tut5:'ركّب أنابيب LED في تجهيزات السقف المعطلة (E).',tut6:'افتح الرسائل واقبل أول زبون. ثم اعمل على السيارة (E).',tutdone:'انتهى الشرح — ابنِ إمبراطوريتك!',tutskip:'تخطي الشرح',
cine1:'يوم طويل آخر… المحل الذي كنت أعمل فيه أغلق للتو.',cine2:'انتظر — ورشة للإيجار في هذا الشارع تماماً.',cine3:'متهالكة، لكن الإيجار منخفض ومعي بعض المدخرات.',cine4:'حان وقت فتح ورشة التعديل الخاصة بي.',
a_msg:'الرسائل',a_store:'متجر القطع',a_social:'ريلز السيارات',a_garage:'الورشة والفواتير',a_music:'الموسيقى',a_set:'الإعدادات',
nomsg:'لا رسائل بعد. سيراسلك الزبائن قريباً.',accept:'قبول',decline:'رفض',
k_tint:'تظليل زجاج',k_ppf:'تغليف كامل PPF',k_body:'تركيب سبويلر خلفي',k_interior:'طقم تجليد داخلي جديد',k_audio1:'نظام صوت المرحلة 1 (سماعات أبواب + صب + أمبليفاير)',k_audio2:'نظام صوت المرحلة 2 (أبواب، تويترات، صب، أمبليفاير)',
msg_t:'مرحباً، أقود {0}. أريد {1}. أستطيع الدفع ${2}.',
cart:'السلة',checkout:'إتمام الشراء (+5$ توصيل)',empty_cart:'السلة فارغة',add:'أضف',total:'المجموع',ordered:'تم الطلب. سيصل التوصيل خارج الورشة قريباً.',delivered:'📦 وصل التوصيل خارج الورشة!',
nomoney:'المال غير كافٍ',seller:'البائع',rated:'المعلن',real:'الفعلي',fake:'مقلّد',std:'عادي',gen:'أصلي',sus:'⚠ يبدو مشبوهاً',
stock:'المخزون',nostock:'لا شيء في المخزون',
posts:'المنشورات',takephoto:'التقط صوراً في الورشة بالزر P وستظهر هنا.',post:'انشر',nophotos:'لا صور بعد — اضغط P في الورشة.',likes:'إعجاب',views:'مشاهدة',
bills:'الفواتير',pay:'ادفع',unpaid:'غير مدفوع',upg:'الترقيات',buy:'شراء',owned:'مملوك',rename:'إعادة تسمية الورشة',apply:'تطبيق',sign:'نمط اللافتة',wall:'طلاء الجدران',
u_hex:'إضاءة LED سداسية',u_bay:'منصة عمل ثانية (توسيع المساحة)',u_worker:'وظّف عاملاً (يفتح الصناديق ويرتب، 40$/يوم)',u_branch:'افتح فرعاً ثانياً',
rent:'الإيجار',util:'الخدمات',wages:'الأجور',fine:'غرامة تأخير',
src:'المصدر',s_synth:'مقطع اختبار الباس المدمج',s_file:'ملفي الصوتي',pickfile:'اختر ملفاً صوتياً',yt:'رابط يوتيوب',ytnote:'تشغيل يوتيوب محجوب داخل هذه الصفحة المعزولة. يعمل في نسخة الويب المستقلة أو APK.',play:'تشغيل',stop:'إيقاف',
musvol:'صوت الموسيقى',sfxvol:'صوت المؤثرات',gfx:'الرسومات',shadows:'الظلال',res:'الدقة',lighting:'الإضاءة',cone:'فيزياء مخروط السماعة',off:'إيقاف',low:'منخفض',med:'متوسط',high:'عالٍ',audio:'الصوت',language:'اللغة',
about_t:'مود جاراج v0.1 — نموذج للمتصفح بتقنية Three.js و WebAudio. التحكم: WASD حركة، Shift ركض، الماوس للنظر (انقر للالتقاط)، E تفاعل، P تصوير، Esc إيقاف مؤقت.',
saved:'تم حفظ اللعبة',loaded:'تم تحميل اللعبة',nosave:'لا حفظ في هذه الخانة',
j_title:'المهمة',parts:'القطع',steps:'الخطوات',deliver:'تسليم السيارة',notready:'أنهِ كل الخطوات أولاً',
s_prep:'تنظيف وتجهيز الأسطح',s_tint:'تركيب تظليل الزجاج',s_ppf:'تركيب فيلم PPF',s_bolts:'فك براغي المصد',s_fit:'تركيب القطعة',s_torque:'شد كل البراغي',s_panels:'فك تجليد الأبواب',s_fitI:'تركيب التجليد الداخلي',s_mount:'تركيب السماعات والصب والأمبليفاير',s_wire:'توصيل الطاقة والأرضي وRCA والسماعات',s_test:'ضبط الراديو واختبار القنوات',
hold:'اضغط مطولاً',done:'تم',mount:'ركّب',remove:'أزل',slotempty:'— فارغ —',blown:'محترقة',healthy:'سليمة',
z_FLm:'ميد باب أمامي يسار',z_FRm:'ميد باب أمامي يمين',z_RLm:'ميد خلفي يسار',z_RRm:'ميد خلفي يمين',z_FLt:'تويتر تابلوه يسار',z_FRt:'تويتر تابلوه يمين',z_RLt:'تويتر خلفي يسار',z_RRt:'تويتر خلفي يمين',z_SUB:'صب الشنطة',z_AMP:'أمبليفاير الشنطة',
w_power:'الطاقة (+12V مع فيوز)',w_gnd:'الأرضي (هيكل)',w_rca:'إشارة RCA',w_spk:'أسلاك السماعات',w_help:'اختر سلكاً ثم انقر الطرف المناسب على الأمبليفاير.',w_ok:'اكتمل التوصيل!',w_bad:'طرف خاطئ! قد يسبب ماساً. تم تبديل الفيوز (-5$).',
hu:'الراديو',vol:'الصوت',bass:'الباس',mid:'الميد',treble:'الحدة',bal:'التوازن يمين/يسار',fader:'الفيدر أمام/خلف',testch:'اختبار القناة',tested:'تم اختبارها',diag:'التشخيص',nodiag:'لا أعطال.',
d_blown:'{0} احترقت. تمزق المخروط عند ~{1}واط بينما قدرتها الفعلية {2}واط (المكتوب {3}واط). {4}',d_fake:'كانت قطعة مقلدة — قدرتها الحقيقية أقل بكثير من المكتوب.',d_over:'الأمبليفاير يعطي قدرة أكبر مما تتحمله السماعة: خفّض الباس/الصوت أو ركّب سماعة أقوى.',d_nopwr:'الأمبليفاير بلا طاقة/أرضي/إشارة — تصل للسماعات قدرة الراديو فقط ({0}واط).',
review:'تقييم الزبون',stars:'التقييم',paid:'المدفوع',rejected:'تم رفض العمل — لا دفع.',
r1:'عمل رائع، كل شيء يبدو ويُسمع ممتازاً!',r2:'عمل جيد لكن لاحظت قطعاً رخيصة.',r3:'القطع تبدو مقلدة والجودة سيئة.',r4:'احرقت سماعتي! غير مقبول.',r5:'الورشة كانت فوضوية، لكن العمل جيد.',r6:'لم يكتمل كل ما طلبته.',
bill_due:'الفواتير مستحقة! ادفعها من الكمبيوتر.',newmsg:'📩 رسالة زبون جديدة',lvup:'ارتفع مستوى الورشة! مهارات تقييم أفضل.',branch_win:'فتحت فرعاً ثانياً — أنت ملك التعديل!',
hintL2:'م2: تكشف القوائم المشبوهة',hintL3:'م3: تقييم كامل — تظهر الدرجات',clean:'النظافة',st_floor:'الأرضية',st_wall:'الجدران',st_shelf:'الرفوف',st_pc:'الكمبيوتر',st_door:'باب الورشة',st_container:'الكونتينر',e_swap:'استبدل الإضاءة',e_on:'شغّل الإضاءة',e_off:'أطفئ الإضاءة',need_light:'اشترِ إضاءة',e_lightson:'الأضواء تعمل',e_lightsoff:'الأضواء مطفأة',door_open:'افتح باب الورشة',door_close:'أغلق باب الورشة',door_block:'هناك شيء في المدخل',e_sleep:'نم حتى الصباح',e_toilet:'استخدم المرحاض',e_wash:'اغسل وجهك',e_shower:'خذ حماماً',e_eat:'تناول وجبة خفيفة (4$)',e_coffee:'اصنع قهوة (2$)',e_cdopen:'افتح باب الكونتينر',e_cdclose:'أغلق باب الكونتينر',e_clights:'إضاءة الكونتينر',slept:'نمت جيداً. يوم جديد يبدأ.',m_toilet:'تم.',m_wash:'منعش ونظيف.',m_shower:'حمام ساخن — تشعر بالروعة.',m_eat:'وجبة لذيذة.',m_coffee:'دفعة قهوة!',tired:'أنت منهك — نم في الكونتينر!',stat_en:'الطاقة',stat_hy:'النظافة',tr1:'استأجر ورشة متهالكة. ابنِ إمبراطورية التعديل الخاصة بك.',tr2:'اطلب القطع من الإنترنت — لكن احذر المقلّد.',tr3:'تظليل، أغلفة PPF، قطع هيكل وتعديلات مخصصة.',tr4:'ركّب صوتيات حقيقية. ارفع الصوت أكثر من اللازم وتنفجر السماعات.',tr5:'ليل ونهار، شهرة على السوشيال، وورشة لا تنام.',c_tools:'أدوات وتجهيز',c_film:'أفلام',c_body:'هيكل وداخلية',c_audio:'صوتيات السيارة',c_room:'ديكور الورشة'}};
const t=(k,...a)=>{let s=I18N[LANG][k]??I18N.en[k]??k;a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s};
/* ---- catalog ---- */
const ITEMS=[
{id:'led',n:['LED Tube Light','أنبوب إضاءة LED'],p:25,cat:'tools',light:{shape:'tube',color:0xfff3dd,intensity:1.1}},{id:'hexled',n:['Hex LED Panel','لوحة LED سداسية'],p:55,cat:'tools',light:{shape:'hex',color:0xbfe8ff,emissive:0xa6e3ff,intensity:1.35}},{id:'tools',n:['Mechanic Tool Set','طقم عدة ميكانيكي'],p:90,cat:'tools'},{id:'shelfkit',n:['Shelf Kit','طقم رف'],p:60,cat:'tools'},
{id:'tint',n:['Window Tint Film','فيلم تظليل'],p:45,cat:'film',tiered:1},{id:'ppf',n:['PPF Roll','رول PPF'],p:140,cat:'film',tiered:1},
{id:'spoiler',n:['Rear Spoiler','سبويلر خلفي'],p:180,cat:'body',tiered:1},{id:'trim',n:['Interior Trim Kit','طقم تجليد داخلي'],p:110,cat:'body',tiered:1},
{id:'tw',n:['Tweeter','تويتر'],p:30,cat:'audio',tiered:1,rms:40},{id:'mid',n:['Mid-range Driver','سماعة ميد'],p:55,cat:'audio',tiered:1,rms:90},
{id:'sub',n:['12" Subwoofer','صب ووفر 12"'],p:130,cat:'audio',tiered:1,rms:300},{id:'amp',n:['Amplifier','أمبليفاير'.replace('ifier','يفاير')],p:160,cat:'audio',tiered:1,rms:500},{id:'wire',n:['Wiring Kit','طقم أسلاك'],p:40,cat:'audio'},
{id:'radio',n:['Garage Speaker','سماعة الورشة'],p:80,cat:'room',tiered:1,rms:60},{id:'sofa',n:['Sofa','أريكة'],p:220,cat:'room'},{id:'poster',n:['Poster','بوستر'],p:35,cat:'room'},{id:'plant',n:['Plant','نبتة'],p:25,cat:'room'}];
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const nm=i=>{const n=(ITEM[i.id||i]||i).n;return Array.isArray(n)?n[LANG==='ar'?1:0]:n};
const TM=[.75,1,1.6],TPW=[.45,1,1.25],TN=['fake','std','gen'],TCL=['f','s','g'];
const SELLERS=[{n:'ProParts',f:.03,g:.55},{n:'AutoMart',f:.2,g:.25},{n:'BargainBay',f:.6,g:.04}];
const cats=()=>[...new Set(ITEMS.map(i=>i.cat))];
const JK={
tint:{pay:[170,260],lv:1,w:4,steps:[['prep'],['tint','tint']]},
interior:{pay:[250,380],lv:1,w:2,steps:[['panels'],['fitI','trim']]},
body:{pay:[300,450],lv:1,w:2,steps:[['bolts'],['fit','spoiler'],['torque']]},
ppf:{pay:[420,620],lv:2,w:3,steps:[['prep'],['ppf','ppf']]},
audio1:{pay:[650,900],lv:2,w:3,steps:[['panels'],['mount'],['wire'],['test']],slots:['FLm','FRm','SUB','AMP']},
audio2:{pay:[1100,1500],lv:3,w:3,steps:[['panels'],['mount'],['wire'],['test']],slots:['FLm','FRm','FLt','FRt','SUB','AMP']}};
const SLOTTYPE=z=>z==='SUB'?'sub':z==='AMP'?'amp':z.endsWith('t')?'tw':'mid';
const CARDEFS=[['Zephyr RS','falcon',0,1],['Pixie S','pixie',1],['Vesper GT','vesper'],['Zippy 1.4','zippy'],['Voyager LX','voyager'],['Ridgeback 4x4','ridgeback'],['Hauler 500','hauler'],['Aurora SE','aurora'],['Summit X','summit'],['Drifter Wagon','drifter'],['Mini Dot','lp1',1],['City Bee','lp2',1],['Roadster Lite','lp3',1],['Cargo Mini','lp4']].map(([name,f,flip,ns])=>({name,flip:!!flip,noSpoiler:!!ns||/^lp/.test(f),glb:'models/car_'+f+'.glb',fit:{l:f==='pixie'?3.5:f==='hauler'?5:f==='falcon'?4:4.3}})),COLORS=[0xc41e3a,0x1e5bc4,0xe8e8e8,0x111111,0xf2b705,0x2f8f4e,0x8a8a92];
const NAMES=['Karim','Sofia','Omar','Lina','Yassine','Mia','Jack','Nadia','Amine','Chloe','Rayan','Dina'];
/* ---- state ---- */
const newState=()=>({v:1,money:1200,rep:0,clout:0,day:1,min:8*60,tools:false,lights:[0,0,0,0],shelf2:false,cleaned:[],xtrash:0,stock:[],orders:[],boxes:[],offers:[],jobs:[],cart:[],nextOffer:25,posts:[],photos:[],unpaid:[],market:null,
up:{name:'My Garage',sign:0,wall:0,floor:0,shelf:0,pc:0,door:0,container:0,own:[],bays:1,worker:false,branch:false},decor:{radio:null,sofa:false,poster:false,plant:false},tut:0,tutOn:true,stats:{jobs:0,stars:0},weather:0,door:1,lightsOn:1,fxOff:[0,0,0,0],cdoor:0,cLight:1,need:{energy:100,hygiene:100},nid:1,music:'synth',firstOffer:false,lvSeen:1});
let S=newState();
const DEF={shadow:2,res:1,light:2,cone:1,sfx:.7,music:.6};let SET={...DEF};
const level=()=>Math.min(5,1+Math.floor(S.rep/45));
const mem={};
const store={get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}return mem[k]??null},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}};
const saveGame=n=>{store.set('mg_slot'+n,JSON.stringify({s:S,at:Date.now()}));};
const readSlot=n=>{try{return JSON.parse(store.get('mg_slot'+n))}catch(e){return null}};
const saveSet=()=>store.set('mg_set',JSON.stringify({SET,LANG}));
try{const o=JSON.parse(store.get('mg_set'));if(o){SET={...DEF,...o.SET};LANG=o.LANG||'en'}}catch(e){}

/* ---- shared helpers ---- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const H_={}; /* UI action handlers (data-a="...") — mods & apps may add to it */
const itype=i=>{const d=ITEM[i.id||i];return(d&&d.type)||(i.id||i)};
const stockT=ty=>S.stock.filter(i=>itype(i)===ty).length;
/* ---- STYLES: every cosmetic object type is a list of definitions. Mods push more. ---- */
const STYLES={
 floor:[{id:'concrete',n:['Concrete','خرسانة'],price:0,map:'concrete'},{id:'planks',n:['Wood planks','ألواح خشب'],price:120,map:'planks',rough:.55},{id:'epoxy',n:['Dark epoxy','إيبوكسي داكن'],price:200,color:0x30343a,rough:.22,metal:.15}],
 wall:[{id:'grey',n:['Grey','رمادي'],price:0,color:0x8d8f94},{id:'blue',n:['Blue','أزرق'],price:40,color:0x3d5a80},{id:'brown',n:['Brown','بني'],price:40,color:0x6b4c3a},{id:'cream',n:['Cream','كريمي'],price:40,color:0xe0d9c8}],
 shelf:[{id:'metal',n:['Metal + wood','معدن وخشب'],price:0,frame:0x9aa1ab,board:0x6d5239},{id:'black',n:['Black steel','فولاذ أسود'],price:150,frame:0x222428,board:0x333840}],
 pc:[{id:'basic',n:['Basic desk PC','حاسوب مكتبي'],price:0,desk:0x5b3f2a,case:0x23262b},{id:'rgb',n:['Gaming RGB case','صندوق ألعاب RGB'],price:250,desk:0x1d2229,case:0x101014,glow:0x00ffd0}],
 door:[{id:'steel',n:['Steel grey','رمادي'],price:0,color:0x8a8f98},{id:'red',n:['Red','أحمر'],price:60,color:0xb02a2a},{id:'black',n:['Black','أسود'],price:60,color:0x1a1c20}],
 container:[{id:'blue',n:['Blue','أزرق'],price:0,color:0x2f5b8a},{id:'green',n:['Green','أخضر'],price:80,color:0x3b6b4a},{id:'orange',n:['Orange','برتقالي'],price:80,color:0xc2662a}]};
const sty=k=>STYLES[k][S.up[k]||0]||STYLES[k][0];
const sn=d=>Array.isArray(d.n)?d.n[LANG==='ar'?1:0]:(d.n||d.id);
/* ---- MOD API ---- */
const MG={hooks:{},inits:[],
 on(e,f){(this.hooks[e]=this.hooks[e]||[]).push(f)},
 emit(e,...a){(this.hooks[e]||[]).forEach(f=>{try{f(...a)}catch(x){console.error('[mod hook]',e,x)}})},
 register(m){const id=m.id||'mod';
  (m.items||[]).forEach(it=>{it.n=it.n||it.name||it.id;if(ITEM[it.id])Object.assign(ITEM[it.id],it);else{ITEMS.push(it);ITEM[it.id]=it}});
  (m.cars||[]).forEach(c=>{const i=CARDEFS.findIndex(x=>x.name===c.name);if(i>=0)CARDEFS[i]=c;else CARDEFS.push(c)});
  Object.entries(m.jobs||{}).forEach(([k,v])=>JK[k]=v);
  Object.entries(m.styles||{}).forEach(([k,arr])=>{STYLES[k]=STYLES[k]||[];arr.forEach(d=>{const i=STYLES[k].findIndex(x=>x.id===d.id);if(i>=0)STYLES[k][i]=d;else STYLES[k].push(d)})});
  Object.entries(m.i18n||{}).forEach(([l,o])=>Object.assign(I18N[l]=I18N[l]||{},o));
  (m.sellers||[]).forEach(x=>SELLERS.push(x));(m.names||[]).forEach(x=>NAMES.push(x));(m.apps||[]).forEach(a=>PC.register(a));
  Object.entries(m.on||{}).forEach(([e,f])=>this.on(e,f));if(m.init)this.inits.push(m.init);console.log('[ModGarage] mod loaded:',id)}};
window.MG=MG;
