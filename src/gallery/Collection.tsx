import {useSectionActive} from "../hooks/sectionActivity";
import {useReducedMotion} from "../hooks/motionPreference";
import {Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode} from "react";
import {Canvas,useFrame,useThree} from "@react-three/fiber";
import {Group,Mesh,DoubleSide,MeshBasicMaterial,Vector2,AdditiveBlending} from "three";
import {motion} from "motion/react";
import {PROJECTS} from "../data/content";
import repositories from "./repositories.json";
import {catalog} from "./catalog";
import {Github, ArrowUpRight, Disc3, X, ChevronLeft, ChevronRight} from "lucide-react";
import {foilVertex,foilFragment} from "./discFoil";
import {names,press} from "./press";
import {frameCase,layouts,pose,spring,type Layout} from "./layout";
import "./collection.css";
import "./utilities.css";

const technologyNames:Record<string,string>={
 "TYPESCRIPT":"TypeScript","GITHUB ACTIONS":"GitHub Actions","GITHUB WIKI":"GitHub Wiki",
 "GITHUB":"GitHub","GITLAB":"GitLab","SLIDEV":"Slidev","GHAS":"GHAS","CSS":"CSS","QR":"QR","GENAI":"GenAI"
};
function technologyLabel(t:string){
 return technologyNames[t]??t[0]+t.slice(1).toLowerCase();
}
const total=PROJECTS.length;
const mod=(x:number)=>((x%total)+total)%total;
type State={mode:Layout;target:number;open:number|null;reduced:boolean;pick:(i:number)=>void;visit:()=>void};
function Cases(props:State){
  const track=useRef({pos:props.target,velocity:0});
  useFrame(({invalidate},dt)=>{
    const a=track.current;
    [a.pos,a.velocity]=props.reduced?[props.target,0]:spring(a.pos,a.velocity,props.target,Math.min(dt,.08));
    if(a.pos!==props.target)invalidate();
  },-1);
  const shared=useMemo(()=>({glass:press(0,"glass"),tray:press(0,"tray")}),[]);
  useEffect(()=>()=>{shared.glass.dispose();shared.tray.dispose()},[shared]);
  return <>{PROJECTS.map((p,i)=><Jewel key={p.id} {...props} i={i} shared={shared} track={track}/>)}</>;
}

function Jewel({i,shared,mode,target,open,reduced,pick,visit,track}:State&{
 i:number;shared:Record<"glass"|"tray",ReturnType<typeof press>>;track:{current:{pos:number}}
}){
  const root=useRef<Group>(null!),lid=useRef<Group>(null!),disc=useRef<Mesh>(null!);
  const face=useRef<MeshBasicMaterial>(null!);
  const inside=useRef<Mesh>(null!);
  const foil=useMemo(()=>({light:{value:new Vector2()},rotation:{value:0}}),[]);
  const refresh=useThree(state=>state.invalidate);
  const [spine,cover]=useMemo(()=>[press(i,"spine"),press(i,"cover",refresh)],[i,refresh]);
  const label=useRef<ReturnType<typeof press> | null>(null);
  const print=useRef<MeshBasicMaterial>(null!);
  useLayoutEffect(()=>{
    if (open !== i || label.current) return;
    label.current=press(i,"disc",refresh);
    print.current.map=label.current;
    print.current.needsUpdate=true;
    refresh();
  },[open,i,refresh]);
  useEffect(()=>()=>{label.current?.dispose();label.current=null;spine.dispose();cover.dispose()},[spine,cover]);
  const anim=useRef({x:[] as number[],v:Array(9).fill(0),delay:0,last:0});
  useLayoutEffect(()=>{
    anim.current.delay=mod(i-Math.round(target)+4)*.04;
  },[mode]);
  useLayoutEffect(()=>{anim.current.delay=0},[open,target]);
  useFrame(({viewport,invalidate,pointer},delta)=>{
    const a=anim.current,dt=delta>.1?1/60:Math.min(delta,.064);
    const d=mod(i-track.current.pos+4.5)-4.5;
    const current=open===i;
    const z=pose(mode,d);
    const tall=viewport.width<viewport.height*.76;
    const focus=Math.exp(-d*d*3);
    face.current.color.setScalar(current?1:.48+.52*focus);
    if(tall&&mode==="Wave"){
      z[0]=Math.sin(d*1.2)*.37;
      z[1]=-d*1.96;
      z[3]=-.18*(1-focus);
      z[4]=-.24*(1-focus);
    }

    if(current){
      const size=Math.min(viewport.height*(tall?.14:.308),viewport.width*(tall?.31:.14));
      // Turn the open case upright on narrow screens so both halves fit.
      z.splice(0,7,tall?0:.75*size,tall?-.75*size:0,1.42,0,0,tall?-Math.PI/2:0,size);
    }else if(open!==null){
      frameCase(z,d,mode,viewport.width,viewport.height,tall);
      z[6]=0;
    }else{
      frameCase(z,d,mode,viewport.width,viewport.height,tall);
    }
    z.push(current&&Math.abs((a.x[2]??0)-1.42)<.44?1:0,current&&a.x[7]>.62?1:0);
    if(reduced&&current)z[7]=z[8]=1;
    a.delay-=dt;
    if(!a.x.length||reduced||Math.abs(a.last-d)>6&&!current){
      a.x=z;a.v.fill(0);
    }else if(a.delay<=0){
      for(let k=0;k<9;k++){
        if(a.x[k]===z[k]&&!a.v[k])continue;
        [a.x[k],a.v[k]]=spring(a.x[k],a.v[k],z[k],dt);
      }
    }
    if(!reduced&&(current||a.delay>0||a.x.some((x,k)=>x!==z[k])))invalidate();
    a.last=d;
    const [x,y,depth,rx,ry,rz,s,hinge,out]=a.x;
    root.current.position.set(x,y,depth);
    root.current.rotation.set(rx,ry,rz);
    inside.current.rotation.z=-rz;
    root.current.scale.setScalar(Math.max(.001,s));
    root.current.visible=s>.004 && (!tall || Math.abs(y)<viewport.height*.5+1.9*s);
    disc.current.visible=hinge>.005 || out>.005;
    lid.current.rotation.y=-hinge*3.02;
    disc.current.position.set(.04+.73*out,0,.04+.28*out);
    if(disc.current.visible){
      const light=foil.light.value;
      const glide=1-Math.exp(-dt*7);
      light.x+=((reduced?0:pointer.x)-light.x)*glide;
      light.y+=((reduced?0:pointer.y)-light.y)*glide;
      foil.rotation.value=reduced||out<.05?0:foil.rotation.value-dt*out*.07;
      disc.current.rotation.set(-light.y*out*.12,light.x*out*.16,-rz+foil.rotation.value);
      disc.current.scale.setScalar(1+.095*out);
    }
  });
  return <group ref={root} onClick={e=>{e.stopPropagation();pick(i)}}>
    <mesh position={[0,0,-.052]}>
      <boxGeometry args={[2.24,2,.115]}/><meshBasicMaterial map={shared.tray}/>
    </mesh>
    <mesh position={[-1.122,0,0]} rotation={[0,-Math.PI/2,0]}>
      <planeGeometry args={[.18,2]}/><meshBasicMaterial map={spine} side={DoubleSide}/>
    </mesh>
    <mesh position={[1.122,0,0]} rotation={[0,Math.PI/2,0]}>
      <planeGeometry args={[.18,2]}/><meshBasicMaterial map={spine} side={DoubleSide}/>
    </mesh>
    <mesh ref={disc} onClick={open===i?e=>{
      e.stopPropagation();
      if(e.delta<=5)visit();
    }:undefined}>
      {/* Include the clear hub in the disc's click target. */}
      {open===i&&<mesh visible={false}><circleGeometry args={[.135,32]}/></mesh>}
      <ringGeometry args={[.134,.94,128]}/><meshBasicMaterial ref={print} side={DoubleSide}/>
      <mesh position={[0,0,.002]}>
        <ringGeometry args={[.134,.94,128]}/>
        <shaderMaterial uniforms={foil} vertexShader={foilVertex} fragmentShader={foilFragment}
          transparent depthWrite={false} blending={AdditiveBlending}/>
      </mesh>
    </mesh>
    <group position={[-1.12,0,.097]} ref={lid}>
      <mesh position={[1.19,0,-.002]}>
        <planeGeometry args={[2.02,1.96]}/><meshBasicMaterial ref={face} map={cover}/>
      </mesh>
      <mesh ref={inside} position={[1.19,0,-.007]} rotation={[0,Math.PI,0]}>
        <planeGeometry args={[2.02,1.96]}/><meshBasicMaterial map={cover}/>
      </mesh>
      <mesh position={[.1,0,.006]}>
        <planeGeometry args={[.153,1.96]}/><meshBasicMaterial map={spine}/>
      </mesh>
      <mesh position={[.1,0,-.006]} rotation={[0,Math.PI,0]}>
        <planeGeometry args={[.153,1.96]}/><meshBasicMaterial map={spine}/>
      </mesh>
      <mesh position={[1.12,0,0]}>
        <boxGeometry args={[2.25,2.01,.045]}/>
        <meshBasicMaterial map={shared.glass} transparent depthWrite={false} side={DoubleSide}/>
      </mesh>
    </group>
  </group>
}
class Guard extends Component<{children:ReactNode;fallback:ReactNode}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}
function RepoTopics({topics,en}:{topics:string[];en:boolean}){
  const [expanded,expand]=useState(false);
  const shown=topics.length>6&&!expanded?topics.slice(0,4):topics;
  return <div className="repo-topics" role="group" aria-label={en?"GitHub topics":"Temas de GitHub"}>
    {shown.map(topic=><a href={"https://github.com/topics/"+topic} key={topic} target="_blank" rel="noopener">{topic}</a>)}
    {topics.length>6&&<button aria-expanded={expanded} onClick={()=>expand(!expanded)}>
      {expanded?(en?"Show less":"Ver menos"):`+${topics.length-4} ${en?"more":"más"}`}
    </button>}
  </div>
}

export default function Collection({lang,children}:{lang:"es"|"en";children:ReactNode}){
  const active=useSectionActive();
  const en=lang==="en",reduced=!!useReducedMotion() || !active;
  const [mode,setMode]=useState<Layout>("Wave");
  const [target,set]=useState(total-1);
  const [open,setOpen]=useState<number|null>(null);
  const selected=mod(Math.round(target));
  const p=PROJECTS[selected],info=catalog[selected];
  const drag=useRef<{x:number;y:number;vertical:boolean;start:number;id:number}|null>(null);
  const moved=useRef(false),stage=useRef<HTMLDivElement>(null);
  function advance(step:number){setOpen(null);set(n=>Math.round(n)+step)}
  function toggle(i:number){
    if(open!==null){setOpen(null);return}
    set(n=>n+mod(i-n+4.5)-4.5);setOpen(i);
  }
  useEffect(()=>{
    const el=stage.current;
    if(!el)return;
    let timeout:number;
    function wheel(e:WheelEvent){
      if(e.ctrlKey||open!==null)return;
      e.preventDefault();
      const change=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      set(n=>n+change*(e.deltaMode===1?16:1)/100);
      clearTimeout(timeout);timeout=window.setTimeout(()=>set(Math.round),135);
    }
    el.addEventListener("wheel",wheel,{passive:false});
    return ()=>{clearTimeout(timeout);el.removeEventListener("wheel",wheel)}
  },[open]);
  const projectLink=useRef<HTMLAnchorElement>(null);
  const repo=p.repo||(p.name==="hyperion"?"https://github.com/0vas/hyperion":p.url);
  const slug=repo.replace("https://github.com/","");
  const meta=repositories[slug as keyof typeof repositories];
  const site=p.name==="slAIdes"?"https://slaides.0vas.com":!en&&p.visual==="platform"?"https://platformengineering.pe/":p.url;
  return <Guard fallback={children}>
    <div className="cd-room" onKeyDown={e=>{
      if(e.key==="Escape")setOpen(null);
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();advance(e.key==="ArrowRight"?1:-1)}
    }}>
      <div className="cd-view" data-open={open!==null} ref={stage} role="region" tabIndex={0} aria-label={en?"CD collection":"Colección de CD"}
        onPointerDownCapture={e=>{
          if(!e.isPrimary||e.button!==0)return;
          moved.current=false;
          drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,vertical:mode==="Wave"&&e.currentTarget.clientWidth<e.currentTarget.clientHeight*.76,start:target};
        }}
        onPointerMoveCapture={e=>{
          const a=drag.current;
          if(!a||a.id!==e.pointerId||!e.buttons)return;
          if(open!==null){
            if(Math.hypot(a.x-e.clientX,a.y-e.clientY)>5)moved.current=true;
            return;
          }
          const dx=a.vertical&&Math.abs(a.y-e.clientY)>Math.abs(a.x-e.clientX)?a.y-e.clientY:a.x-e.clientX;
          if(Math.abs(dx)>5){moved.current=true;(e.target as HTMLElement).setPointerCapture(e.pointerId)}
          if(moved.current)set(a.start+dx/145);
        }}
        onLostPointerCapture={()=>{drag.current=null;set(Math.round)}}
        onPointerUpCapture={()=>{drag.current=null;set(Math.round)}}
        onPointerCancel={()=>{drag.current=null;set(Math.round)}}
        >
        <Canvas frameloop="demand" onPointerMissed={()=>{if(!moved.current)setOpen(null)}} camera={{position:[0,0,8],fov:35}} gl={{antialias:true,alpha:true}} dpr={[1,1.35]}>
          <Cases {...{mode,open,target,reduced}} pick={i=>{if(!moved.current)toggle(i)}}
            visit={()=>{if(!moved.current)projectLink.current?.click()}}/>
        </Canvas>
      </div>
      <div className="cd-bar">
        <div className="cd-modes flex items-center">{layouts.map(l=>
          <button key={l} aria-pressed={mode===l} onClick={()=>{setOpen(null);setMode(l)}}>
            {l===mode&&<motion.span layoutId="mode" transition={reduced?{duration:0}:{type:"spring",stiffness:350,damping:32}}/>}
            <b>{l}</b>
          </button>)}</div>
      </div>
      <div className="cd-caption">
        <div className="cd-title">
          <span className="cd-count"><b>{String(selected+1).padStart(2,"0")}</b> / {String(total).padStart(2,"0")}</span>
          <button aria-label={en?"Previous":"Anterior"} onClick={()=>advance(-1)}><ChevronLeft size={21}/></button>
          <motion.h2 key={p.id} aria-live="polite" initial={reduced?false:{opacity:.35,y:6}} animate={{opacity:1,y:0}}>{names[selected]}</motion.h2>
          <button aria-label={en?"Next":"Siguiente"} onClick={()=>advance(1)}><ChevronRight size={21}/></button>
        </div>
        <p className="cd-description">{info[lang]}</p>
        {open!==null&&<p className="cd-credits">{[info.kind[en?1:0],meta?.year,meta?.language,meta?.license].filter(Boolean).join("  ·  ")}</p>}
        {open!==null&&<div className="cd-details" key={slug}>
          <a href={repo} target="_blank" rel="noopener"><Github size={15}/>{slug}<ArrowUpRight size={14}/></a>
          <div>{p.tech.map(technologyLabel).join("  ·  ")}</div>
          {!!meta?.topics.length&&<RepoTopics topics={meta.topics} en={en}/>}
        </div>}
        <div className="cd-links">
          {site!==repo&&<a ref={projectLink} target="_blank" rel="noopener" href={site}>{en?"Visit project":"Ver proyecto"}<ArrowUpRight size={16}/></a>}
          <a ref={site===repo?projectLink:undefined} target="_blank" rel="noopener" href={repo}><Github size={16}/>GitHub</a>
          <button onClick={()=>toggle(selected)}>{open===null?<Disc3 size={17}/>:<X size={17}/>}{open===null?(en?"Open CD":"Abrir CD"):(en?"Close":"Cerrar")}</button>
        </div>
      </div>
    </div>
  </Guard>
}
