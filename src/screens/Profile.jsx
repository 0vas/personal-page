import Expertise from "../components/Expertise";
import HomeStudio from "./HomeStudio";
import {useInView} from "motion/react";
import {Folder,FolderOpen,ChevronLeft,ChevronRight} from "lucide-react";
import { useRef, useState } from "react";
import { Micro, useTyped } from "../components/bits.jsx";
import { AssetIcon, Icon } from "../components/Icons.jsx";
import CapabilityMatrix from "../components/CapabilityMatrix.jsx";
import { ROLES, LINKS, PROFILE, BIO } from "../data/content.js";
import { L, STRINGS } from "../i18n.js";

const BIO_FAN = [0,1,-1,0];
const topics = {
  es:["Confiabilidad en Cobre","Plataformas en Credicorp","InnerSource e IA","Comunidad e investigación"],
  en:["Reliability at Cobre","Platforms at Credicorp","InnerSource and AI","Community and research"]
};
function BioDeck({lang,copy}) {
  const [front,setFront]=useState(0);
  const [closed,close]=useState(false);
  const folder=useRef(null);
  const visible=useInView(folder,{once:true,amount:.15});
  const open=visible&&!closed;
  const move=step=>setFront(i=>(i+step+BIO.length)%BIO.length);
  const en=lang==="en";
  return <div className="bio-deck" ref={folder} data-open={open}>
    <ol className="bio-stack" aria-hidden={!open}>
      {BIO.map((beat,index)=>{
        const depth=(index-front+BIO.length)%BIO.length;
        return <li key={beat.index} className={depth?"bio-card":"bio-card is-front"}
          style={{"--fan":BIO_FAN[depth],zIndex:BIO.length-depth}} aria-hidden={depth!==0}>
          <button className="bio-plate" disabled={depth!==0||!open} onClick={()=>{
            move(1);
            requestAnimationFrame(()=>folder.current?.querySelector(".is-front button")?.focus({preventScroll:true}));
          }} aria-label={topics[lang][index]+". "+L(beat.body,lang)+" "+copy.deckHint}>
            <span className="bio-label">{topics[lang][index]}</span>
            <span className="bio-body">{L(beat.body,lang)}</span>
          </button>
        </li>
      })}
    </ol>
    <div className="bio-pocket">
      <button className="bio-folder-toggle" aria-expanded={open} onClick={()=>close(!closed)}>
        {open?<FolderOpen size={21}/>:<Folder size={21}/>}
        {copy.fileKicker.replace("// ","")}
      </button>
      {open&&<div className="bio-controls">
        <button className="bio-prev" aria-label={en?"Previous card":"Ficha anterior"} onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
        <span>{BIO[front].index} / 0{BIO.length}</span>
        <button className="bio-next" aria-label={en?"Next card":"Ficha siguiente"} onClick={()=>move(1)}><ChevronRight size={18}/></button>
      </div>}
    </div>
    <p className="sr-only" aria-live="polite">{open?L(BIO[front].body,lang):""}</p>
  </div>
}
function ProfileBlock({ children, className, style }) {
  return <div className={className} style={style}>{children}</div>;
}

export default function Profile({ lang, theme }) {
  const S = STRINGS[lang];
  const bio = (
      <div className="profile-bio">

          <BioDeck lang={lang} copy={S.profile} />
        </div>
  );
  const file = (
      <div className="profile-file">
        {bio}
        <ProfileBlock className="profile-capabilities">
          <CapabilityMatrix lang={lang} copy={S.profile} />
        </ProfileBlock>
      </div>
  );
  if (new URLSearchParams(window.location.search).get("home") !== "classic") {
    return <HomeStudio lang={lang} roleLine={<RoleLine lang={lang}/>}><Expertise lang={lang}>{bio}</Expertise></HomeStudio>;
  }

  return <ClassicProfile lang={lang} file={file}/>;
}

function RoleLine({lang}) {
  const roles = ROLES[lang] || ROLES.en;
  const primaryRole = roles[0];
  const typedRole = useTyped(roles);
  const roleReserve = roles.reduce((longest, role) => role.length > longest.length ? role : longest, primaryRole);

  return (
    <p className="profile-role">
      <span className="sr-only">{roles.join(", ")}</span>
      <span className="role-reserve" aria-hidden="true">{roleReserve}<span className="caret" /></span>
      <span className="role-live" aria-hidden="true">{typedRole}<span className="caret" /></span>
    </p>
  );
}

function ClassicProfile({lang,file}) {
  const S = STRINGS[lang];
  return (
    <div className="screen-inner profile">
      <div className="profile-hero">
        <ProfileBlock className="profile-kicker-block"><p className="kicker">{L(PROFILE.kicker, lang)}</p></ProfileBlock>
        <ProfileBlock className="profile-name-block">
          <h1 className="profile-name">
            <span className="n1">OSCAR</span><span className="n2" data-text="LOBATON">LOBATON</span><span className="n3">SALAS</span>
          </h1>
        </ProfileBlock>
        <ProfileBlock className="profile-role-block">
          <RoleLine lang={lang}/>
        </ProfileBlock>
        <ProfileBlock className="profile-lede-block">
          <p className="lede profile-lede">{L(PROFILE.lede, lang)}</p>
        </ProfileBlock>
        <ProfileBlock className="profile-cta-block">
          <div className="profile-cta">
            <a className="btn btn-solid dbar" href="#/contact">{S.contactBtn}</a>
          </div>
        </ProfileBlock>
        <ProfileBlock className="profile-net-block">
          <ul className="net profile-net" style={{ listStyle: "none" }}>
            <li><a href={LINKS.github} target="_blank" rel="noopener noreferrer"><Icon id="github" />GitHub</a></li>
            <li>
              <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
                <AssetIcon base="/assets/brands/linkedin" fallbackId="linkedin" size={20} className="brand-mark-linkedin" />
                LinkedIn
              </a>
            </li>
            <li>
              <a href={LINKS.credly} target="_blank" rel="noopener noreferrer">
                <AssetIcon base="/assets/brands/credly" fallbackId="credly" size={20} className="brand-mark-credly" />
                Credly
              </a>
            </li>
            <li><a href={LINKS.email}><Icon id="mail" />Email</a></li>
          </ul>
        </ProfileBlock>
      </div>

      <ProfileBlock className="profile-photo">
        <Micro text="TRHS / 8.3" style={{ top: -18, right: "12%" }} />
        <div className="profile-photo-frame">
          <div className="ph">
            <img src="/assets/profile-retouched.jpg" alt="Oscar Lobaton Salas" fetchPriority="high" />
          </div>
          <span className="brk ph-frame" aria-hidden="true" />
        </div>
        <a
          className="profile-photo-channel dbar"
          href={LINKS.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub — @0vas"
        >
          <span className="profile-photo-channel-inner"><Icon id="github" /> GITHUB // @0VAS</span>
        </a>
      </ProfileBlock>

      {file}
    </div>
  );
}
