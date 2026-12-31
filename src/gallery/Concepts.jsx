import Academic from "./Academic";
import {AssetIcon} from "../components/Icons";
import ContactLight from "./ContactLight";
import {Copy,Check,Github,Mail} from "lucide-react";
import {useRef,useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {EDUCATION,LINKS} from "../data/content";
import "./concepts.css";

function Lines({variant=0}){
  return <svg viewBox="0 0 260 260" aria-hidden className="fine-lines">
    {Array.from({length:56},(_,i)=><ellipse key={i} cx={130+variant*17} cy="130" rx={119-i*.72} ry={37+variant*7+i*.28} transform={"rotate("+i*(3+variant*2)+" 130 130)"} fill="none" stroke="currentColor" strokeWidth=".75"/>)}
  </svg>
}
function Library({lang}){
  const [index,set]=useState(0);
  const en=lang==="en",d=EDUCATION[index];
  const labels=["UNI","MIT","HYCU"];
  return <div className="concept library">
    <div className="volumes" role="group" aria-label={en?"Institutions":"Instituciones"}>
      {EDUCATION.map((item,i)=><button key={item.idx} className="volume" onClick={()=>set(i)} aria-pressed={i===index} style={{"--inkbook":["#064c52","#81293b","#133979"][i],"--foil":["#adffeb","#ffdda2","#c8e8ff"][i]}}>
        <span className="binding">{labels[i]}　 /　 0{i+1}</span>
        <span className="cover"><small>0VAS　 /　 VOL. 0{i+1}</small><strong>{labels[i]}</strong><Lines variant={i}/><em>{[en?"Systems":"Sistemas",en?"Agentic AI":"IA agéntica",en?"Artificial intelligence":"Inteligencia artificial"][i]}</em></span>
      </button>)}
    </div>
    <div className="concept-copy" aria-live="polite" key={index}>
      <div className="inst"><img src={"/assets/orgs/"+d.logo+(index===2?".svg":".jpg")} alt=""/>{d.org[lang]}</div>
      <h2>{d.title[lang]}</h2>
      <small>{d.meta[lang]}</small>
      <p>{d.award?.[lang]||d.notes[0][lang]}</p>
      {d.award&&<details><summary>{en?"More about my time at UNI":"Más sobre mi paso por la UNI"}</summary>{d.notes.map(n=><p key={n.es}>{n[lang]}</p>)}</details>}
      <div className="concept-links">{labels.map((label,i)=><button key={label} aria-pressed={i===index} onClick={()=>set(i)}>{label}</button>)}</div>
    </div>
  </div>
}
const card=["BEGIN:VCARD","VERSION:3.0","N:Lobaton Salas;Oscar;;;","FN:Oscar Lobaton Salas","TITLE:SRE & Forward Deployed Engineer","EMAIL:"+LINKS.emailText,"URL:https://0vas.com/","END:VCARD",""].join("\r\n");
function Connect({lang}){
  const en=lang==="en";
  const reader=useRef(null);
  const [notice,message]=useState("");
  async function copy(){
    try{await navigator.clipboard.writeText(LINKS.emailText);message(en?"Copied":"Copiado")}
    catch{message(en?"Select the address to copy":"Selecciona el correo para copiarlo")}
  }
  return <div className="concept connect">
    <div className="concept-copy">
      <small>LIMA, {en?"PERU":"PERÚ"}　 /　 UTC−5　 /　 ES · EN</small>
      <h2>{en?"Let’s talk":"Hablemos"}<span>.</span></h2>
      <p>{en?"Have a platform challenge or a talk in mind?":"¿Tienes un reto de ingeniería de plataformas o quieres invitarme a dar una charla?"}</p>
      <div className="mailrow"><a href={LINKS.email}><Mail size={17} aria-hidden="true"/>{LINKS.emailText}</a><button onClick={copy} aria-live="polite">{notice?<Check size={15}/>:<Copy size={15}/>}{notice||(en?"Copy":"Copiar")}</button></div>
      <div className="concept-links">
        <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer"><AssetIcon base="/assets/brands/linkedin" size={18} fallbackId="linkedin"/>LinkedIn</a>
        <a href={LINKS.github} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true"/>GitHub</a>
        <a href={LINKS.credly} target="_blank" rel="noopener noreferrer"><AssetIcon base="/assets/brands/credly" size={18} fallbackId="credly"/>Credly</a>
      </div>
      <a className="credit-line" href={LINKS.music} target="_blank" rel="noopener noreferrer">{en?"Music":"Música"} · FiftySounds</a>
    </div>
    <ContactLight en={en} card={card}>
      <b>0vas<span>.</span></b>
      <div><img className="contact-portrait" src="/assets/web/profile-retouched.webp" alt="" draggable="false"/><strong>Oscar Lobaton Salas</strong><span>SRE & Forward Deployed Engineer</span></div>
      <button className="contact-qr" aria-haspopup="dialog" aria-label={en?"Enlarge contact QR code":"Ampliar QR de contacto"} onClick={()=>reader.current.showModal()}>
        <QRCodeSVG aria-hidden="true" fgColor="var(--qr-foil, #82F5E4)" bgColor="transparent" value={card} marginSize={4} size={168}/>
      </button>
    </ContactLight>
    <dialog ref={reader} className="qr-reader" aria-labelledby="scan-title" onClick={e=>{if(e.target===e.currentTarget)reader.current.close()}}>
      <strong id="scan-title">{en?"Scan to save contact":"Escanea para guardar el contacto"}</strong>
      <QRCodeSVG aria-labelledby="scan-title" fgColor="#062A4A" bgColor="#F3FFFD" value={card} marginSize={4} size={342}/>
      <form method="dialog"><button>{en?"Close":"Cerrar"}</button></form>
    </dialog>
  </div>
}
export default function Concepts({id,lang}){
 return id==="contact"?<Connect lang={lang}/>:new URLSearchParams(location.search).get("concept")==="books"?<Library lang={lang}/>:<Academic lang={lang}/>
}
