import {useMemo,useRef,useState} from 'react';
import {Download,Lightbulb,Search,Sparkles,Volume2} from 'lucide-react';
import {speak} from '../lib/speech';
import {GRAMMAR_LIBRARY} from '../data/academyContentLibrary';

type Rule={
 id:string;ar:string;en:string;emoji:string;short:string;formula:string;
 examples:[string,string][];pitfalls:string[];task:string;
};

const RULES:Rule[]=[
 {id:'present-simple',ar:'المضارع البسيط',en:'Present Simple',emoji:'🌤️',
  short:'بنستخدمه للحقيقة الثابتة والعادة اللي بتتكرر كل فترة.',
  formula:'I / We / You / They + verb · He / She / It + verb + s',
  examples:[['I study English every day.','أنا بذاكر إنجليزي كل يوم.'],['She goes to school by bus.','هي بتروح المدرسة بالأتوبيس.'],['Water boils at 100°C.','المية بتغلي على ١٠٠ درجة.']],
  pitfalls:['ماتنسى الـ s مع he/she/it: he go ❌ → he goes ✅','في النفي والسؤال بنستخدم do/does: She does not go.'],
  task:'اكتب ٣ جمل عن يومك المعتاد باستخدام I / He / She.'},
 {id:'present-continuous',ar:'المضارع المستمر',en:'Present Continuous',emoji:'🏃',
  short:'حاجة بتحصل دلوقتي أو خطة قريبة جدًا.',
  formula:'am / is / are + verb + ing',
  examples:[['I am writing now.','أنا بكتب دلوقتي.'],['They are playing football.','هم بيلعبوا كورة.'],['We are meeting tomorrow.','إحنا هنقابل بعض بكرة.']],
  pitfalls:['كلمات الحالة (know, like, want) مش بتاخد ing: I am knowing ❌','متنساش am/is/are قبل الفعل.'],
  task:'وصّف ٣ حاجات بتعملها دلوقتي في هذه اللحظة.'},
 {id:'past-simple',ar:'الماضي البسيط',en:'Past Simple',emoji:'📜',
  short:'حاجة خلصت في وقت معين وانتهت خلاص.',
  formula:'verb + ed / irregular verb (go → went)',
  examples:[['I watched a film yesterday.','أنا اتفرجت على فيلم امبارح.'],['She went to Cairo last week.','هي راحت القاهرة الأسبوع اللي فات.'],['They did not come early.','هم مجيوش بدري.']],
  pitfalls:['السؤال: Did you go? مش Did you went?','الزمن بيتحدد بالكلام: yesterday, last week, ago.'],
  task:'اكتب ٣ جمل عن امبارح بالإنجليزي.'},
 {id:'past-continuous',ar:'الماضي المستمر',en:'Past Continuous',emoji:'🎞️',
  short:'كان بيحصل حاجة في وقت معين في الماضي وقطعه حدث تاني.',
  formula:'was / were + verb + ing',
  examples:[['I was studying at 8 p.m.','كنت بذاكر الساعة ٨ بالليل.'],['While she was cooking, he arrived.','وهي كانت بتطبخ، هو وصل.'],['They were not sleeping.','هم مكانوش نايمين.']],
  pitfalls:['While + past continuous · When + past simple.'],
  task:'احكي موقف حصل وانت بتذاكر باستخدام while.'},
 {id:'present-perfect',ar:'المضارع التام',en:'Present Perfect',emoji:'✅',
  short:'حاجة حصلت في الماضي ولسه لها تأثير أو أثر دلوقتي.',
  formula:'have / has + past participle (V3)',
  examples:[['I have finished my homework.','أنا خلّصت الواجب (ومازال النتيجة موجودة).'],['She has lived here since 2020.','هي ساكنة هنا من سنة ٢٠٢٠.'],['We have never seen this.','إحنا عمرنا ما شفنا ده.']],
  pitfalls:['since + نقطة بداية · for + مدة.','مابنستخدموش مع كلمة yesterday المحددة الماضية.'],
  task:'اكتب ٣ حاجات عملتها في حياتك واستخدم have/has.'},
 {id:'future-will',ar:'المستقبل will',en:'Future — will',emoji:'🔮',
  short:'قرار في اللحظة، أو وعد، أو توقع بدون خطة مسبقة.',
  formula:'will + base verb',
  examples:[['I will help you.','أنا هساعدك.'],['It will rain tomorrow.','هتمطر بكرة.'],['I will not forget.','أنا مش هنسى.']],
  pitfalls:['going to للخطة المسبقة: I am going to travel next month.'],
  task:'اكتب وعد واحد لنفسك بالـ will.'},
 {id:'future-going-to',ar:'المستقبل going to',en:'Future — going to',emoji:'🗺️',
  short:'خطة اتفقت عليها قبل الكلام أو شيء عليه دليل واضح.',
  formula:'am / is / are + going to + base verb',
  examples:[['I am going to study tonight.','أنا هخطط أذاكر النهارده.'],['Look at the clouds! It is going to rain.','بص على السحاب! هتمطر.']],
  pitfalls:['القرار اللحظي بالـ will مش going to.'],
  task:'اكتب خطتك بكرة بجملتين going to.'},
 {id:'comparatives',ar:'المقارنة والتفضيل',en:'Comparatives & Superlatives',emoji:'📊',
  short:'بنقارن بين حاجتين أو نختار الأفضل بين مجموعة.',
  formula:'short adj + er / est · long adj = more / most + adj',
  examples:[['Cairo is bigger than Giza.','القاهرة أكبر من الجيزة.'],['This is the most interesting book.','ده أكثر كتاب مشوّق.'],['She runs as fast as her brother.','هي بتجري بسرعة أخوها.']],
  pitfalls:['good → better → the best (مش gooder).','متجمعش الاتنين: more bigger ❌'],
  task:'قارن بين مادتين دراسيتين عندك.'},
 {id:'conditionals',ar:'الجمل الشرطية',en:'Conditionals',emoji:'🔀',
  short:'لو كذا… يبقى كذا. النوع الأول حقيقي، والتاني خيالي.',
  formula:'If + present, will · If + past, would + verb',
  examples:[['If you study, you will pass.','لو ذاكرت هتنجح.'],['If I were rich, I would travel.','لو كنت غني كنت سافرت.'],['If you heat ice, it melts.','لو سخّنت التلج بيسيح.']],
  pitfalls:['مع if مابنحطش will في الجزء الأول.'],
  task:'اكتب جملتين شرطيتين: واحدة حقيقية وواحدة خيالية.'},
 {id:'passive',ar:'المبني للمجهول',en:'Passive Voice',emoji:'⚙️',
  short:'بنخلي المفعول هو البطل، أو لما الفاعل مش مهم.',
  formula:'be + past participle (+ by)',
  examples:[['The homework was done.','الواجب اتعمل.'],['English is spoken everywhere.','الإنجليزي بيتكلم في كل مكان.'],['The results will be announced.','النتائج هتعلن.']],
  pitfalls:['الزمن بيظهر في be: is/was/will be + V3.'],
  task:'حوّل جملة من عندك للمبني للمجهول.'},
 {id:'modals',ar:'الأفعال الناقصة',en:'Modal Verbs',emoji:'🎚️',
  short:'can / must / should / may بتدي درجة للكلام: قدرة، إلزام، أو نصيحة.',
  formula:'modal + base verb (بدون s وبدون to)',
  examples:[['You should sleep early.','المفروض تنام بدري.'],['He can swim.','هو يعرف يعوم.'],['You must wear a seatbelt.','لازم تحط حزام الأمان.']],
  pitfalls:['مش بنقول he cans ولا must to.'],
  task:'اكتب نصيحة لصاحبك بshould ونصيحة إلزامية بmust.'},
 {id:'articles',ar:'أدوات التعريف a / an / the',en:'Articles',emoji:'🔖',
  short:'a/an للشيء غير المحدد، the للمحدد اللي بنتكلم عنه بذات.',
  formula:'a + consonant sound · an + vowel sound · the + specific',
  examples:[['I saw a cat. The cat was black.','شفت قطة. القطة كانت سودا.'],['She is an engineer.','هي مهندسة.'],['The sun rises in the east.','الشمس بتشرق من الشرق.']],
  pitfalls:['an hour (صوت متحرك) · a university (صوت ساكن u).'],
  task:'اكتب ٣ جمل استخدم فيها a و an و the.'},
 {id:'prepositions-time',ar:'حروف الجر والزمن',en:'Prepositions of Time',emoji:'⏰',
  short:'in للشهر والسنة، on لليوم، at للساعة.',
  formula:'at 7 o\'clock · on Monday · in July',
  examples:[['I wake up at 6 a.m.','بصحى الساعة ٦.'],['We meet on Friday.','بنقابل يوم الجمعة.'],['School starts in September.','المدرسة بتبدأ في سبتمبر.']],
  pitfalls:['at night · in the morning · on my birthday.'],
  task:'اكتب مواعيدك الأسبوعية بحروف الجر الصح.'},
 {id:'relative-clauses',ar:'الجمل الوصلية',en:'Relative Clauses',emoji:'🔗',
  short:'بنربط معلومة إضافية بالاسم باستخدام who / which / that.',
  formula:'person = who · thing = which/that · place = where',
  examples:[['The teacher who helps me is Mr Adel.','المستر اللي بيساعدني هو مستر عادل.'],['The book which I read was great.','الكتاب اللي قريته كان رائع.'],['The school where I study is near.','المدرسة اللي بذاكر فيها قريبة.']],
  pitfalls:['ماتحطش that بعد فاصلة في الكتابة الرسمية.'],
  task:'عرّف صاحبك في جملة فيها who.'},
 {id:'gerund-infinitive',ar:'المصدر والـ ing',en:'Gerund vs Infinitive',emoji:'🧩',
  short:'بعض الأفعال بعدها ing وبعضها بعدها to — الحفظ مفتاح.',
  formula:'enjoy/like/finish + V-ing · want/decide/hope + to + verb',
  examples:[['I enjoy reading stories.','أنا بستمتع بقراءة القصص.'],['She wants to travel.','هي عايزة تسافر.'],['They finished writing.','هم خلصوا كتابة.']],
  pitfalls:['like + ing أو like + to (المعنى بيتغير بسيط).'],
  task:'اكتب جملتين: واحدة ing وواحدة to.'},
 {id:'reported-speech',ar:'الكلام المنقول',en:'Reported Speech',emoji:'💬',
  short:'بننقل كلام حد تاني، فالزمن بترجع خطوة لورا.',
  formula:'present → past · will → would · can → could',
  examples:[['"I am tired," he said. → He said he was tired.','هو قال إنه كان تعبان.'],['She said she would come.','هي قالت إنها هتيجي.'],['He told me to wait.','هو قالي أستنى.']],
  pitfalls:['say + جملة · tell + شخص + جملة.'],
  task:'انقل جملة قالها صاحبك امبارح.'},
 {id:'question-tags',ar:'ذيول السؤال',en:'Question Tags',emoji:'❓',
  short:'جملة + سؤال قصير في الآخر للتأكيد أو السؤال بلطف.',
  formula:'positive sentence → negative tag · negative → positive',
  examples:[['You are a student, aren\'t you?','انت طالب، مش كده؟'],['She doesn\'t like tea, does she?','هي مش بتحب الشاي، صح؟'],['They went home, didn\'t they?','هم راحوا البيت، صح؟']],
  pitfalls:['الذيل بياخد نفس الفعل المساعد والضمير.'],
  task:'اكتب ٣ جمل من كلامك مع ذيل سؤال.'},
 {id:'countable',ar:'المعدود وغير المعدود',en:'Countable & Uncountable',emoji:'🧮',
  short:'اللي بنعده بياخد a/an وجمع، واللي مابيتعدش بياخد much/little.',
  formula:'many + countable · much + uncountable · some/any للاتنين',
  examples:[['I have many friends.','عندي أصحاب كتير.'],['There is little water.','فيه مية قليلة.'],['She gave me some advice.','هي أدتني بعض النصايح.']],
  pitfalls:['advice / information / homework مابيتعدوش.'],
  task:'اكتب ٣ حاجات معدودة و٣ غير معدودة عندك.'},
  // قواعد مكتبة المحتوى المركزية لكل الصفوف (محتوى أصلي مطابق للمنهج المصري)
  ...GRAMMAR_LIBRARY,
];

function downloadSvg(svg:SVGSVGElement|null,filename:string){
 if(!svg)return;
 const clone=svg.cloneNode(true) as SVGSVGElement;
 clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const source=new XMLSerializer().serializeToString(clone);
 const image=new Image();
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
 image.onload=()=>{
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const link=document.createElement('a');
  link.download=filename;
  link.href=canvas.toDataURL('image/png');
  link.click();
 };
 image.src=url;
}

export default function AcademyGrammarCoach(){
 const [query,setQuery]=useState('');
 const [active,setActive]=useState(RULES[0].id);
 const posterRef=useRef<SVGSVGElement|null>(null);
 const rule=RULES.find(r=>r.id===active)||RULES[0];
 const list=useMemo(()=>{
  const q=query.trim().toLowerCase();
  if(!q)return RULES;
  return RULES.filter(r=>[r.ar,r.en,r.short,r.formula].some(v=>v.toLowerCase().includes(q)));
 },[query]);

 return <section className="grammar-coach">
  <div className="grammar-head">
   <div><span className="eyebrow">GRAMMAR COACH · عربي + إنجليزي</span><h3>مدرّس القواعد الشامل</h3>
    <p>كل قاعدة مشروحة بالعربي والإنجليزي بطريقة بسيطة، مع أمثلة منطوقة، وأخطاء شائعة، وصورة مجمعة تقدر تحفظها أو تطبعها.</p></div>
   <label className="grammar-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن قاعدة… مثال: ماضي، شرط، مبني للمجهول"/></label>
  </div>

  <div className="grammar-layout">
   <div className="grammar-list" role="tablist" aria-label="قواعد الإنجليزية">
    {list.map(r=><button type="button" key={r.id} role="tab" aria-selected={r.id===active} className={'grammar-chip'+(r.id===active?' active':'')} onClick={()=>setActive(r.id)}><em>{r.emoji}</em><b>{r.ar}</b><small>{r.en}</small></button>)}
    {!list.length&&<p className="muted">مفيش قاعدة بالاسم ده — جرّب كلمة أبسط زي «ماضي» أو «مستقبل».</p>}
   </div>

   <article className="grammar-card">
    <header><span className="grammar-emoji">{rule.emoji}</span><div><b>{rule.ar}</b><small dir="ltr">{rule.en}</small></div></header>
    <p className="grammar-short">{rule.short}</p>
    <div className="grammar-formula" dir="ltr">{rule.formula}</div>
    <h4>أمثلة <button type="button" className="grammar-speak" onClick={()=>speak(rule.examples.map(e=>e[0]).join('. '))} aria-label="اسمع الأمثلة"><Volume2 size={14}/> اسمع</button></h4>
    <ul className="grammar-examples">{rule.examples.map(([en,ar])=><li key={en}><b dir="ltr">{en}</b><span>{ar}</span></li>)}</ul>
    <h4>أخطاء شائعة</h4>
    <ul className="grammar-pitfalls">{rule.pitfalls.map(p=><li key={p}>{p}</li>)}</ul>
    <div className="grammar-task"><Lightbulb size={16}/><div><b>مهمة سريعة</b><span>{rule.task}</span></div></div>

    <div className="grammar-poster-wrap">
     <div className="grammar-poster-actions"><b><Sparkles size={15}/> الصورة المجمعة للقاعدة</b><button type="button" className="ws-action" onClick={()=>downloadSvg(posterRef.current,'grammar-'+rule.id+'.png')}><Download size={15}/> تحميل الصورة</button></div>
     <svg ref={posterRef} className="grammar-poster" viewBox="0 0 540 675" role="img" aria-label={'صورة مجمعة لقاعدة '+rule.ar}>
      <defs>
       <linearGradient id="gp-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#0b1e3a"/><stop offset="55%" stopColor="#123f6d"/><stop offset="100%" stopColor="#0f8b83"/></linearGradient>
       <linearGradient id="gp-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffffff"/><stop offset="100%" stopColor="#eef6ff"/></linearGradient>
      </defs>
      <rect width="540" height="675" rx="28" fill="url(#gp-bg)"/>
      <circle cx="470" cy="70" r="58" fill="#ffffff" opacity=".12"/>
      <circle cx="60" cy="600" r="72" fill="#ffffff" opacity=".08"/>
      <text x="270" y="58" textAnchor="middle" fill="#c7e9ff" fontSize="15" fontFamily="system-ui" letterSpacing="3">EL ABBADY ACADEMY</text>
      <text x="270" y="118" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="800" fontFamily="system-ui">{rule.ar}</text>
      <text x="270" y="150" textAnchor="middle" fill="#9fd8ff" fontSize="17" fontFamily="system-ui">{rule.en}</text>
      <rect x="34" y="176" width="472" height="466" rx="22" fill="url(#gp-card)"/>
      <text x="58" y="214" fill="#0b1e3a" fontSize="16" fontWeight="700" fontFamily="system-ui">الفكرة في سطر</text>
      <foreignObject x="58" y="224" width="424" height="60"><div style={{font:'15px system-ui',color:'#1f2f45',direction:'rtl',lineHeight:1.55}}>{rule.short}</div></foreignObject>
      <rect x="52" y="292" width="436" height="46" rx="12" fill="#e7f3ff"/>
      <text x="270" y="321" textAnchor="middle" fill="#0b3f6b" fontSize="14" fontWeight="700" fontFamily="monospace">{rule.formula.slice(0,64)}</text>
      <text x="58" y="372" fill="#0b1e3a" fontSize="16" fontWeight="700" fontFamily="system-ui">أمثلة</text>
      {rule.examples.map((ex,i)=>(
       <g key={ex[0]}>
        <circle cx="64" cy={400+i*58} r="6" fill="#0f8b83"/>
        <text x="80" y={405+i*58} fill="#123f6d" fontSize="14" fontFamily="monospace">{ex[0].slice(0,52)}</text>
        <foreignObject x="80" y={412+i*58} width="400" height="30"><div style={{font:'13px system-ui',color:'#5b6b80',direction:'rtl'}}>{ex[1]}</div></foreignObject>
       </g>))}
      <rect x="52" y="570" width="436" height="60" rx="14" fill="#fff6e6" stroke="#f2c879"/>
      <text x="68" y="594" fill="#8a5a00" fontSize="13" fontWeight="700" fontFamily="system-ui">خد بالك</text>
      <foreignObject x="68" y="600" width="404" height="26"><div style={{font:'12.5px system-ui',color:'#8a5a00',direction:'rtl'}}>{rule.pitfalls[0]}</div></foreignObject>
     </svg>
    </div>
   </article>
  </div>
 </section>;
}
