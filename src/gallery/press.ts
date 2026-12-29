import {printDisc} from "./discArt";
import { CanvasTexture, SRGBColorSpace } from "three";

import {catalog} from "./catalog";
export const names=catalog.map(entry=>entry.name);
const inks=["#fab848","#68c8ff","#fe5b38","#d1e26b","#abdbee","#fd5e94","#23fce5","#b084ff","#9765ff"];
const atlas = new Image();
atlas.src="/assets/web/project-art.webp";
// Compose the lettering directly on the printed face, so it follows the hinge.
function letterCover(c:CanvasRenderingContext2D,i:number,name:string){
  const bottom=[0,2,4,6,7].includes(i);
  const centered=[6,8].includes(i);
  const serif=[1,4,7].includes(i);
  const size=[64,62,59,63,71,79,59,48,60][i];
  const lines=i===7?["Platform","Engineering Perú"]:name.split(" ");
  c.save();
  const fade=c.createLinearGradient(0,bottom?416:0,0,bottom?216:190);
  fade.addColorStop(0,i===3?"#ffdd80ef":"#030921ef");
  fade.addColorStop(1,i===3?"#ffdd8000":"#03092100");
  c.fillStyle=fade;c.fillRect(0,0,416,416);
  c.textAlign=centered?"center":"left";
  c.font=(i===4?"italic ":"")+"700 "+size+"px "+(serif?"Georgia,serif":'"Space Grotesk",Arial,sans-serif');
  c.letterSpacing=i===6?"5px":"-2px";
  c.fillStyle=i===3?"#101e37":i===8?"#f7eaff":i===6?"#bcffff":"#fff5da";
  c.shadowColor=i===3?"transparent":"#020721";c.shadowBlur=9;
  lines.forEach((line,j)=>{
    const y=bottom?382-(lines.length-j-1)*size*.93:19+size*.88+j*size*.92;
    c.fillText(i===6?line.toUpperCase():line,centered?208:25,y,366);
  });
  c.restore();
}

export function press(i:number,part:"cover"|"disc"|"tray"|"glass"|"spine",refresh?:()=>void){
  const canvas=document.createElement("canvas");
  canvas.width=part==="spine"?64:part==="cover"?416:768;
  canvas.height=part==="cover"?416:768;
  const c=canvas.getContext("2d")!;
  // Keep covers at native resolution. Only the internal stock needs downsampling.
  if(part!=="cover" && part!=="spine" && window.innerWidth<=760){
    canvas.width=canvas.height=512;
    c.scale(2/3,2/3);
  }
  const ink=inks[i],name=names[i],n=("0"+(i+1)).slice(-2);
  const paint=(colors:string[])=>{
    const grad=c.createLinearGradient(0,0,768,680);
    colors.forEach((v,j)=>grad.addColorStop(j/(colors.length-1),v));
    c.fillStyle=grad;c.fillRect(0,0,768,768);
  };
  const ring=(r:number,color:string,w:number)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(384,384,r,0,Math.PI*2);c.stroke();
  };
  if(part==="tray"){
    paint(["#454649","#17171b","#303137","#101116"]);
    for(const x of [84,684])for(const y of [78,690]){
      c.beginPath();c.arc(x,y,51,0,Math.PI*2);c.strokeStyle="#ffffff48";c.lineWidth=3;c.stroke();
    }
    c.fillStyle="#101014";c.beginPath();c.arc(384,384,364,0,Math.PI*2);c.fill();
    ring(365,"#aaaab9",2);ring(356,"#050506",9);ring(70,"#303035",42);
    ring(58,"#81818a",3);
    c.fillStyle="#515157";c.fillRect(0,0,20,768);
    for(let j=0;j<768;j+=4)c.fillRect(20,j,10,1);
  }else if(part==="glass"){
    paint(["#ffffff55","#ffffff04","#ffffff05","#ffffff29","#ffffff06","#ffffff03","#ffffff1c"]);
    for(let j=1;j<16;j+=3){
      c.lineWidth=j===1?4:1.5;c.strokeStyle=j%2?"#ffffff94":"#1d242988";
      c.strokeRect(j,j,768-2*j,768-2*j);
    }
    for(const x of [14,740])for(const y of [80,620]){
      c.fillStyle="#ffffff48";c.fillRect(x,y,14,76);c.strokeRect(x,y,14,76);
    }
    c.fillStyle="#ffffff28";c.fillRect(0,0,768,12);
  }else if(part==="spine"){
    c.fillStyle="#25242b";c.fillRect(0,0,64,768);c.fillStyle=ink;c.fillRect(0,0,64,90);
    c.translate(32,110);c.rotate(Math.PI/2);c.fillStyle="white";c.font="bold 31px Arial";c.fillText(name.toUpperCase(),0,11,450);
    c.font="24px monospace";c.fillText("0VAS / "+n,490,9);
  }else if(part==="cover"){
    paint(["#07192c",ink]);
  }else{
    printDisc(c,i,name,()=>{texture.needsUpdate=true;refresh?.()});
  }
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;
  if(part==="cover"){
    const print=()=>{
      const w=atlas.naturalWidth/3,h=atlas.naturalHeight/3;
      c.drawImage(atlas,i%3*w+3,Math.floor(i/3)*h+3,w-6,h-6,0,0,416,416);
      letterCover(c,i,name);
      texture.needsUpdate=true;refresh?.();
    };
    if(atlas.naturalWidth)print();
    else atlas.addEventListener("load",print,{once:true});
  }
  return texture;
}
