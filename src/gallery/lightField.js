// Sample the closed surface by longitude and height, then unfold it into the ribbon.
const vertex = `#version 300 es
precision highp float;
uniform float time, morph, seal, scale, halo, drift;
out vec3 tint;
out float power;
float hash(float x){return fract(sin(x*17.381)*43758.5453);}
mat2 turn(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
void main(){
 float id=float(gl_VertexID);
 float a=fract(id*.61803398875);
 float b=hash(id+7.);
 float u=a*6.2831853, v=b*6.2831853;
 float jitter=hash(id+29.)-.5;
 // Pinch the middle and counter-rotate the poles of a flattened shell.
 float h=2.*b-1.;
 float pulse=.5+.5*cos(time*2.82+.45);
 float waist=h+.18*sin(time*1.9);
 float profile=sqrt(max(0.,1.-h*h));
 float radius=profile*(.57-.41*pulse*exp(-6.*waist*waist)+.075*sin(4.*h+time*2.3));
 float twist=2.1*sin(time*1.74)+.52;
 vec3 p=vec3(.84*h,cos(u)*radius,sin(u)*radius*.62);
 p.yz=turn(twist*p.x+time*1.52)*p.yz;
 p.y+=.16*sin(4.8*h+time*2.12);
 p.z+=.12*cos(4.*h-time*2.);
 p.xz=turn(.44*sin(time*2.07))*p.xz;
 p.xy=turn(1.57+.52*sin(time*1.54)+morph*1.7)*p.xy;
 p.xy*=.96+.09*p.z;
 p.x*=.5814;
 p.xy+=jitter*.009;
 float x=2.*a-1.;
 float phase=time-4.75;
 float wave=.29+.26*sin(x*3.9+phase*.75)+.13*cos(x*6.-phase*.48);
 float y=wave+(.18+.12*sin(4.*x+phase))*cos(v+.65*x)+jitter*.03;
 vec2 ribbon=vec2(x,y+drift*.06);
 float unfold=smoothstep(0.,1.,morph+.15*sin(u*2.)*sin(morph*3.14159));
 vec2 pos=mix(p.xy,ribbon,unfold);
 if(mod(id,6.)<1.){
   vec2 r=vec2(cos(u),sin(u));
   vec2 edge=r/max(abs(r.x),abs(r.y));
   vec2 corner=clamp(edge,vec2(-.93,-.88),vec2(.93,.88));
   edge=corner+normalize((edge-corner)*vec2(1.,.58))*vec2(.069,.119);
   float trace=smoothstep(.18*abs(r.x),1.,seal);
   pos=mix(pos,edge,trace);
   // A pair of fine expanding rings follows the two early pulses.
   float cycle=fract((time+.12)/2.13);
   float echo=smoothstep(0.,.24,cycle)*(1.-smoothstep(.68,1.,cycle))*(1.-smoothstep(3.3,4.,time));
   if(mod(id,18.)<1.)pos=mix(pos,r*vec2(.58,1.)*(.53+.46*cycle+jitter*.014),echo);
 }
 float white=pow(.5+.5*sin(3.*u+time+v*.4),4.);
 float blue=.5+.5*cos(u*2.+v*.65-time*.78);
 tint=mix(vec3(.012,.82,.63),vec3(.09,.41,.94),blue*.76);
 tint=mix(tint,vec3(.9,.98,1.),white*.74);
 power=(.38+.62*hash(id+4.))*(.67+.33*cos(v*2.+u));
 float shine=pow(.5+.5*sin(v+u*1.5-time*.68),6.);
 tint=mix(tint,vec3(.76,.66,1.),shine*.47);
 power*=mix(1.05,.84,morph)*(.92+.48*shine);

 // Grazing light along the turning silhouette, with a narrow violet reflection.
 float rim=pow(abs(cos(u-atan(.62*sin(twist*.84*h+time*1.52),cos(twist*.84*h+time*1.52)))),5.);
 float glint=pow(.5+.5*cos(u+3.*h-time*2.5),8.);
 vec3 shell=mix(vec3(.018,.59,.54),vec3(.22,1.,.91),rim);
 shell=mix(shell,vec3(.78,.56,1.),glint*.83);
 shell=mix(shell,vec3(.86,1.,1.),pow(rim,3.)*.78);
 tint=mix(shell,tint,morph);
 power*=mix((.34+rim*1.22+glint*.55)*(.93+p.z),1.,morph);
 gl_Position=vec4(pos,0.,1.);
 gl_PointSize=scale*mix(1.15+hash(id+3.)*1.4,18.,halo);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 tint;
in float power;
uniform float halo, morph, scale;
out vec4 color;
void main(){
 vec2 q=gl_PointCoord-.5;
 float falloff=max(0.,1.-4.*dot(q,q));
 float density=mix(.89*falloff,.042*falloff*falloff,halo)*power;
 vec2 pixel=fract(gl_FragCoord.xy/max(3.,4.6*scale))-.5;
 float dots=1.-smoothstep(.23,.52,length(pixel));
 density*=mix(.39+1.08*dots,1.,max(morph,halo));
 color=vec4(tint*density,density);
}`;

export function lightField(canvas){
 const gl=canvas.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null}
 gl.useProgram(program);
 gl.enable(gl.BLEND);
 gl.blendFunc(gl.ONE,gl.ONE);
 const uniforms=Object.fromEntries(["time","morph","seal","scale","halo","drift"].map(k=>[k,gl.getUniformLocation(program,k)]));
 const resize=()=>{
   const width=Math.max(360,Math.min(1200,Math.round(canvas.clientWidth*devicePixelRatio)));
   canvas.width=width;canvas.height=Math.round(width/1.72);
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.uniform1f(uniforms.scale,width/900);
 };
 resize();
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 return {
   draw(time,morph,seal,drift){

     gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform1f(uniforms.time,time);gl.uniform1f(uniforms.morph,morph);
     gl.uniform1f(uniforms.seal,seal);gl.uniform1f(uniforms.drift,drift);
     gl.uniform1f(uniforms.halo,1);gl.drawArrays(gl.POINTS,0,canvas.width<800?12500:25000);
     gl.uniform1f(uniforms.halo,0);gl.drawArrays(gl.POINTS,0,canvas.width<800?38000:64000);
   },
   dispose(){observer.disconnect();gl.deleteProgram(program)}
 };
}
