import {useReducedMotion} from "../hooks/motionPreference";
import {useEffect,useState,useRef} from "react";
import {createPortal} from "react-dom";
import {motion,useMotionValue,useSpring,useTransform,AnimatePresence} from "motion/react";
import {Check,ChevronDown,UserRound,BriefcaseBusiness,UsersRound,MicVocal,Disc3,GraduationCap,Award,Send} from "lucide-react";

const icons=[UserRound,BriefcaseBusiness,UsersRound,MicVocal,Disc3,GraduationCap,Award,Send];
export function DockItem({index,active,label}:{index:number;active:boolean;label:string}){
 const Glyph=icons[index],reduce=useReducedMotion();
 return <>
   {active&&<motion.span className="dock-cursor" layoutId={reduce?undefined:"navigation"} transition={{type:"spring",stiffness:420,damping:34}}/>}
   <Glyph size={17} strokeWidth={1.8}/><span className="dock-text">{label}</span>
 </>;
}
const accents=[
 ["Aurora Veil","#36d9c6","#0d7f7b","#cdfff3"],
 ["Ember Mist","#ffad83","#a34020","#ffd8a9"],
 ["Obsidian Omen","#c6d5df","#354659","#171c27"],
 ["Tidecaller","#77c0ff","#1464a2","#edfaff"],
 ["Verdant Sigil","#69e6a7","#137444","#b2ffbd"]
];
function saved(){
 try{return accents.findIndex(a=>a[0]===localStorage.getItem("ovas-accent"))}catch{return -1}
}
export function useAccent(theme:string){
 const [accent,change]=useState(()=>Math.max(0,saved()));
 useEffect(()=>{
   const root=document.documentElement;
   root.style.setProperty("--accent",accents[accent][theme==="dark"?1:2]);
   try{localStorage.setItem("ovas-accent",accents[accent][0])}catch{}
 },[theme,accent]);
 return {accent,change};
}
let sound:AudioContext|undefined;
function tick(){
 try{
   sound??=new AudioContext();
   const osc=sound.createOscillator(),gain=sound.createGain(),now=sound.currentTime;
   osc.type="triangle";osc.frequency.setValueAtTime(1280,now);osc.frequency.exponentialRampToValueAtTime(265,now+.036);
   gain.gain.setValueAtTime(.049,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.048);
   osc.connect(gain).connect(sound.destination);osc.start();osc.stop(now+.05);
 }catch{}
}
export function ThemeSwitch({dark,toggle,label}:{dark:boolean;toggle:()=>void;label:string}){
 const reduced=useReducedMotion(),dest=useMotionValue(dark?0:1);
 const progress=useSpring(dest,{stiffness:355,damping:19,mass:.84});
 useEffect(()=>{const x=dark?0:1;dest.set(x);if(reduced)progress.jump(x)},[dark,reduced,dest,progress]);
 const x=useTransform(progress,v=>v*30),rotate=useTransform(progress,v=>v*130);
 const rays=useTransform(progress,[.42,.76],[0,1]),stars=useTransform(progress,[.16,.53],[1,0]);
 const cut=useTransform(progress,[0,1],[15,30]);
 return <button className="theme-knob" role="switch" aria-checked={dark} aria-label={label} title={label} onClick={()=>{tick();toggle()}}>
   <motion.span style={{x}}>
     <motion.svg width="22" height="22" style={{rotate}} viewBox="0 0 24 24" fill="currentColor">
       <defs><mask id="moon-cut"><rect width="24" height="24" fill="white"/><motion.circle cx={cut} cy="9" r="6.3" fill="black"/></mask></defs>
       <circle cx="12" cy="12" r="6.6" mask="url(#moon-cut)"/>
       <motion.g style={{opacity:rays}}>{Array.from({length:8},(_,i)=><path key={i} transform={"rotate("+i*45+" 12 12)"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="M12 1v2"/>)}</motion.g>
       <motion.path style={{opacity:stars}} d="M17 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM20 10l.7 1.5 1.6.6-1.6.6L20 14l-.6-1.3-1.5-.6 1.5-.6Z"/>
     </motion.svg>
   </motion.span>
 </button>
}
function spray(el:HTMLButtonElement,canvas:HTMLCanvasElement,palette:string[]){
 const box=el.getBoundingClientRect(),ctx=canvas.getContext("2d")!;
 const dpr=Math.min(2,devicePixelRatio);
 canvas.width=520*dpr;canvas.height=400*dpr;
 canvas.style.left=box.left+box.width/2-260+"px";canvas.style.top=box.top+box.height/2-200+"px";
 ctx.scale(dpr,dpr);
 const particles=Array.from({length:720},(_,i)=>({
   x:(Math.random()-.5)*box.width,y:(Math.random()-.5)*box.height,
   vx:(Math.random()-.5)*225,vy:Math.random()*159,phase:Math.random()*6.28,
   color:palette[1+i%3],r:.6+Math.random()*1.7
 }));
 const anim=el.animate([{opacity:1},{opacity:.1,offset:.16},{opacity:.12,offset:.55},{opacity:1}],{duration:1400});
 let frame=0;
 const start=performance.now();
 function paint(now:number){
   const t=Math.max(0,(now-start)/1400);
   ctx.clearRect(0,0,520,400);
   if(t>=1)return;
   const u=Math.sin(Math.PI*t);
   ctx.globalAlpha=Math.min(.9,u*2.3);
   particles.forEach(({x,y,vx,vy,phase,color,r},i)=>{
     // Curl of a layered stream function, evaluated along the fan trajectory.
     const a=(x+vx*u)*.026+t*5,b=(y+vy*u)*.026-t*3;
     const flowX=Math.sin(a)*Math.cos(b)+.42*Math.cos(2*b+phase);
     const flowY=-Math.cos(a)*Math.sin(b)+.42*Math.sin(2*a-phase);
     const px=260+x+u*(vx+flowX*34);
     const py=200+y+u*(vy-105+flowY*32+90*(t-.45));
     ctx.fillStyle=color;
     if(i%3)ctx.fillRect(px,py,r,r);
     else{ctx.beginPath();ctx.arc(px,py,r*.55,0,Math.PI*2);ctx.fill()}
   });
   frame=requestAnimationFrame(paint);
 }
 frame=requestAnimationFrame(paint);
 return ()=>{cancelAnimationFrame(frame);anim.cancel();ctx.clearRect(0,0,520,400)};
}
export function AccentMenu({accent,change,lang}:{accent:number;change:(n:number)=>void;lang:string}){
 const [open,set]=useState(false),reduce=useReducedMotion();
 const trigger=useRef<HTMLButtonElement>(null!),canvas=useRef<HTMLCanvasElement>(null!),stop=useRef<()=>void>();
 useEffect(()=>()=>stop.current?.(),[reduce]);
 return <div className="accent-menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))set(false)}}
   onKeyDown={e=>{if(open&&e.key==="Escape"){e.stopPropagation();set(false);trigger.current.focus()}}}>
   <button className="accent-field" ref={trigger} aria-expanded={open} onClick={()=>set(!open)}>
     <i style={{background:accents[accent][1]}}/>{lang==="es"?"Acento":"Vibe"} · {accents[accent][0]}<ChevronDown size={15}/>
   </button>
   <AnimatePresence>{open&&<motion.div className="accent-list" initial={reduce?false:{opacity:0,y:-5}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduce?0:.14}}>
    {accents.map((a,i)=><button key={a[0]} aria-pressed={i===accent} onClick={()=>{
      trigger.current.focus();set(false);if(i===accent)return;change(i);stop.current?.();
      if(!reduce)stop.current=spray(trigger.current,canvas.current,a);
    }}><i style={{background:a[1]}}/>{a[0]}{i===accent&&<Check size={15}/>}</button>)}
   </motion.div>}</AnimatePresence>
   {createPortal(<canvas className="burst" ref={canvas} aria-hidden/>,document.body)}
 </div>
}
