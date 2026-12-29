// A transparent second pass keeps the label intact. The highlights move in
// screen space while the fine radial tracks turn with the disc.
export const foilVertex=`
varying vec2 surface;
void main(){
  surface=uv*2.-1.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const foilFragment=`
varying vec2 surface;
uniform vec2 light;
uniform float rotation;
void main(){
  float cs=cos(rotation),sn=sin(rotation);
  vec2 p=mat2(cs,sn,-sn,cs)*surface;
  float r=length(p);
  float a=atan(p.y,p.x)+light.x*.62-light.y*.35+.42+.32*sin(rotation*4.);
  float ray=pow(abs(cos(a)),16.);
  float edge=smoothstep(.79,.82,r);
  float shine=1.-smoothstep(.0,.52,abs(dot(p,vec2(.84,.54))-light.x*.65-light.y*.35));
  vec3 prism=.56+.44*cos(vec3(0.,2.09,4.18)+r*16.+sin(a*2.)*4.+light.x*3.);
  float groove=.8+.2*sin(r*370.);
  float amount=mix(.13*shine+.07*ray,groove*(.06+.42*ray+.21*shine),edge);
  gl_FragColor=vec4(mix(prism,vec3(1.),.26*shine),amount);
}`;
