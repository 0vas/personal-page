import {useSectionActive} from "../hooks/sectionActivity";
import {useState,useEffect,useRef,useId} from "react";
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,ChevronLeft,GraduationCap,CalendarDays,Presentation,Gamepad2,Network,Layers} from "lucide-react";
import {EDUCATION,CAREER_GROUPS,CAREER_DETAILS} from "../data/content";
import "./academic.css";

const academicGroup=CAREER_GROUPS.find(group=>group.id==="academic");
const activities={
 nixvoid:{
  Icon:Presentation,tint:"#58ebd5",
  es:"Durante más de cuatro años enseñé desarrollo de software a estudiantes de la Universidad Nacional de Ingeniería.",
  en:"For over four years, I taught software development to students at the National University of Engineering."
 },
 gamedevs:{
  Icon:Gamepad2,tint:"#93bdff",
  es:"Desarrollé CatchCatch, un juego multijugador de cazadores y presas, con Unity 3D, C# y Photon. También creé un juego inspirado en Pac-Man.",
  en:"I built CatchCatch, a multiplayer game of hunters and prey, using Unity 3D, C# and Photon. I also created a game inspired by Pac-Man."
 },
 acm:{
  Icon:Network,tint:"#c4abff",
  es:"Resolví problemas de algoritmos con el grupo de investigación de la FIIS y competí en IEEE Xtreme 2019.",
  en:"I studied algorithms with the FIIS research group and competed in IEEE Xtreme 2019."
 }
};

function AcademicActivities({lang}){
 return <section className="study-activities" aria-label={academicGroup.name[lang]} tabIndex={0}>
   {academicGroup.dids.map((key,i)=>{
     const entry=CAREER_DETAILS[key], {Icon,tint}=activities[key];
     return <article key={key} style={{"--tint":tint,"--order":i}}>
       <div className="study-art" aria-hidden="true">
         <svg viewBox="0 0 240 120" fill="none" stroke="currentColor">
           {Array.from({length:12},(_,j)=><ellipse key={j} cx="120" cy="60" rx="104" ry="40"
             transform={`rotate(${(j-5.5)*3.2} 120 60)`} strokeWidth=".65" opacity=".32"/>)}
           <circle cx="120" cy="60" r="40" fill="#09263e"/>
           <circle cx="120" cy="60" r="45" strokeDasharray="1 4"/>
           <circle cx="23" cy="45" r="3" fill="currentColor"/>
           <circle cx="217" cy="75" r="3" fill="currentColor"/>
         </svg>
         <Icon strokeWidth={1.5}/>
       </div>
       <div className="study-copy">
         <small>{entry.date[lang]}</small>
         <h2>{entry.org}</h2>
         <h3>{entry.title[lang]}</h3>
         <p>{activities[key][lang]}</p>
       </div>
     </article>
   })}
 </section>
}

const editions=[
  {name:"UNI",ink:"#055151",foil:"#aeffeb",es:"Ingeniería de Sistemas",en:"Systems Engineering"},
  {name:"MIT",ink:"#762438",foil:"#ffdaa0",es:"IA agéntica aplicada",en:"Applied Agentic AI"},
  {name:"HYCU",ink:"#123875",foil:"#c0e4ff",es:"Ingeniería en Inteligencia Artificial",en:"Artificial Intelligence Engineering"}
];
function Engraving({logo}){
 const id=useId();
 const seal=logo==="hanyang";
 const source=logo==="uni"?"/assets/web/uni.webp":"/assets/orgs/"+logo+(seal?".svg":".jpg");
 return <svg className="book-mark" viewBox="0 0 200 200" aria-hidden="true">
   <defs>
     {/* The Hanyang seal has opaque white lettering. Use the inverse red
         channel for its cutouts. UNI and MIT already have transparent grounds. */}
     {seal&&<filter id={id+"-cut"} colorInterpolationFilters="sRGB">
       <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 0 0 1 0"/>
     </filter>}
     <mask id={id+"-mark"} style={{maskType:"alpha"}}>
       <image href={source} width="200" height="200" filter={seal?"url(#"+id+"-cut)":undefined}/>
     </mask>
     <linearGradient id={id+"-foil"} x2="85%" y2="100%">
       <stop stopColor="currentColor"/>
       <stop offset=".34" stopColor="white"/>
       <stop offset=".54" stopColor="currentColor"/>
       <stop offset=".77" stopColor="currentColor" stopOpacity=".78"/>
       <stop offset="1" stopColor="currentColor"/>
     </linearGradient>
   </defs>
   <rect width="200" height="200" fill={"url(#"+id+"-foil)"} mask={"url(#"+id+"-mark)"}/>
 </svg>
}
function HonorShield(){
 const id=useId();
 return <svg className="honor-shield" viewBox="0 0 64 72" aria-hidden="true">
   <defs>
     <linearGradient id={id} x1="0%" y1="10%" x2="100%" y2="78%">
       <stop stopColor="#58dec9"/><stop offset=".24" stopColor="#f3fffc"/>
       <stop offset=".4" stopColor="#80b7eb"/><stop offset=".58" stopColor="#d8c6ff"/>
       <stop offset=".72" stopColor="#fff3bd"/><stop offset="1" stopColor="#36d9c6"/>
     </linearGradient>
   </defs>
   <path d="M32 2 60 12V32Q60 55 32 70Q4 55 4 32V12Z" fill="#062a4a"/>
   <path d="M32 5 57 14V32Q57 53 32 66Q7 53 7 32V14Z" stroke={`url(#${id})`} strokeWidth="3" fill="none"/>
   <path d="M32 10 52 17V32Q52 49 32 60Q12 49 12 32V17Z" fill={`url(#${id})`}/>
   <path d="M32 10V60Q52 49 52 32V17Z" fill="#fff" opacity=".25"/>
   <path d="m32 19 3.7 8.5 9.3 1-7 6.4 2 9.1-8-4.7-8 4.7 2-9.1-7-6.4 9.3-1Z" fill="#062a4a"/>
 </svg>
}
function InstitutionLogo({logo}){
 return <img className="book-mark" alt="" srcSet={logo==="uni"?"/assets/web/uni.webp":undefined} src={"/assets/orgs/"+logo+(logo==="hanyang"?".svg":".jpg")}/>;
}
export default function Academic({lang}){
 const en=lang==="en", [index,choose]=useState(null);
 const [showActivities,setActivities]=useState(()=>new URLSearchParams(window.location.search).get("section")==="activities");
 const selected=index!==null,record=EDUCATION[index];
 const [awardTitle,awardDetail]=record?.award?.[lang]?.split(" — ") ?? [];
 const active=useSectionActive();
 const buttons=useRef([]),back=useRef(null),panel=useRef(null);
 const count=EDUCATION.length;
 function step(dir){choose(i=>(i+dir+count)%count)}
 function close(){
   choose(null);
   buttons.current[index]?.focus({preventScroll:true});
 }
 useEffect(()=>{
   if(!selected||!active)return;
   panel.current.scrollTop=0;
   function onKey(e){
     if(e.defaultPrevented||e.target.closest(".settings"))return;
     if(e.key==="Escape")close();
     else if(e.key==="ArrowLeft"||e.key==="ArrowRight")step(e.key==="ArrowLeft"?-1:1);
     else return;
     e.preventDefault();
   }
   window.addEventListener("keydown",onKey,true);
   return ()=>window.removeEventListener("keydown",onKey,true);
 },[index,active]);
 useEffect(()=>{if(selected)back.current.focus({preventScroll:true})},[selected]);
 return <div className="academy" data-focus={selected} data-book={index}>
   {!selected&&<div className="study-switch" role="group" aria-label={en?"Education":"Educación"}>
     <button aria-pressed={!showActivities} onClick={()=>setActivities(false)}><BookOpen size={17}/>{en?"Studies":"Formación"}</button>
     <button aria-pressed={showActivities} onClick={()=>setActivities(true)}><Layers size={17}/>{en?"Academic activities":"Actividades académicas"}</button>
   </div>}
   {showActivities?<AcademicActivities lang={lang}/>:<div className="archive-wall">
     {EDUCATION.map((entry,i)=>{
       const item=editions[i];
       return <button className="niche" key={entry.idx} ref={el=>buttons.current[i]=el}
         tabIndex={selected?-1:0} aria-expanded={index===i}
         aria-description={entry.org[lang]}
         style={{"--cloth":item.ink,"--gilt":item.foil}}
         onClick={()=>index===i?close():choose(i)}>
         <span className="alcove">
           <span className="pool"/>
           <span className="folio">
             <span className="front">
               <small>0VAS　/　0{i+1}</small>
               <strong>{item.name}</strong>
               <Engraving logo={entry.logo}/>
               <span>{i===1?"Professional Education":i===0?"Lima · Perú":en?"South Korea":"Corea del Sur"}</span>
             </span>
           </span>
         </span>
         <span className="plaque"><span>{item[lang]}</span><ArrowUpRight size={17}/></span>
       </button>
     })}
   </div>}
   {selected&&<aside className="archive-detail">
     <div className="archive-tools">
       <button ref={back} onClick={close}><ChevronLeft size={16}/>{en?"Collection":"Colección"}</button>
       <small>0{index+1} / 0{count}</small>
       <button aria-label={en?"Previous":"Anterior"} onClick={()=>step(-1)}><ArrowLeft size={17}/></button>
       <button aria-label={en?"Next":"Siguiente"} onClick={()=>step(1)}><ArrowRight size={17}/></button>
     </div>
     <div className="archive-body" aria-live="polite" ref={panel} tabIndex={0}>
       <article key={index}>
         <div className="archive-org"><span className="book-mini" style={{"--cloth":editions[index].ink,"--gilt":editions[index].foil}}><InstitutionLogo logo={record.logo}/></span>{record.org[lang]}</div>
         <h2>{record.title[lang]}</h2>
         {record.award ? <div className="distinction">
           <HonorShield/>
           <div>
             <small>{record.meta[lang]}</small>
             <h3>{awardTitle}</h3>
             <span>{awardDetail}</span>
           </div>
         </div> : <small className="study-status">
           {record.logo==="mit"?<CalendarDays size={17}/>:<GraduationCap size={20}/>}
           {record.meta[lang]}
         </small>}
         <ul className="academic-notes">{record.notes.map(n=><li key={n.es}>{n[lang]}</li>)}</ul>
       </article>
     </div>
   </aside>}
 </div>
}
