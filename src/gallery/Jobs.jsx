import {useSectionActive} from "../hooks/sectionActivity";
import {useReducedMotion} from "../hooks/motionPreference";
import {useState,useEffect,useLayoutEffect,useRef} from "react";
import {motion} from "motion/react";
import {List, X, IdCard} from "lucide-react";
import {L} from "../i18n";
import {HangingBadges} from "./Badges";
const jobs = [
  [
    "Cobre",
    "SRE y Forward Deployed Engineer",
    "NOV 2026 — PRESENTE",
    "Defino objetivos de confiabilidad y desarrollo soluciones de IA para operar plataformas.",
    "Observabilidad · SLO · IA",
    "#0dccba",
    "/assets/orgs/cobre.png",
  ],
  [
    "Credicorp",
    "Platform Product Lead",
    "FEB 2026 — SEP 2026",
    "Lideré la estrategia de plataforma como producto y el autoservicio para desarrolladores.",
    "Platform Engineering · DevEx",
    "#4270ee",
    "/assets/orgs/credicorp.jpg",
  ],
  [
    "Credicorp",
    "Arquitecto DevSecOps Corporativo",
    "OCT 2024 — ENE 2026",
    "Lideré la iniciativa InnerSource que conectó a los equipos de tecnología de 15 empresas.",
    "InnerSource · DevSecOps",
    "#ad52d9",
    "/assets/orgs/credicorp.jpg",
  ],
  [
    "Pacífico Seguros",
    "Arquitecto DevSecOps",
    "MAR 2024 — OCT 2024",
    "Con IA generativa aceleramos la entrega un 22 %. La documentación como código redujo el tiempo de búsqueda un 75 %.",
    "IA generativa · Docs as Code",
    "#00b3e8",
    "/assets/web/pacifico.webp",
  ],
  [
    "Baufest",
    "Especialista DevOps",
    "AGO 2023 — MAR 2024",
    "Migré la automatización de Ansible Tower a GitHub Actions para Pacífico Seguros.",
    "GitHub Actions · AKS",
    "#ef8057",
    "/assets/orgs/baufest.jpg",
  ],
  [
    "No Country",
    "Ingeniero DevOps",
    "JUN 2023 — JUL 2023",
    "Desarrollé pipelines de entrega continua y aprovisioné infraestructura en Azure.",
    "CI/CD · Docker · Azure",
    "#8b60dd",
    "/assets/orgs/nocountry.jpg",
  ],
  [
    "Novatronic",
    "Ingeniero de Software · DevOps",
    "FEB 2022 — MAY 2023",
    "Lideré un equipo de cuatro personas para implementar una plataforma de pruebas automatizadas.",
    "Cypress · Jenkins · Docker",
    "#1386ce",
    "/assets/web/novatronic.webp",
  ],
  [
    "Independiente",
    "Desarrollo web y videojuegos",
    "ENE 2021 — JUL 2022",
    "Diseñé productos de inteligencia de negocios y publiqué videojuegos y aplicaciones de realidad aumentada.",
    "Desarrollo web · Realidad aumentada",
    "#10b895",
    "",
  ],
].map(([name, role, period, about, tags, color, image], i) => ({
  name,
  role,
  period,
  about,
  tags,
  color,
  image,
  number: i + 1,
  contact: "Oscar Lobaton · 0vas.com",
  href: "https://0vas.com/#/contact",
}));
import { CAREER_GROUPS, CAREER_DETAILS } from "../data/content";
const summaries = [
  "I set reliability objectives and develop AI tools for platform operations.",
  "I led platform product strategy and developer self-service.",
  "I led an InnerSource initiative connecting technology teams across 15 companies.",
  "Generative AI accelerated delivery by 22%. Docs as code cut search time by 75%.",
  "I migrated automation from Ansible Tower to GitHub Actions for Pacífico Seguros.",
  "I built continuous delivery pipelines and provisioned Azure infrastructure.",
  "I led a team of four building an automated testing platform.",
  "I designed business intelligence products and released games and AR applications."
];
export default function Jobs({lang,children}){
  const en=lang==="en";
  const [list,setList]=useState(false);
  const [selected,select]=useState(null);
  const reduced=useReducedMotion();
  const active=useSectionActive();
  const stack=useRef(null);
  useLayoutEffect(()=>{
    const root=stack.current;
    if(!root)return;
    const screen=root.closest(".screen");
    const panel=root.querySelector(".job-record");
    const resize=()=>{
      root.style.setProperty("--page","calc(100dvh - var(--stage-top) - var(--dock-gap))");
      if(selected===null)root.style.setProperty("--intro-height",panel.offsetHeight+"px");
    };
    const observer=new ResizeObserver(resize);
    resize();
    observer.observe(screen);
    observer.observe(panel);
    return ()=>observer.disconnect();
  },[list,selected]);
  useLayoutEffect(()=>{
    const root=stack.current;
    if(!root)return;
    const screen=root.closest(".screen");
    const panel=root.querySelector(".job-record");
    panel.scrollTop=0;
    if(selected===null)return;
    const badge=root.querySelector(".hit[aria-pressed=true]");
    if(!badge)return;
    // Measure after the sheet and the pressed card have both been positioned.
    const frame=requestAnimationFrame(()=>{
      const top=parseFloat(getComputedStyle(screen).paddingTop);
      const bottom=matchMedia("(max-width:780px)").matches?panel.getBoundingClientRect().top:screen.clientHeight-parseFloat(getComputedStyle(screen).paddingBottom);
      const rect=badge.getBoundingClientRect();
      if(rect.top<top||rect.bottom>bottom){
        screen.scrollBy({top:rect.top-top-Math.max(0,(bottom-top-rect.height)/2),behavior:reduced?"instant":"smooth"});
      }
    });
    return ()=>cancelAnimationFrame(frame);
  },[selected,reduced,list]);
  // Let wheel, keyboard and touch scroll freely. Align only after input stops.
  useEffect(()=>{
    const root=stack.current;
    if(!root || (selected!==null && matchMedia("(max-width:780px)").matches))return;
    const screen=root.closest(".screen");
    const rows=Array.from(root.querySelectorAll(".badge-pair"));
    let timer, touching=false, start=screen.scrollTop;
    function settle(){
      if(touching)return;
      const y=screen.scrollTop;
      const style=getComputedStyle(screen);
      const center=(screen.clientHeight+parseFloat(style.paddingTop)-parseFloat(style.paddingBottom))/2;
      const targets=rows.map((row,i)=>{
        const box=row.getBoundingClientRect();
        return i===0?0:Math.min(screen.scrollHeight-screen.clientHeight,y+box.top+box.height/2-center);
      });
      let target=targets.reduce((a,b)=>Math.abs(a-y)<Math.abs(b-y)?a:b);
      // A short wheel stroke should still advance from a resting row.
      if(Math.abs(target-start)<2 && Math.abs(y-start)>60){
        target=targets[targets.indexOf(target)+Math.sign(y-start)]??target;
      }
      start=target;
      if(Math.abs(target-y)>1)screen.scrollTo({top:target,behavior:reduced?"instant":"smooth"});
    }
    function schedule(){clearTimeout(timer);timer=setTimeout(settle,170)}
    function down(){touching=true;clearTimeout(timer)}
    function up(){touching=false;schedule()}
    screen.addEventListener("scroll",schedule);
    screen.addEventListener("touchstart",down,{passive:true});
    screen.addEventListener("touchend",up);
    screen.addEventListener("touchcancel",up);
    return ()=>{
      clearTimeout(timer);
      screen.removeEventListener("scroll",schedule);
      screen.removeEventListener("touchstart",down);
      screen.removeEventListener("touchend",up);
      screen.removeEventListener("touchcancel",up);
    };
  },[list,selected,reduced]);
  useEffect(()=>{
    if(!active)return;
    function escape(e){if(e.key==="Escape")select(null)}
    window.addEventListener("keydown",escape);
    return ()=>window.removeEventListener("keydown",escape);
  },[active]);
  const items=jobs.map((job,i)=>{
    const d=CAREER_DETAILS[CAREER_GROUPS[0].dids[i]];
    const item={...job,en,period:d.date[lang],current:!!d.status};
    return en ? {...item,role:d.title.en,about:summaries[i],
      name:i===7?"Freelance":job.name,
      tags:i===7?"Web development · AR":job.tags.replace("Observabilidad","Observability").replace("IA generativa","Generative AI").replace("IA","AI")} : item;
  });
  const job=items[selected];
  const details=CAREER_DETAILS[CAREER_GROUPS[0].dids[selected]];
  if(list)return <><button className="record-list" onClick={()=>setList(false)}><IdCard size={17}/>{en?"Badges":"Credenciales"}</button>{children}</>;
  return <div className="records" ref={stack}>
    <aside className="job-record" data-open={!!job} aria-live="polite">
      <motion.div key={selected??"intro"} initial={reduced?false:{opacity:0,x:-18}} animate={{opacity:1,x:0}} transition={{duration:.26}}>
        {job?<>
          <div className="record-top"><small>{String(selected+1).padStart(2,"0")} / 08　·　<span className={job.current?"current-period":undefined}>{job.period}</span></small>
            <button aria-label={en?"Close":"Cerrar"} onClick={()=>select(null)}><X size={19}/></button></div>
          <h2>{job.name}</h2><h3>{job.role}</h3>
          <ul>{details.notes.map((note,j)=><li key={j}>{L(note,lang)}</li>)}</ul>
          <div className="record-tags">{details.keys.map((key,j)=><span key={j}>{L(key,lang)}</span>)}</div>
        </>:<>
          <small>2021 — {en?"TODAY":"HOY"}　/　08 {en?"ROLES":"CARGOS"}</small>
          <h2>{en?"From software to ":"Del software a la "}<em>{en?"reliability.":"confiabilidad."}</em></h2>
          <p>{en?"Select a badge to explore the work, results and technologies behind each role.":"Elige una credencial para ver los proyectos, resultados y tecnologías de cada etapa."}</p>
        </>}
        <button className="record-list" onClick={()=>{stack.current.closest(".screen").scrollTop=0;select(null);setList(true)}}><List size={17}/>{en?"Full timeline":"Cronología completa"}</button>
      </motion.div>
    </aside>
    <div className="record-stack" data-selected={!!job}>
      <div className="jobs"><HangingBadges career items={items} selected={selected} select={select}/></div>
    </div>
  </div>
}
