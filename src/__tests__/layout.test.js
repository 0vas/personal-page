import {expect,it} from "vitest";
import {layouts,pose,spring,frameCase} from "../gallery/layout";
it("places every case differently across each layout",()=>{
  for(const layout of layouts)expect(new Set(Array.from({length:9},(_,i)=>pose(layout,i-4).join())).size).toBe(9);
});
it("settles after an interrupted spring",()=>{
  let [x,v]=spring(0,0,2,.12);
  expect(x).toBeGreaterThan(0);
  for(let i=0;i<120;i++)[x,v]=spring(x,v,-1,1/60);
  expect(x).toBe(-1);
});
it("brings the selected cover forward and enlarges it in every arrangement",()=>{
  for(const mode of layouts)for(const d of [-1,1]){
    expect(pose(mode,0)[2]).toBeGreaterThan(pose(mode,d)[2]);
    expect(pose(mode,0)[6]).toBeGreaterThan(pose(mode,d)[6]);
  }
});

it("offers only Wave, Shelf and Arc",()=>expect(layouts).toEqual(["Wave","Shelf","Arc"]));


it("fits closed cases inside the camera before they wrap",()=>{
 for(const aspect of [.34,.45,.7,.76,1,1.48,1.9,2.3]){
  const height=16*Math.tan(35*Math.PI/360),width=height*aspect;
  for(const mode of layouts)for(let step=-90;step<=90;step++){
   const d=step/20,z=pose(mode,d);
   if(aspect<.76&&mode==="Wave"){
    z[0]=Math.sin(d*1.2)*.37;
    z[1]=-d*1.96;
    z[3]=-.18*(1-Math.exp(-d*d*3));
    z[4]=-.24*(1-Math.exp(-d*d*3));
   }
   frameCase(z,d,mode,width,height,aspect<.76);
   const [x,y,depth,rx,ry,rz,s]=z;
   for(const a of [-1.13,1.13])for(const b of [-1.01,1.01])for(const c of [-.12,.13]){
    const u=a*Math.cos(rz)-b*Math.sin(rz),v=a*Math.sin(rz)+b*Math.cos(rz);
    const w=c*Math.cos(ry)-u*Math.sin(ry);
    const plane=1-(depth+s*(v*Math.sin(rx)+w*Math.cos(rx)))/8;
    const px=Math.abs(x+s*(u*Math.cos(ry)+c*Math.sin(ry)))/(width*plane);
    const py=Math.abs(y+s*(v*Math.cos(rx)-w*Math.sin(rx)))/(height*plane);
    if(Math.max(px,py)>.5)throw Error([mode,aspect,d,px,py].join(" "));
   }
  }
 }
});
