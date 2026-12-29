import {useReducedMotion} from "../hooks/motionPreference";
import Jobs from "./Jobs";
import base from "./base.html?raw";
import community from "./community.html?raw";
import {lazy} from "react";
const Collection=lazy(()=>import("./Collection"));
import { COMMUNITY_ORDER, CAREER_DETAILS } from "../data/content";
import "./gallery.css";

function panel(id,lang,theme,reduced){
  const items=COMMUNITY_ORDER.map(key=>{
    const d=CAREER_DETAILS[key];
    return {logo:["platformengineering","devsecopsspace"].includes(d.logo)?"/assets/web/"+d.logo+".webp":"/assets/orgs/"+d.logo+".jpg",date:d.date[lang]};
  });
  let html=base+community.replace("REDUCEDHERE",String(reduced));
  if(reduced)html+="<style>*{animation:none!important;transition:none!important}</style>";
  if(lang==="en"){
    const translations={
      'lang="es"':'lang="en"',Anterior:"Previous",Siguiente:"Next",
      "Colección de disquetes":"Floppy disk collection","Ver proyecto":"View project",
      "Ver en GitHub":"View on GitHub",Proyectos:"Projects","Ver código":"View code",
      "Galería de comunidades":"Community gallery","Elegir comunidad":"Select community",
      carrusel:"carousel","IA y Robótica":"AI and Robotics",Comunidad:"Community"
    };
    for(const [s,t] of Object.entries(translations)) html=html.replaceAll(s,t);
    html=html.replace(/const desc=.*/,"const desc=data.map(d=>d.desc)")
      .replace(/const roles=.*/,"const roles=['Co-founder','Ambassador','Official ambassador','Research collaborator']")
      .replace(/const label=.*/,"const label=['Visit community','View LinkedIn','View talks','View education']")
      .replace(/const text=\[[\s\S]*?\]\n/, "const text="+JSON.stringify([
        "I co-founded this community to connect platform builders in Peru. I also developed its website.",
        "At DevSecOps Space, I exchange ideas with development, security and operations professionals.",
        "As a DevOps Institute ambassador, I speak at conferences and contribute to open source projects.",
        "At the UNI AI and Robotics Lab, I built a conversational system using language models and information retrieval."
      ])+"\n");
  }
  return html.replace("THEME",theme).replace("DATAHERE",()=>JSON.stringify(items).replaceAll("<","\\u003c"));
}
export default function Gallery({id,lang,theme,title,children}){
  const reduced=useReducedMotion();
  if(id==="projects") return <Collection lang={lang}>{children}</Collection>;
  if(id==="career") return <Jobs lang={lang}>{children}</Jobs>;
  return <iframe className="visual-panel" title={title} srcDoc={panel(id,lang,theme,reduced)}/>;
}
