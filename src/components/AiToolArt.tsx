import type {CSSProperties} from 'react';

export type AiMotif='quiz'|'cards'|'lookup'|'coach'|'fixtext'|'doctor'|'summary'|'level'|'plan'|'worksheet'|'speech'|'grammar'|'story'|'spark';

const palettes:Record<AiMotif,[string,string,string]>={
 quiz:['#2563eb','#7dd3fc','#0b1e3a'],
 cards:['#e11d48','#fda4af','#3b0a1a'],
 lookup:['#0f8b83','#5eead4','#062a26'],
 coach:['#7c3aed','#c4b5fd','#1e0a3c'],
 fixtext:['#c27a16','#fcd34d','#2f1d02'],
 doctor:['#059669','#6ee7b7','#04231a'],
 summary:['#0284c7','#7dd3fc','#04233a'],
 level:['#4f46e5','#a5b4fc','#120f3a'],
 plan:['#e76f51','#fdba74','#2f1208'],
 worksheet:['#0d9b83','#99f6e4','#032420'],
 speech:['#8b5cf6','#ddd6fe','#1b0f37'],
 grammar:['#f59e0b','#fde68a','#2b1a02'],
 story:['#db2777','#f9a8d4','#33061f'],
 spark:['#0ea5e9','#bae6fd','#04233a']
};

function Sparks(){
 return <g className="ai-art-sparks" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
  <path className="ai-art-spark ai-art-spark-1" d="M30 26v10M25 31h10"/>
  <path className="ai-art-spark ai-art-spark-2" d="M92 34v8M88 38h8"/>
  <path className="ai-art-spark ai-art-spark-3" d="M26 88v8M22 92h8"/>
  <path className="ai-art-spark ai-art-spark-4" d="M94 82v9M89.5 86.5h9"/>
 </g>;
}

function Glyph({motif}:{motif:AiMotif}){
 switch(motif){
  case 'quiz':return <g className="ai-art-glyph"><path d="M44 44h26a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6V44z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M54 58h12M54 66h12M54 74h7" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M64 36l4-8 4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6z" fill="currentColor" opacity=".85"/></g>;
  case 'cards':return <g className="ai-art-glyph"><rect className="ai-art-tilt" x="40" y="46" width="30" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="3"/><rect x="54" y="40" width="30" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M62 52h14M62 60h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></g>;
  case 'lookup':return <g className="ai-art-glyph"><circle cx="56" cy="56" r="13" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M66 66l12 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="M50 56h12M56 50v12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></g>;
  case 'coach':return <g className="ai-art-glyph"><path d="M38 48h30a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H50l-10 8v-8h-2a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M56 52h26a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8h-2v7l-9-7" fill="none" stroke="currentColor" strokeWidth="3" opacity=".7"/></g>;
  case 'fixtext':return <g className="ai-art-glyph"><path d="M40 84l4-14 26-26a6 6 0 0 1 9 9L53 79l-14 5z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/><path d="M66 46l8 8" stroke="currentColor" strokeWidth="3"/><path d="M36 34h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".8"/></g>;
  case 'doctor':return <g className="ai-art-glyph"><path d="M56 38v34M40 55h32" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/><circle cx="56" cy="56" r="26" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".55"/></g>;
  case 'summary':return <g className="ai-art-glyph"><rect x="40" y="38" width="32" height="38" rx="5" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M48 50h16M48 58h16M48 66h9" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><path d="M66 38v10h10" stroke="currentColor" strokeWidth="2.5" fill="none"/></g>;
  case 'level':return <g className="ai-art-glyph"><path d="M40 74a16 16 0 1 1 32 0" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M56 58l12-10" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/><circle cx="56" cy="58" r="4" fill="currentColor"/><path d="M44 82h24" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></g>;
  case 'plan':return <g className="ai-art-glyph"><rect x="38" y="42" width="36" height="34" rx="5" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M38 54h36M48 36v10M64 36v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="48" cy="64" r="3" fill="currentColor"/><circle cx="60" cy="64" r="3" fill="currentColor" opacity=".65"/></g>;
  case 'worksheet':return <g className="ai-art-glyph"><path d="M40 40h24l12 12v28a4 4 0 0 1-4 4H44a4 4 0 0 1-4-4V40z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M62 40v12h12" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="M48 60h18M48 68h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></g>;
  case 'speech':return <g className="ai-art-glyph"><path d="M40 56a14 14 0 1 1 14 14H40v-14z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M62 46a14 14 0 0 1 14 14v6" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".65"/><path d="M52 54a6 6 0 0 1 6 6v8" stroke="currentColor" strokeWidth="2.5" fill="none" opacity=".55"/></g>;
  case 'grammar':return <g className="ai-art-glyph"><path d="M38 44h20a6 6 0 0 1 6 6v26a6 6 0 0 0-6-6H38V44z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M76 44H60" stroke="currentColor" strokeWidth="3"/><path d="M76 44v32a6 6 0 0 1-6 6" fill="none" stroke="currentColor" strokeWidth="3" opacity=".6"/><path d="M74 58h8M70 66h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></g>;
  case 'story':return <g className="ai-art-glyph"><path d="M40 38h32v34l-16-8-16 8V38z" fill="none" stroke="currentColor" strokeWidth="3"/><path d="M48 50h16M48 58h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></g>;
  default:return <g className="ai-art-glyph"><path d="M56 38l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></g>;
 }
}

export default function AiToolArt({motif,className=''}:{motif:AiMotif;className?:string}){
 const [main,light,deep]=palettes[motif]||palettes.spark;
 const style={'--ai-a':main,'--ai-b':light,'--ai-deep':deep} as CSSProperties;
 return <div className={'ai-art ai-art-'+motif+' '+className} style={style} aria-hidden="true">
  <svg viewBox="0 0 112 112" role="presentation">
   <circle className="ai-art-halo" cx="56" cy="56" r="42"/>
   <g className="ai-art-orbit">
    <circle cx="56" cy="56" r="34" fill="none" stroke="var(--ai-b)" strokeWidth="1.4" strokeDasharray="4 9" opacity=".75"/>
    <circle className="ai-art-dot ai-art-dot-a" cx="90" cy="56" r="4"/>
    <circle className="ai-art-dot ai-art-dot-b" cx="32" cy="34" r="3"/>
    <circle className="ai-art-dot ai-art-dot-c" cx="78" cy="82" r="2.6"/>
   </g>
   <circle className="ai-art-core" cx="56" cy="56" r="27"/>
   <Glyph motif={motif}/>
   <Sparks/>
  </svg>
 </div>;
}
