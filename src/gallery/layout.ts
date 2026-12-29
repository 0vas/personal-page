export const layouts=["Wave","Shelf","Arc"] as const;
export type Layout=typeof layouts[number];
export function pose(mode:Layout,d:number){
  const focus=Math.exp(-d*d*3);
  switch(mode){
    case "Wave":{

      return [d*2.07,Math.sin(d*1.2)*.78,.95*focus-.13*Math.abs(d),-.25+.16*focus,-.46+.35*focus,.12*Math.cos(d)*(1-focus),.84+.32*focus];
    }
    case "Shelf":return [d*.52+1.17*Math.tanh(3*d),0,.65*focus-Math.abs(d)*.16,0,(1.47-d*.055)*(1-focus),0,.96+.16*focus];
    case "Arc":return [d*2.36,0,.7*focus-.36*d*d,-.07,-Math.max(-1,Math.min(1,d*.37)),0,.92+.22*focus];
  }
}
// Fixed substeps preserve velocity if a target changes halfway through a spring.
export function spring(x:number,v:number,end:number,dt:number){
  while(dt>0){
    const h=Math.min(dt,1/120);
    v+=((end-x)*170-23*v)*h;
    x+=v*h;dt-=h;
  }
  return Math.abs(end-x)+Math.abs(v)<.0001?[end,0]:[x,v];
}

// Express the carousel in fractions of the visible camera plane at each depth.
// Cases recede towards the edge before wrapping to the other side.
export function frameCase(z:number[],d:number,mode:Layout,width:number,height:number,tall:boolean){
  const vertical=tall&&mode==="Wave";
  const span=vertical?height:width;
  const depth=1-z[2]/8;
  const distance=Math.abs(d);
  const fit=Math.min(height/4.55,width/(tall?3.35:5.85));
  const sign=Math.sign(d);
  if(mode==="Shelf"){
    const pos=.18*Math.tanh(3*d)+.058*d;
    z[0]=span*depth*pos;
    // Aim each spine toward the camera, including the two outermost cases.
    z[4]=(Math.PI/2-Math.atan2(z[0],8-z[2]))*(1-Math.exp(-d*d*4));
    z[6]*=Math.min(fit,width/6.2)*Math.min(1,(4.5-distance)*2);
    return;
  }
  const t=Math.min(1,distance/3);
  const pos=.46*Math.sin(t*1.4)*sign;
  const taper=1-Math.pow(t,3);
  z[6]=Math.min(fit*z[6]*taper,span*depth*(.48-Math.abs(pos))/1.41);
  z[0]=vertical?z[0]*fit*taper:pos*span*depth;
  z[1]=vertical?-pos*span*depth:z[1]*fit*taper;
  if(mode==="Arc")z[1]=fit*(.4-1.35*t*t*2);
}
