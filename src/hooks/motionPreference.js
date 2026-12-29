import {useSyncExternalStore} from "react";

const media=window.matchMedia("(prefers-reduced-motion: reduce)");
const key="ovas-reduced-motion";
const listeners=new Set();
let override=null;
function read(){
  try {return localStorage.getItem(key)} catch {return override}
}
export function prefersReduced(){
  const value=read();
  return value===null?media.matches:value==="true";
}
function update(){
  document.documentElement.dataset.reduced=String(prefersReduced());
  listeners.forEach(fn=>fn());
}
function subscribe(fn){
  listeners.add(fn);
  return ()=>listeners.delete(fn);
}
export function toggleMotion(){
  const next=!prefersReduced();
  override=next===media.matches?null:String(next);
  try {
    if(override===null)localStorage.removeItem(key);
    else localStorage.setItem(key,override);
  } catch {}
  update();
}
export function useReducedMotion(){
  return useSyncExternalStore(subscribe,prefersReduced);
}
media.addEventListener("change",update);
window.addEventListener("storage",e=>{if(e.key===key)update()});
update();
