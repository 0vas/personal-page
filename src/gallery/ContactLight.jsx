import {useSectionActive} from "../hooks/sectionActivity";
import {useReducedMotion} from "../hooks/motionPreference";
import {useEffect,useId,useRef,useState} from "react";

import {LINKS} from "../data/content";
import {RotateCcw,ContactRound,Download} from "lucide-react";
import {lightField} from "./lightField";

import {contactPhase,settled} from "./contactPhase";
const key="ovas-contact-ring-3";

function firstVisit(){
 try{return !sessionStorage.getItem(key)}catch{return false}
}
export default function ContactLight({en,children,card}){
 const foilId=useId(),foil=useRef(null);
 const surface=useRef(null),canvas=useRef(null);
 const active=useSectionActive();
 const reduced=useReducedMotion();
 const [play,Replay]=useState(()=>firstVisit()?1:0);
 const [supported,setSupported]=useState(true);
 const cursor=useRef(0);
 const rest=useRef(null);
 function reset(){
   clearTimeout(rest.current);
   cursor.current=0;
   const el=surface.current;
   if(!el)return;
   el.dataset.shine="false";
   el.style.removeProperty("--tilt");
   el.style.removeProperty("--pitch");
 }
 function shine(e){
   if(reduced || !e.isPrimary)return;
   clearTimeout(rest.current);
   const el=e.currentTarget,r=el.getBoundingClientRect();
   const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
   const y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
   cursor.current=x*2-1;
   el.dataset.shine="true";
   el.style.setProperty("--tilt",cursor.current*4+"deg");
   el.style.setProperty("--pitch",(0.5-y)*6+"deg");
   el.style.setProperty("--light-x",x*100+"%");
   el.style.setProperty("--light-y",y*100+"%");
   el.style.setProperty("--spectrum",(1-x)*100+"% "+(1-y)*100+"%");
 }
 useEffect(()=>{reset();return ()=>clearTimeout(rest.current)},[play,reduced]);
 const fieldRef=useRef(null);
 useEffect(()=>{
   const field=lightField(canvas.current);
   fieldRef.current=field;
   return ()=>field?.dispose();
 },[]);
 useEffect(()=>{
   if(!active)return;
   const node=surface.current;
   let frame,clock=0,last=0,drift=0,drawn=-100;
   foil.current.removeAttribute("gradientTransform");
   const field=fieldRef.current;
   const finish=()=>{
     node.style.setProperty("--face",1);
     node.style.setProperty("--print",1);
     try{sessionStorage.setItem(key,"1")}catch{}
   };
   if(!field){finish();setSupported(false);return}
   if(!play||reduced||(play===1&&!firstVisit())){finish();clock=settled}
   function step(now){
     if(document.querySelector(".opening-sequence")){
       frame=requestAnimationFrame(step);return;
     }
     if(last)clock+=Math.min(.24,(now-last)/1000);
     last=now;
     const {morph,seal,face,print}=contactPhase(clock);
     if(clock<settled){
       node.style.setProperty("--face",face);
       node.style.setProperty("--print",print);
     }else if(node.dataset.ready!=="yes"){finish();node.dataset.ready="yes"}
     if(clock<settled||now-drawn>=32){
       drift+=(cursor.current-drift)*.11;
       // Move the foil, keeping the QR matrix and its quiet zone still.
       if(!reduced)foil.current.setAttribute("gradientTransform",
         `translate(${.24*Math.sin((clock-settled+2.45)*.88)+drift*.34} 0)`);
       field.draw(Math.min(clock,settled)+Math.max(0,clock-settled)*.22,morph,seal,drift);
       drawn=now;
     }
     if(!reduced)frame=requestAnimationFrame(step);
   }
   node.dataset.ready=reduced?"yes":"no";
   if(reduced){field.draw(settled,1,0,0);const observer=new ResizeObserver(()=>field.draw(settled,1,0,0));observer.observe(canvas.current);return ()=>{observer.disconnect()}}
   frame=requestAnimationFrame(step);
   return ()=>{cancelAnimationFrame(frame)};
 },[active,play,reduced]);
 return <div className="contact-object">
   <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
     <defs>
       <linearGradient ref={foil} id={foilId} x2="68%" y2="31%" spreadMethod="reflect">
         <stop stopColor="#53ebce"/>
         <stop offset=".23" stopColor="#89eaff"/>
         <stop offset=".39" stopColor="#c4aaff"/>
         <stop offset=".46" stopColor="#ffe0f2"/>
         <stop offset=".49" stopColor="#fff"/>
         <stop offset=".53" stopColor="#fff"/>
         <stop offset=".57" stopColor="#ffefbd"/>
         <stop offset=".71" stopColor="#85ffdf"/>
         <stop offset="1" stopColor="#4adcf8"/>
       </linearGradient>
     </defs>
   </svg>
   <div ref={surface} className="light-card" style={{"--qr-foil":`url("#${foilId}") #82f5e4`,"--face":play&&!reduced?0:1,"--print":play&&!reduced?0:1}}
    onPointerDown={shine} onPointerMove={shine}
    onPointerUp={e=>{if(e.pointerType!=="mouse")rest.current=setTimeout(reset,680)}}
    onPointerCancel={reset} onPointerLeave={e=>{if(e.pointerType==="mouse")reset()}}>
    <div className="field-halo" aria-hidden="true"/>
    <div className="card-foil" aria-hidden="true"/>
    <canvas aria-hidden ref={canvas}/>
    <div className="light-print">{children}</div>
   </div>
   <div className="card-actions">
     <a download="Oscar-Lobaton.vcf" href={"data:text/vcard;charset=utf-8,"+encodeURIComponent(card)}><ContactRound size={17}/>{en?"Save contact":"Guardar contacto"}</a>
     <a className="cv-download" href={LINKS.cv} download="OscarLobatonS-CV-EN.pdf"><Download size={17}/>{en?"Download CV":"Descargar CV"}</a>
     {supported&&!reduced&&<button onClick={()=>Replay(v=>v+1)} title={en?"Replay animation":"Repetir animación"} aria-label={en?"Replay animation":"Repetir animación"}><RotateCcw size={16}/></button>}
   </div>
 </div>
}
