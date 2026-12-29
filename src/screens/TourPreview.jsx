import {prefersReduced} from "../hooks/motionPreference";
import {Suspense, useRef, useMemo, useState} from "react";
import {Check, ArrowLeft, ArrowRight, ArrowUpRight, Play, Globe2, ChevronDown, Image, Maximize2, X} from "lucide-react";
import {TALKS, LINKS} from "../data/content";
import {L, STRINGS} from "../i18n";
import {Photo} from "../components/Icons";
import CountryFlag from "../components/CountryFlag";
import "../styles/tour-preview.css";
import "../styles/showcase.css";

export function TalkPoster({talk}){
  const [attempt, retry] = useState(0);
  if (!talk.poster) return <Photo base={`/assets/talks/${talk.slug}`} className="tp-photo"/>;
  if (attempt<2) return <img className="tp-photo" alt="" referrerPolicy="no-referrer" src={attempt ? talk.poster : talk.poster.replace("hqdefault","maxresdefault")} onError={()=>retry(n=>n+1)}/>;
  return <span className="tp-cover"><Globe2 size={38}/>GitOps in InnerSource<small>InnerSource Commons · 2026</small></span>;
}

export default function TourPreview({preview,lang,years,sel,geoIndex,activationKey,selectMission,TourGlobe}){
  const talk=TALKS[sel], S=STRINGS[lang].speaking, es=lang==="es";
  const layout=new URLSearchParams(window.location.search).get("layout");
  const [picture,setPicture]=useState(false);
  const card=useRef(null);
  const yearsNav=useRef(null);
  const showGlobe=()=>yearsNav.current?.closest(".screen")?.scrollTo({
    top:0,behavior:prefersReduced()?"instant":"smooth"
  });
  const agenda=preview==="agenda" || preview==="seasons";
  // Preserve original indices for marker clicks, even in a single-year view.
  const mappedTalks=useMemo(()=>TALKS.map(event=>
    event.countryCodes.includes("GLOBAL") || (agenda && event.year!==talk.year)
      ? {...event,geo:[]} : event.virtual && es ? {...event,geo:event.geo.map(p=>({...p,label:({US:"EE. UU.",JP:"JAPÓN",DE:"ALEMANIA"})[p.country] || p.label}))} : event
  ),[agenda,talk.year,es]);
  const date=talk.date ? new Intl.DateTimeFormat(lang,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(talk.date)) : talk.year;
  const number=n=>String(n).padStart(2,"0");
  const location=L(talk.where,lang);
  const action=talk.url?.includes("/@") ? S.channel : talk.broadcast ? (es?"Ver charla":"Watch talk") : (es?"Ver evento":"Event");
  const jump=delta=>selectMission((sel+delta+TALKS.length)%TALKS.length);
  const rows=TALKS.map((event,i)=>({event,i}));
  const viewer=useRef(null);
  const media=useRef(null);
  const expand=()=>{
    const img=media.current?.querySelector("img");
    if(!img?.naturalWidth)return;
    viewer.current.querySelector("img").src=img.currentSrc;
    viewer.current.showModal();
  };
  const photoLabel=es?"Ampliar foto":"Enlarge photo";
  const slide=<div className="tp-slide" key={talk.slug} aria-live="polite">
    <button className="tp-media" ref={media} aria-label={photoLabel+" · "+talk.name} onClick={expand}><TalkPoster talk={talk}/></button>
    <dialog className="talk-viewer" ref={viewer} aria-label={talk.name} onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}>
      <div><span>{talk.name} · {talk.year}</span>
      <button aria-label={es?"Cerrar":"Close"} onClick={()=>viewer.current.close()}><X size={22}/></button></div>
      <img alt={talk.name+" · "+talk.title} referrerPolicy="no-referrer"/>
    </dialog>
    <div className="tp-story">
      <div className="tp-when">{date} · {location}</div>
      <h2>{talk.name}</h2>
      <p>{talk.title}</p>
      <div className="tp-actions">
        {talk.url && <a href={talk.url} target="_blank" rel="noreferrer">{talk.broadcast?<Play size={15}/>:<ArrowUpRight size={16}/>}{action}</a>}
        <button className="photo-expand" onClick={expand} aria-label={photoLabel} title={photoLabel}><Maximize2 size={18}/></button>
        <details><summary>{es?"Resumen":"Summary"}</summary><p>{L(talk.desc,lang)}</p></details>
      </div>
    </div>
  </div>;
  const places=mappedTalks[sel].geo;
  const annual=preview==="seasons" && layout!=="duo" && layout!=="focus";
  const renderPlanet=flags=><section className="tp-world">
    <Suspense fallback={null}><TourGlobe talks={mappedTalks} selected={sel} focusedGeo={geoIndex} activationKey={activationKey} onSelect={selectMission}
      selectLabel={S.selectLocation} statusLabel={S.locationLocked} ariaPrefix={S.globeAria}/></Suspense>
    {flags}
    {!annual && <div className="tp-places">
      {places.length>1 ? places.map((point,i)=><button key={point.label} aria-pressed={geoIndex===i} onClick={()=>selectMission(sel,i)}>{point.label}</button>) :
      <span>{es?"Arrastra para girar · Elige una ubicación":"Drag to rotate · Pick a location"}</span>}
    </div>}
  </section>;
  if(preview==="seasons"){
    const season=rows.filter(({event})=>event.year===talk.year);
    const index=season.findIndex(row=>row.i===sel);
    const move=delta=>selectMission(season[(index+delta+season.length)%season.length].i);
    if(layout==="duo"||layout==="focus"){
      const chooseYear=y=>selectMission(TALKS.findIndex(t=>t.year===y));
      return <div className={"tp seasons showcase "+layout+(picture?" photo-mode":"")}>
        <nav className="season-years" aria-label={es?"Año":"Year"}>
          {years.map(y=><button className="tp-year" key={y} aria-pressed={talk.year===y} onClick={()=>chooseYear(y)}>
            {y}<small>{TALKS.filter(t=>t.year===y).length}</small></button>)}
        </nav>
        <div className="tp-steps">
          <button aria-label={es?"Anterior":"Previous"} onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
          <label className="jump-event">
            <span>{number(index+1)} / {number(season.length)}</span>
            {es?"Elegir charla":"Select talk"} <ChevronDown size={15}/>
            <select aria-label={es?"Elegir charla":"Select talk"} value={sel} onChange={e=>selectMission(Number(e.target.value))}>
              {season.map(({event,i})=><option key={i} value={i}>{event.name}</option>)}
            </select>
          </label>
          <button aria-label={es?"Siguiente":"Next"} onClick={()=>move(1)}><ArrowRight size={18}/></button>
        </div>
        {layout==="focus"&&<div className="view-switch">
          <button aria-pressed={!picture} onClick={()=>setPicture(false)}><Globe2 size={16}/>{es?"Planeta":"Globe"}</button>
          <button aria-pressed={picture} onClick={()=>setPicture(true)}><Image size={16}/>{es?"Foto":"Photo"}</button>
        </div>}
        {renderPlanet()}
        {slide}
        <div className="season-links"><a href={LINKS.slides+'/?lang='+lang} target="_blank" rel="noreferrer">slAIdes ↗</a>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">DevOps Institute Ambassador ↗</a></div>
      </div>
    }
    const locations=new Map();
    for(const {i} of season){
      mappedTalks[i].geo.forEach(({lat,lon,label,country},geo)=>{
        const key=lat+","+lon;
        // Keep the current talk when two events share a venue.
        if(!locations.has(key)||i===sel) locations.set(key,{i,geo,label,code:country ?? mappedTalks[i].countryCodes[geo]});
      });
    }
    const countLabel=es ? `${locations.size} ubicaciones en ${talk.year}` : `${locations.size} locations in ${talk.year}`;
    return <div className="tp seasons photo-tour">
      <div className="season-tools">
      <nav className="season-years" ref={yearsNav} aria-label={es?"Año":"Year"}>
        {years.map(y=><button key={y} className="tp-year" aria-pressed={talk.year===y}
          onClick={()=>{
            selectMission(TALKS.findIndex(t=>t.year===y),null);
            showGlobe();
          }}>{y}<small>{TALKS.filter(t=>t.year===y).length}</small></button>)}
      </nav>
          <div className="tp-steps">
            <button aria-label={es?"Anterior":"Previous"} onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
            <b>{number(index+1)} / {number(season.length)}</b>
            <button aria-label={es?"Siguiente":"Next"} onClick={()=>move(1)}><ArrowRight size={18}/></button>
          </div>
      </div>
      {renderPlanet(
        <nav className="year-places" aria-label={countLabel}>
          {Array.from(locations,([key,{i,geo,label,code}])=>
            <button key={key} aria-label={label} aria-pressed={sel===i && geoIndex===geo}
              onClick={()=>{selectMission(i,geo);showGlobe();}}>
              <span aria-hidden="true"><CountryFlag code={code}/></span>
            </button>)}
        </nav>
      )}
      <div className="season-panel">
        <section className="season-card" ref={card} tabIndex={-1}>
          {slide}
        </section>
        <nav className="season-list" aria-label={S.selectEvent}>
          {season.map(({event,i})=>
            <button key={event.slug} aria-current={sel===i?"true":undefined} onClick={()=>{
              selectMission(i);
              card.current.focus({preventScroll:true});
              card.current.scrollIntoView({block:"nearest",behavior:prefersReduced()?"instant":"smooth"});
            }}>
              <CountryFlag code={event.countryCodes[0]}/><span>{event.name}</span>{sel===i?<Check size={16}/>:<ArrowUpRight size={16}/>}
            </button>)}
        </nav>
        <div className="season-links"><a href={LINKS.slides+'/?lang='+lang} target="_blank" rel="noreferrer">slAIdes ↗</a>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">DevOps Institute Ambassador ↗</a></div>
      </div>
    </div>;
  }
  return <div className={'tp '+preview}>
    <header><div className="tp-steps">
      <button aria-label={es?"Anterior":"Previous"} onClick={()=>jump(-1)}><ArrowLeft size={18}/></button>
      <b>{number(sel+1)} / {number(TALKS.length)}</b>
      <button aria-label={es?"Siguiente":"Next"} onClick={()=>jump(1)}><ArrowRight size={18}/></button>
    </div>
    <a href={LINKS.linkedin} title={S.ambassador} target="_blank" rel="noreferrer">DevOps Institute Ambassador <ArrowUpRight size={15}/></a>
    <a href={LINKS.slides+'/?lang='+lang} target="_blank" rel="noreferrer">slAIdes <ArrowUpRight size={15}/></a></header>
    {renderPlanet()}
    <div className="tp-info">
      {agenda && <div className="tp-years">{years.map(y=><button key={y} aria-pressed={talk.year===y} onClick={()=>selectMission(TALKS.findIndex(t=>t.year===y))}>{y}</button>)}</div>}
      {slide}
      {agenda && <nav aria-label={S.selectEvent}>{rows.filter(({event})=>event.year===talk.year).map(({event,i})=>
        <button key={event.slug} aria-pressed={i===sel} onClick={()=>selectMission(i)}>
          <small>{number(i+1)}</small><span>{event.name}</span><CountryFlag code={event.countryCodes[0]}/>
        </button>)}</nav>}
    </div>
    {!agenda && <nav className="tp-rail" aria-label={S.selectEvent}>{years.map(year=>
      <div key={year}><button className="tp-year" aria-pressed={talk.year===year} onClick={()=>selectMission(TALKS.findIndex(t=>t.year===year))}>{year}</button>
        <div>{rows.filter(({event})=>event.year===year).map(({event,i})=>
          <button key={event.slug} aria-label={number(i+1)+" · "+event.name+" "+year} title={event.name} aria-pressed={sel===i} onClick={()=>selectMission(i)}>
            <i/>{number(i+1)}
          </button>)}</div>
      </div>)}</nav>}
  </div>;
}
