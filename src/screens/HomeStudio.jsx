import {useReducedMotion} from "../hooks/motionPreference";

import {ArrowUpRight, ArrowRight, Github, Mail, MapPin} from "lucide-react";
import {AssetIcon} from "../components/Icons";
import {LINKS, READOUTS} from "../data/content";
import "../styles/home-studio.css";

function Portrait(){
  const reduced=useReducedMotion();
  function reflect(e){
    if(reduced||e.pointerType!=="mouse")return;
    const frame=e.currentTarget;
    const {left,width}=frame.getBoundingClientRect();
    frame.style.setProperty("--glint",((e.clientX-left)/width)*100+"%");
  }
  return <div className="hs-gallery">
    <div className="hs-pictures" onPointerMove={reflect}
      onPointerLeave={e=>e.currentTarget.style.removeProperty("--glint")}>
      <div className="hs-print">
        <img draggable="false" srcSet="/assets/web/profile-retouched.webp" src="/assets/profile-retouched.jpg" alt="Oscar Lobaton Salas" fetchPriority="high"/>
      </div>
      <div className="hs-caption">
        <a href={LINKS.github} target="_blank" rel="noopener"><Github size={17}/>@0vas<ArrowUpRight size={15}/></a>
      </div>
    </div>
  </div>;
}

export default function HomeStudio({lang,roleLine,children}){
  const es=lang==="es";
  const routes=["career","speaking","certifications"];
  return <div className="hs">
    <section className="hs-hero">
      <div className="hs-intro">
        <div className="hs-meta"><MapPin size={15}/> Lima, {es?"Perú":"Peru"} <i/> CIP 386940 <i/> ES / EN</div>
        <h1>Oscar<br/>Lobaton <em>Salas</em></h1>
        {roleLine}
        <a className="hs-role" href="#/career">SRE &amp; Forward Deployed Engineer <span>{es?"en":"at"} Cobre</span></a>
      </div>
      <Portrait/>
      <div className="hs-about">
        <p>{es?"Combino ingeniería de plataformas, observabilidad e IA para ayudar a los equipos a detectar y resolver incidentes en producción.":"I combine platform engineering, observability and AI to help teams detect and resolve production incidents."}</p>
        <div className="hs-cta">
          <a href="#/contact">{es?"Hablemos":"Let’s talk"}<ArrowRight size={20}/></a>
        </div>
        <div className="hs-social">
          <a href={LINKS.linkedin}><AssetIcon base="/assets/brands/linkedin" size={18} fallbackId="linkedin"/>LinkedIn</a>
          <a href={LINKS.github}><Github size={17}/>GitHub</a>
          <a href={LINKS.credly}><AssetIcon base="/assets/brands/credly" size={18} fallbackId="credly"/>Credly</a>
          <a href={LINKS.email}><Mail size={17}/>Email</a>
        </div>
      </div>
      <nav className="hs-numbers" aria-label={es?"Trayectoria":"Experience"}>
        {[READOUTS[0],READOUTS[2],READOUTS[1]].map((stat,i)=><a key={routes[i]} href={"#/"+routes[i]}>
          <strong>{stat.value}{stat.suffix}</strong>
          <span>{stat.label[lang].toLowerCase()}</span><ArrowUpRight size={17}/>
        </a>)}
      </nav>
    </section>
    {children}
  </div>;
}
