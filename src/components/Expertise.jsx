import {prefersReduced} from "../hooks/motionPreference";
import {useLayoutEffect,useRef,useState} from "react";
import {Cloud,Workflow,BrainCircuit,Code2,Blocks,Database,ChevronRight} from "lucide-react";
import {SKILLS} from "../data/content";
import "../styles/expertise.css";

const icons=[Cloud,Workflow,BrainCircuit,Code2,Blocks,Database];
const total=SKILLS.reduce((n,group)=>n+group.items.length,0);
const label=name=>(name[0]+name.slice(1).toLowerCase()).replace(/devops/i,"DevOps").replace(/\b(ia|ai)\b/i,m=>m.toUpperCase());

function Tabs({id,title,items,active,choose,vertical=false}){
 function keyboard(e){
   const n=items.length;
   const i=({Home:0,End:n-1,ArrowLeft:(active+n-1)%n,ArrowRight:(active+1)%n,
    ...(vertical?{ArrowDown:(active+1)%n,ArrowUp:(active+n-1)%n}:{})})[e.key];
   if(i===undefined)return;
   e.preventDefault();e.stopPropagation();
   choose(i);e.currentTarget.children[i].focus();
 }
 return <div className={id} role="tablist" aria-label={title} aria-orientation={vertical?"vertical":"horizontal"} onKeyDown={keyboard}>
   {items.map((item,i)=>{
     const Icon=icons[i];
     return <button key={i} id={id+i} role="tab" tabIndex={i===active?0:-1} aria-selected={active===i}
       aria-controls={id+"-panel"} onClick={()=>choose(i)}>
       {vertical&&<Icon size={19} aria-hidden/>}{item}{vertical&&<ChevronRight size={15} aria-hidden/>}
     </button>;
   })}
 </div>
}

function Layers({active,choose}){
 const Icon=icons[active];
 return <svg className="skill-layers" viewBox="0 0 260 280" aria-hidden="true">
  <defs>
    <linearGradient id="ice" x2="1" y2="1"><stop stopColor="#75ecdb"/><stop offset=".48" stopColor="#175478"/><stop offset="1" stopColor="#08243e"/></linearGradient>
    <linearGradient id="aqua" x2="1" y2=".5"><stop stopColor="#edfff8"/><stop offset=".47" stopColor="#4bf7d9"/><stop offset="1" stopColor="#06adaf"/></linearGradient>
    <linearGradient id="edge"><stop stopColor="#18d6c6"/><stop offset=".5" stopColor="#03627b"/><stop offset=".52" stopColor="#93ffec"/><stop offset="1" stopColor="#06999e"/></linearGradient>
    <path id="slab" d="M24 60Q16 56 24 52L121 8Q130 4 139 8L236 52Q244 56 236 60L139 104Q130 108 121 104Z"/>
    <pattern id="mesh" width="28" height="13" patternUnits="userSpaceOnUse"><path d="M0 0L28 13M28 0L0 13" stroke="white" strokeOpacity=".25" strokeWidth=".5"/></pattern>
  </defs>
  {[5,4,3,2,1,0].map(i=>{
    const on=i===active;
    return <g key={i} className={on?"lit":""} onClick={()=>choose(i)} style={{transform:"translateY("+(i*27+(i<active?1:on?12:28))+"px)",opacity:i<active ? .16 : 1}}>
      <use href="#slab" y="8" fill={on?"url(#edge)":"#07344a"} stroke={on?"#36efdb":"#388799"}/>
      <use href="#slab" fill={on?"url(#aqua)":"url(#ice)"} stroke={on?"white":"#92dbec"}/>
      <use href="#slab" fill="url(#mesh)"/>
      <path d="M33 66L120 106Q130 110 140 106L226 67" fill="none" stroke={on?"#bffff6":"#509aab"}/>
      <circle cx="198" cy="83" r="2" fill={on?"white":"#45bcb7"}/>
      <circle cx="206" cy="79" r="2" fill={on?"white":"#45bcb7"}/>
      {on&&<g transform="translate(130,56) scale(1.1,.75)"><Icon x="-29" y="-29" size={58} stroke="#053049" strokeWidth={1.7}/></g>}
    </g>
  })}
 </svg>;
}

export default function Expertise({lang,children}){
 const l=lang==="es"?0:1;
 const [domain,setDomain]=useState(0);
 const section=useRef(null);
 const studio=useRef(null);
 function selectDomain(index){
   setDomain(index);
   if(matchMedia("(max-width:960px)").matches){
     requestAnimationFrame(()=>{
       const node=studio.current;
       if(!node)return;
       const screen=node.closest(".screen");
       const panel=node.getBoundingClientRect();
       const viewport=screen.getBoundingClientRect();
       const delta=Math.min(panel.bottom-viewport.bottom+8,panel.top-viewport.top-8);
       if(delta>0)screen.scrollBy({top:delta,behavior:prefersReduced()?"instant":"smooth"});
     });
   }
 }
 useLayoutEffect(()=>{
   if(new URLSearchParams(location.search).get("section")!=="expertise")return;
   // Set the deep-link position before the browser snapshots the incoming route.
   section.current.scrollIntoView({block:"start",behavior:"instant"});
 },[]);

 return <section ref={section} className="expertise" aria-label={l?"Experience and skills":"Experiencia y capacidades"}>
   {children}
   <div className="skill-studio" ref={studio}>
     <div className="skill-heading"><h2>{l?"Technical skills":"Capacidades técnicas"}</h2>
      <small>{total} {l?"technologies":"tecnologías"}</small></div>
     <div className="skill-picker">
      <Layers active={domain} choose={selectDomain}/>
      <Tabs id="domain-list" title={l?"Areas":"Áreas"} items={SKILLS.map(g=>label(g.name[lang]))} active={domain} choose={selectDomain} vertical/>
     </div>
     <div id="domain-list-panel" role="tabpanel" aria-labelledby={"domain-list"+domain}>
      <ul className="domain-tools" key={domain}>{SKILLS[domain].items.map(t=><li key={t.s}>{t.n}</li>)}</ul>
     </div>
   </div>
 </section>;
}
