import { flushSync } from "react-dom";
import {useReducedMotion,toggleMotion,prefersReduced} from "./hooks/motionPreference";
import {Waves,Pause,Languages,Check,ChevronDown} from "lucide-react";
import "./styles/transit.css";
import {ThemeSwitch,AccentMenu,DockItem,useAccent} from "./components/Appearance";
import { SectionActivity } from "./hooks/sectionActivity";
import { Component, memo, startTransition, useLayoutEffect, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { Icon } from "./components/Icons.jsx";
import {backgroundMode,sectionBackground} from "./components/backgroundMode";
import {BackgroundPicker,Tide} from "./components/BackgroundPreview";

import { useMusic } from "./hooks/useMusic.js";
import { LINKS } from "./data/content.js";
import { STRINGS, detectLang } from "./i18n.js";
import Profile from "./screens/Profile.jsx";
const Career=lazy(()=>import("./screens/Career.jsx"));
const Community=lazy(()=>import("./screens/Community.jsx"));
const Speaking=lazy(()=>import("./screens/Speaking.jsx"));
const Projects=lazy(()=>import("./screens/Projects.jsx"));
const Education=lazy(()=>import("./screens/Education.jsx"));
const Contact=lazy(()=>import("./screens/Contact.jsx"));

const Concepts = lazy(() => import("./gallery/Concepts.jsx"));
const Gallery = lazy(() => import("./gallery/Gallery.jsx"));
const Certs = lazy(() => import("./screens/Certs.jsx").catch(() => ({
  default: function CertsUnavailable({ lang }) {
    return (
      <div className="screen-inner" role="alert">
        <p>{STRINGS[lang].certifications.loadError}</p>
        <a className="tlink" href={LINKS.credly}>Credly</a>
      </div>
    );
  },
})));

const SCREEN_IDS = ["profile", "career", "community", "speaking", "projects", "education", "certifications", "contact"];
const ROUTE_ALIASES = { home: "profile" };
const COMPONENTS = { profile: Profile, career: Career, community: Community, speaking: Speaking, projects: Projects, education: Education, certifications: Certs, contact: Contact };
// Start independent chunks together, before taking a view-transition snapshot.
const sectionModules = {
  career: () => import("./gallery/Gallery.jsx"),
  community: () => import("./gallery/Gallery.jsx"),
  projects: () => Promise.all([import("./gallery/Gallery.jsx"), import("./gallery/Collection")]),
  speaking: () => Promise.all([import("./screens/Speaking.jsx"), import("./components/TourGlobe.jsx")]),
  education: () => import("./gallery/Concepts.jsx"),
  certifications: () => Promise.all([import("./screens/Certs.jsx"),
    window.matchMedia("(min-width: 721px)").matches && import("./components/EChart.jsx")]),
  contact: () => import("./gallery/Concepts.jsx"),
};
function prepareSection(id) {
  return sectionModules[id]?.().catch(() => {}); // React handles load errors on actual navigation.
}

// Individual snapshots escape overflow clipping. Keep partially visible content
// in the stage so it stays inside the same scroll viewport throughout navigation.
function markVisibleParts(){
  const screen=document.querySelector(".stage:not([inert]) .screen");
  if(!screen)return;
  const bounds=screen.getBoundingClientRect();
  const parts=screen.querySelectorAll(".hs-intro,.hs-about,.job-record,.season-card,.cd-caption,.concept-copy,.cert-registry-wrap,.archive-detail,.hs-gallery,.badge-pair,.tp-world,.cd-view,.niche,.contact-object,.sun-wrap,.study-activities,.expertise,.hs-numbers,.season-list,.season-tools,.season-links,.cd-bar,.study-switch,.cert-toolbar");
  const visible=Array.from(parts, el => {
    const box=el.getBoundingClientRect();
    return box.height>0 && box.top>=bounds.top-1 && box.bottom<=bounds.bottom+1;
  });
  parts.forEach((el, i) => el.toggleAttribute("data-part",visible[i]));
}

function screenFromHash() {
  const rawId = window.location.hash.replace(/^#\/?/, "");
  const id = ROUTE_ALIASES[rawId] || rawId;
  const i = SCREEN_IDS.indexOf(id);
  return i >= 0 ? i : 0;
}

const scenePhotos = {
 career:"web/career.webp", community:"web/agile-summit-2025.webp",
 speaking:"web/speaking.webp", education:"web/education.webp",
 certifications:"bg/certifications.svg", contact:"bg/contact.jpg"
};
function SceneBg({screen}){
 const file=scenePhotos[screen];
 return file ? <img className={"scene-photo scene-"+screen} src={"/assets/"+file} alt="" decoding="async"/> : null;
}

// Retain the first-session signature, but let any interaction dismiss it immediately.
const INTRO_STEP_MS = 76;
const INTRO_HOLD_MS = 120;
const INTRO_FADE_MS = 180;

function OpeningSequence({ copy }) {
  const reduced=useReducedMotion();
  const [visible, setVisible] = useState(() => {
    try {
      if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      return !sessionStorage.getItem("ovas-intro-v4");
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const finish = useCallback(() => {
    try { sessionStorage.setItem("ovas-intro-v4", "1"); } catch {}
    setVisible(false);
  }, []);

  useEffect(()=>{if(reduced && visible)finish()},[reduced,visible,finish]);
  const total = copy.lines.length + 1; // boot lines + the "all green" footer

  useEffect(() => {
    if (!visible) return undefined;
    const dismiss = ["pointerdown", "keydown", "wheel", "hashchange"];
    dismiss.forEach(type => window.addEventListener(type, finish, {passive:true}));
    const tick = window.setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        if (next >= total) window.clearInterval(tick);
        return next;
      });
    }, INTRO_STEP_MS);
    const revealDone = INTRO_STEP_MS * total;
    const leaveTimer = window.setTimeout(() => setLeaving(true), revealDone + INTRO_HOLD_MS);
    const doneTimer = window.setTimeout(finish, revealDone + INTRO_HOLD_MS + INTRO_FADE_MS);
    return () => {
      dismiss.forEach(type => window.removeEventListener(type, finish));
      window.clearInterval(tick);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [finish, total, visible]);

  if (!visible) return null;
  return (
    <div className={`opening-sequence ${leaving ? "leaving" : ""}`} aria-hidden="true">
      <div className="boot-grid" />
      <div className="boot-scan" />
      <div className="boot-terminal mono brk">
        <div className="boot-head">
          <strong>0VAS</strong>
          <span>{copy.system}</span>
        </div>
        <div className="boot-log">
          {copy.lines.map((line, index) => (
            <p key={line.label} className={`boot-line ${step > index ? "in" : ""}`}>
              <span className="bl-label">{line.label}</span>
              <span className="bl-dots" aria-hidden="true" />
              <b className="bl-ok">{line.value}</b>
            </p>
          ))}
        </div>
        <div className={`boot-foot ${step >= total ? "in" : ""}`}>
          <span className="boot-green"><i />{copy.allGreen}</span>
          <span className="boot-ready">▸ {copy.ready}<b className="boot-cursor" /></span>
        </div>
        <div className="boot-progress"><span /></div>
      </div>
    </div>
  );
}

function Backdrop({ screen, theme, mode }) {
  if (mode !== "original") return (
    <div className={`backdrop backdrop-${screen} bg-preview bg-${mode}`} aria-hidden="true">
      {mode==="tide" && <Tide/>}
      {mode!=="original" && <SceneBg screen={screen}/> }
    </div>
  );
  return (
    <div className={`backdrop backdrop-${screen}`} aria-hidden="true">
      <div className="bd-band-2" />
      <div className="bd-band" />
      <SceneBg screen={screen}/>
      <div className="bd-beam b1" />
      <div className="bd-beam b2" />
      <div className="bd-tris" />
      <div className="bd-diamond d1" />
      <div className="bd-diamond d2" />
      <div className="bd-diamond d3" />
      <div className="bd-diamond d4" />
      <div className="bd-diamond d5" />
      <div className="bd-sheen" />
    </div>
  );
}

function LanguageSwitch({lang,setLang,label}){
  const [open,setOpen]=useState(false);
  const trigger=useRef(null);
  const container=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const outside=e=>{if(!container.current?.contains(e.target))setOpen(false)};
    document.addEventListener("pointerdown",outside);
    return ()=>document.removeEventListener("pointerdown",outside);
  },[open]);
  function close(){
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  }
  return <div className="language-switch" ref={container}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onKeyDown={e=>{
      if(open&&e.key==="Escape"){e.stopPropagation();close();return}
      if(!["ArrowDown","ArrowUp"].includes(e.key))return;
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(()=>{
        const items=container.current?.querySelectorAll(".language-options button");
        if(!items?.length)return;
        const index=Array.from(items).indexOf(document.activeElement);
        const step=e.key==="ArrowDown"?1:-1;
        items[index<0?(step>0?0:items.length-1):(index+step+items.length)%items.length].focus();
      });
    }}>
    <button type="button" ref={trigger} className="language-trigger" aria-expanded={open} aria-controls={open?"locale-options":undefined}
      aria-label={label+" · "+(lang==="es"?"Español":"English")} onClick={()=>setOpen(!open)}>
      <Languages size={19} aria-hidden="true"/><ChevronDown size={14} aria-hidden="true"/>
    </button>
    {open&&<div id="locale-options" className="language-options" role="group" aria-label={label}>
      {["es","en"].map(code=><button type="button" key={code} lang={code}
        aria-pressed={lang===code} onClick={()=>{setLang(code);close()}}>
        {code==="es"?"Español":"English"}{lang===code&&<Check size={16}/>}
      </button>)}
    </div>}
  </div>
}

function Settings({ S, lang, appearance, music }) {
  const [open, setOpen] = useState(false);
  const [credit, setCredit] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onEsc);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onEsc); };
  }, [open]);

  return (
    <div className="settings" ref={ref}>
      <button className={`settings-btn ${open ? "open" : ""}`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={S.options}>
        <Icon id="settings" size={14} />
        <span>{S.options}</span>
        <Icon id="chevron" size={12} className="chev" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="settings-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="opt-row">
              <span className="sp-lab">{S.optTheme}</span>
              <AccentMenu {...appearance} lang={lang}/>
            </div>
            {music?.available && (
              <div className="opt-row">
                <span className="sp-lab">
                  {S.optMusic}
                  <button
                    type="button"
                    className={`opt-info ${credit ? "on" : ""}`}
                    onClick={() => setCredit((v) => !v)}
                    aria-label={S.musicInfo}
                    aria-expanded={credit}
                    title={S.musicInfo}
                  >i</button>
                </span>
                <div className="sp-vol">
                  <Icon id="music-off" size={12} />
                  <input
                    type="range" min="0" max="100" step="1"
                    value={Math.round(music.volume * 100)}
                    onChange={(e) => music.setVolume(Number(e.target.value) / 100)}
                    aria-label={S.optMusic}
                    style={{ "--vol": `${Math.round(music.volume * 100)}%` }}
                  />
                  <Icon id="music" size={12} />
                </div>
                {credit && (
                  <p className="opt-credit">
                    {S.contact.musicBy}{" "}
                    <a href={LINKS.music} target="_blank" rel="noopener noreferrer">FiftySounds</a>
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// A parked section retains its dimensions, scroller, iframe and GPU resources.
// Memoize its contents so warming another route does not re-render this one.
const SectionContent = memo(function SectionContent({id,lang,theme,title}) {
  const classic = new URLSearchParams(location.search).get("concept") === "list";
  const Screen = id === "contact" || (id === "education" && !classic) ? Concepts : COMPONENTS[id];
  return ["career","community","projects"].includes(id)
    ? <Gallery {...{id,theme,lang,title}}><Screen theme={theme} lang={lang} /></Gallery>
    : <Screen id={id} theme={theme} lang={lang} />;
});

// Keep a failed background import isolated from the page being read.
class SectionBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <button className="tlink" onClick={() => location.reload()}>
      {this.props.lang === "es" ? "Volver a cargar la sección" : "Reload section"}
    </button>;
  }
}

const Section = memo(function Section({id,lang,theme,active}) {
  const title = STRINGS[lang][id].title;
  return (
    <main className={`stage ${title ? "stage-titled" : ""}`} data-screen={id}
          inert={active ? undefined : ""} aria-hidden={active ? undefined : true}>
      <SectionActivity.Provider value={active}>
        <Suspense fallback={null}>
          <section className="screen screen-enter" data-screen={id}>
            <SectionBoundary lang={lang}>
              <SectionContent {...{id,lang,theme,title}}/>
            </SectionBoundary>
          </section>
        </Suspense>
      </SectionActivity.Provider>
    </main>
  );
});

function usePreparedSections(id) {
  const [prepared, setPrepared] = useState(() => [id]);
  useEffect(() => {
    const include = next => setPrepared(ids => ids.includes(next) ? ids : [...ids,next]);
    include(id);
    const network = navigator.connection;
    if (network?.saveData || /2g/.test(network?.effectiveType)) return;
    let stopped = false, timer, idle;
    // Keep the first paint and live interactions ahead of speculative work.
    const queue = SCREEN_IDS.filter(next => next !== id && !prepared.includes(next));
    const busy = () => document.hidden || document.documentElement.hasAttribute("data-switching")
      || navigator.scheduling?.isInputPending?.({includeContinuous:true});
    const schedule = () => {
      if (stopped || !queue.length) return;
      timer = setTimeout(() => {
        if (busy()) {
          schedule();
        } else if (window.requestIdleCallback) {
          idle = window.requestIdleCallback(warm, {timeout:500});
        } else warm();
      }, 140);
    };
    async function warm() {
      if (stopped || busy()) return schedule();
      const next = queue.shift();
      if (scenePhotos[next]) {
        const image = new Image();
        image.fetchPriority = "low";
        image.src = "/assets/" + scenePhotos[next];
        image.decode().catch(() => {});
      }
      try {
        await sectionModules[next]?.();
        if (stopped) return;
        if (busy()) queue.unshift(next);
        else startTransition(() => include(next));
      } catch {
        // An unavailable optional chunk must not block other destinations.
      }
      schedule();
    }
    schedule();
    return () => {
      stopped = true;
      clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
    };
  }, [id]);
  return prepared;
}

export default function App() {
  const [background,setBackground] = useState(()=>new URLSearchParams(location.search).has("bg") ? backgroundMode(location.search) : "auto");
  const comparing = new URLSearchParams(window.location.search).get("compare")==="1";
  const reduced=useReducedMotion();
  const navigate=useRef(null);
  const current=useRef(screenFromHash());
  const motionLabel=lang=>lang==="es"?"Reducir movimiento":"Reduce motion";
  const [idx, setIdx] = useState(screenFromHash);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");
  const appearance=useAccent(theme);
  const [lang, setLang] = useState(detectLang);
  const navMenuRef = useRef(null);
  const warmTimer = useRef(null);
  useEffect(() => () => clearTimeout(warmTimer.current), []);
  const music = useMusic();

  const S = STRINGS[lang];

  const go = useCallback((i) => {
    const n = (i + SCREEN_IDS.length) % SCREEN_IDS.length;
    if (n===screenFromHash()) return;
    history.pushState(null,"","#/"+SCREEN_IDS[n]);
    navigate.current?.();
  }, []);

  // Start prepared routes directly from the input event. Back/forward still follows the URL.
  useLayoutEffect(()=>{
    current.current=idx;
  },[idx]);

  useEffect(() => {
    let active;
    function cancel(){
      active?.skipTransition();
      active=null;
      delete document.documentElement.dataset.switching;
    }
    let request = 0;
    const onHash = async () => {
      const ticket = ++request;
      const next=screenFromHash();
      if (window.location.hash.replace(/^#\/?/, "") === "home") {
        window.history.replaceState(null, "", "#/profile");
      }
      cancel();
      const ready = document.querySelector(`main[data-screen="${SCREEN_IDS[next]}"] .screen`);
      if (!ready && next !== current.current) await prepareSection(SCREEN_IDS[next]);
      if (ticket !== request || next !== screenFromHash()) return;
      if(prefersReduced() || next===current.current || !document.startViewTransition){
        setIdx(next);
        return;
      }
      const delta=next-current.current;
      const forward=Math.abs(delta)===SCREEN_IDS.length-1?delta<0:delta>0;
      document.documentElement.dataset.travel=forward?"forward":"back";
      markVisibleParts();
      const transition=document.startViewTransition(()=>{
        if(next!==screenFromHash())return;
        flushSync(() => setIdx(next));
        markVisibleParts();
      });
      // Rapid taps can skip the old snapshot before its ready promise resolves.
      transition.ready.catch(error => {
        if (error.name !== "AbortError") console.error(error);
      });
      active=transition;
      document.documentElement.dataset.switching="";
      transition.finished.then(()=>{
        if(active===transition){active=null;delete document.documentElement.dataset.switching;}
      });
    };
    navigate.current=onHash;
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => {navigate.current=null;request++;cancel();window.removeEventListener("hashchange",onHash)};
  }, [reduced]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.target.closest?.('input, textarea, select, button, [role="tab"], [role="button"], a')) return;
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, go]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("ovas-theme", theme); } catch {}
  }, [theme]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) url.searchParams.set("lang",lang);
    if (url.searchParams.has("theme")) url.searchParams.set("theme",theme);
    if (url.href !== window.location.href) history.replaceState(history.state,"",url);
  }, [lang,theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("ovas-lang", lang); } catch {}
  }, [lang]);

  useEffect(() => {
    const menu = navMenuRef.current;
    const active = menu?.querySelector('[aria-current="page"]');
    if (!menu || !active) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const maxLeft = Math.max(0, menu.scrollWidth - menu.clientWidth);
      const centred = active.offsetLeft - ((menu.clientWidth - active.offsetWidth) / 2);
      const nextLeft = Math.min(maxLeft, Math.max(0, centred));

      menu.scrollTo({ left: nextLeft, behavior: reduced ? "auto" : "smooth" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [idx, lang,reduced]);

  const id = SCREEN_IDS[idx];
  const mode = sectionBackground(id,background);
  useEffect(()=>{
    document.title = S[id].label+" · Oscar Lobaton Salas";
  },[id,S]);
  const prepared = usePreparedSections(id);
  const title = S[id].title;
  const key = `${id}-${lang}`;

  return (
    <MotionConfig reducedMotion={reduced?"always":"never"}>
      <Backdrop screen={id} theme={theme} mode={mode} />
      {comparing && <BackgroundPicker mode={mode} change={setBackground} lang={lang}/>}

      {/* top chrome */}
      <header className={`chrome-top ${title ? "chrome-top-titled" : ""}`} data-screen={id}>
        <div className="ct-left">
          <div className="rule" />
          <p className="ct-eyebrow">{S.eyebrow}</p>
          {title && <h1 key={key} className="ct-title ct-title-enter" data-text={title}>{title}</h1>}
        </div>
        <div className="ct-right">
          <ThemeSwitch dark={theme==="dark"} label={S.optTheme+" · "+(theme==="dark"?S.themeLight:S.themeDark)} toggle={()=>setTheme(current=>current==="dark"?"light":"dark")}/>
          {music.available && (
            <button
              type="button"
              className={`music-toggle ${music.playing ? "on" : ""}`}
              onClick={music.toggle}
              aria-pressed={music.playing}
              aria-label={music.playing ? S.musicPause : S.musicPlay}
              title={music.playing ? S.musicPause : S.musicPlay}
            >
              <Icon id={music.playing ? "music" : "music-off"} size={15} />
            </button>
          )}
          <button className={`music-toggle motion-control ${reduced?"on":""}`} aria-label={motionLabel(lang)} aria-pressed={reduced}
            title={reduced?(lang==="es"?"Activar movimiento":"Enable motion"):motionLabel(lang)} onClick={toggleMotion}>
            {reduced?<Pause size={17}/>:<Waves size={18}/>}
          </button>
          <LanguageSwitch lang={lang} setLang={setLang} label={S.optLanguage}/>
          <Settings S={S} lang={lang} appearance={appearance} music={music} />
        </div>
      </header>
      {music.src && <audio ref={music.audioRef} src={music.src} loop preload="none" />}

      {/* stage */}
      {SCREEN_IDS.map(sid => (sid === id || prepared.includes(sid)) &&
        <Section key={sid} id={sid} lang={lang} theme={theme} active={sid === id}/>)}

      {/* bottom chrome */}
      <nav className="chrome-bottom" aria-label={lang==="es"?"Secciones":"Sections"}>
        <span className="cb-index">N° <b>{idx + 1}</b> / {SCREEN_IDS.length}</span>
        <div className="cb-menu" ref={navMenuRef}>
          {SCREEN_IDS.map((sid, i) => (
            <button
              key={sid}
              className={`cb-item ${i === idx ? "on" : ""}`}
              onPointerEnter={e => {
                if (e.pointerType === "mouse" && i !== idx && !navigator.connection?.saveData) {
                  warmTimer.current = setTimeout(() => prepareSection(sid), 85);
                }
              }}
              onPointerLeave={() => clearTimeout(warmTimer.current)}
              onPointerDown={() => {
                clearTimeout(warmTimer.current);
                prepareSection(sid);
              }}
              onFocus={() => { if (i !== idx && !navigator.connection?.saveData) prepareSection(sid); }}
              onClick={() => go(i)}
              aria-current={i === idx ? "page" : undefined}
            >
              <DockItem index={i} active={i===idx} label={S[sid].label}/>
            </button>
          ))}
        </div>
        <span className="hint" aria-hidden="true">
          <span className="key">◄►</span><span className="lab">{S.navigate}</span>
        </span>
      </nav>

      <OpeningSequence copy={S.intro} />
    </MotionConfig>
  );
}
