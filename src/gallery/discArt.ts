// Source marks from the respective project repositories. Never recolor the artwork.
const marks:Record<number,string>={
  5:"/assets/discs/slaides.svg",6:"/assets/discs/hyperion.png",
  7:"/assets/orgs/platformengineering.png",8:"/assets/shadowclick.svg"
};
const colors=["#ffa945","#85d8ff","#ff653e","#d9f872","#91e2ff","#ff639c","#ffbb43","#44eec1","#b78aff"];
const motifs=[
  "M-72-72h59v59h-59z M13-72h59v59H13z M-72 13h59v59h-59z M43 8v69 M9 42h68",
  "M0-44Q-35-72-83-58V53Q-35 40 0 66Q35 40 83 53V-58Q35-72 0-44V66 M-56-9H56 M29-34 56-9 29 17",
  "M-90 28H90 M-58 65V-60 M58 65V-60 M-90 18Q-68 0-58-60Q0 68 58-60Q68 0 90 18 M0 6V28",
  "M-80-55H-55Q-25-55-25-21Q-25 0 0 0H83 M-80 55H-55Q-25 55-25 21Q-25 0 0 0 M49-34 83 0 49 34",
  "M-77-8A78 78 0 0 1 56-51L75-29 M75-72V-29H30 M77 8A78 78 0 0 1-56 51L-75 29 M-75 72V29H-30"
];
type Paint=CanvasRenderingContext2D;
export function printDisc(c:Paint,i:number,name:string,update:()=>void){
 const tint=colors[i],accent=i===7?"#ac83ff":tint;
 const ring=(r:number,color:string,width=1)=>{
   c.beginPath();c.arc(384,384,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
 };
 const foil=c.createConicGradient(-1.25,384,384);
 const stops=["#849bb1","#e8fdff","#81e6eb","#a983fa","#ffcae4","#ffe6a4","#fbffff","#8799b7","#454b72","#98b0be","#fff","#a0ffed","#70c1ff","#9883e9","#f2c5ec","#fdfdfd","#69798e","#849bb1"];
 stops.forEach((s,j)=>foil.addColorStop(j/(stops.length-1),s));
 c.fillStyle=foil;c.fillRect(0,0,768,768);
 c.fillStyle="#05143144";c.fillRect(0,0,768,768);
 for(let r=310;r<382;r+=3)ring(r,"#062a4a45");
 ring(381,"#fff",4);ring(371,"#22294899",2);ring(317,"#ffffffda",3);
 c.save();c.translate(384,384);
 for(let k=0;k<120;k++){
   c.fillStyle=k%5?"#08152880":"#06192dcb";
   c.fillRect(-1,-369,k%5?1.4:3,k%5?6:13);c.rotate(Math.PI/60);
 }
 c.restore();
 c.save();c.beginPath();c.arc(384,384,311,0,2*Math.PI);c.clip();
 const base=c.createRadialGradient(384,198,40,384,320,367);
 base.addColorStop(0,accent+"80");base.addColorStop(.6,"#071125");base.addColorStop(1,"#03081a");
 c.fillStyle="#091123";c.fillRect(0,0,768,768);
 c.fillStyle=base;c.fillRect(0,0,768,768);
 // Fine engraved tracks behind the mark: solar rays, contours and signal waves.
 c.save();c.translate(384,384);
 c.lineWidth=1.7;
 for(let j=0;j<62;j++){
   c.strokeStyle=j%5?accent+"46":tint+"97";
   c.beginPath();
   if(i===6){
     c.rotate(Math.PI/31);c.moveTo(0,-118);c.lineTo(0,-310);
   }else if(i===7||i===0){
     c.translate(0,j===0?-370:10);
     c.moveTo(-330,0);c.lineTo(0,163);c.lineTo(330,0);
   }else{
     const y=j*9-298;
     c.moveTo(-320,y);c.bezierCurveTo(-145,y+160*Math.sin(j*.05+i),105,y-206,320,y+55);
   }
   c.stroke();
 }
 c.restore();
 const shade=c.createLinearGradient(0,310,0,694);
 shade.addColorStop(0,"#020b1900");shade.addColorStop(.5,"#050c21f7");shade.addColorStop(1,"#080d22");
 c.fillStyle=shade;c.fillRect(0,310,768,400);
 ring(308,accent,6);ring(298,"#ffffff77");ring(276,tint+"55",2);
 c.textAlign="center";
 c.font='bold 56px "Space Grotesk",Arial,sans-serif';
 c.fillStyle="#f5fcff";
 if(i===7){
   c.font='bold 41px "Space Grotesk",Arial,sans-serif';
   c.fillText("Platform Engineering",384,541,414);c.fillText("Perú",384,587);
 }else c.fillText(name,384,559,407);
 c.font="bold 20px monospace";c.fillStyle=tint;
 c.fillText("0 V A S   /   0"+(i+1),384,618);
 // Hub and the two registration bands.
 ring(99,tint,3);ring(83,"#020819",27);ring(80,"#65738c",18);
 c.strokeStyle=foil;c.lineWidth=12;c.beginPath();c.arc(384,384,82,0,2*Math.PI);c.stroke();
 c.save();c.translate(384,384);
 for(let j=0;j<36;j++){
   c.fillStyle="#0f182bbf";c.fillRect(-1,-90,2,6);c.rotate(Math.PI/18);
 }
 c.restore();
 ring(64,"#d9fcff",3);ring(59,"#06101e",7);
 c.restore();
 const mark=marks[i];
 if(!mark){
   c.save();c.translate(384,191);c.lineWidth=13;c.strokeStyle=tint;c.lineJoin="round";c.lineCap="round";
   c.stroke(new Path2D(motifs[i]));c.restore();
   return;
 }
 const logo=new Image();
 logo.onload=()=>{
   const size=i===7?222:163;
   c.save();c.shadowColor="#010721cd";c.shadowBlur=16;
   c.drawImage(logo,384-size/2,188-size/2,size,size);
   c.restore();update();
 };
 logo.src=mark;
}
