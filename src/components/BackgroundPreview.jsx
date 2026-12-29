import {memo} from "react";
import {backgrounds} from "./backgroundMode";
import "../styles/backgrounds.css";

export function BackgroundPicker({mode,change,lang}){
  const es=lang==="es";
  const names=es?["Actual","Tinta","Marea","Archivo"]:["Original","Ink","Tide","Archive"];
  return <nav className="bg-picker" aria-label={es?"Comparar fondos":"Compare backgrounds"}>
    {backgrounds.map((key,i)=><button key={key} aria-pressed={mode===key}
      title={names[i]} aria-label={names[i]} onClick={()=>{
        const url=new URL(window.location.href);
        url.searchParams.set("bg",key);
        history.replaceState(history.state,"",url);
        change(key);
      }}><span>{names[i]}</span><b aria-hidden="true">{["0","A","B","C"][i]}</b></button>)}
  </nav>;
}

// Two families of Bézier curves share one composited motion layer.
export const Tide=memo(function Tide(){
  return <svg className="bg-tide" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
    <defs>
      <linearGradient id="tide-line" x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="currentColor" stopOpacity="0"/>
        <stop offset=".4" stopColor="currentColor" stopOpacity=".25"/>
        <stop offset=".73" stopColor="currentColor"/>
        <stop offset="1" stopColor="currentColor" stopOpacity=".5"/>
      </linearGradient>
    </defs>
    <g stroke="url(#tide-line)" strokeWidth=".9">
      {Array.from({length:42},(_,i)=><path key={i} d={`M-120 ${820+i*3} C430 ${1040-i*12} 510 ${170+i*16} 1040 ${355+i*8} S1370 ${85-i*9} 1640 ${130-i*8}`}/>)}
      {Array.from({length:28},(_,i)=><path key={i} opacity=".64" d={`M120 ${930+i*5} C690 ${1010-i*17} 753 ${530+i*10} 1090 ${708-i*5} S1450 ${435+i*8} 1640 500`}/>)}
    </g>
  </svg>;
});
