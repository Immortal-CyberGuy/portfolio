import * as T from "three";
import { mesh, type Resources } from "./craft";
export function sky(scene: T.Scene, r: Resources, loaded: () => void) {
  const texture = new T.TextureLoader().load("/realm/eclipse.webp", loaded);
  const size = new T.Vector2(),
    offset = new T.Vector2();
  const mat = new T.ShaderMaterial({
    uniforms: {
      sky: { value: texture },
      noiseMap: { value: r.noise },
      t: r.time,
      gate: r.gate,
      size: { value: size },
      offset: { value: offset },
    },
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `uniform sampler2D sky,noiseMap;uniform float t,gate;
 uniform vec2 size,offset;varying vec2 v;
 void main(){
 vec2 xy=(v-.5)*vec2(size.x,1.);
 vec2 pos=(xy-vec2(0.,.14)-offset)/size.y;
 vec2 uv=pos*vec2(.5625,1.)+vec2(.497,.641);
 float d=length(pos);vec2 dir=pos/max(d,.0001);
 float haze=texture2D(noiseMap,pos*1.7+vec2(.02*t,0.)).r;
 float flicker=texture2D(noiseMap,dir*.62+vec2(d*.6,t*.012)).g;
 vec3 c=texture2D(sky,clamp(uv,.001,.999)).rgb;
 float edge=smoothstep(.0,.125,min(uv.x,1.-uv.x))*smoothstep(.0,.11,min(uv.y,1.-uv.y));
 c=mix(vec3(.018,.023,.05),c,edge);
 float arc=exp(-abs(d-.235)*23.);
 c*=.95+arc*(flicker-.42)*.65;
 c+=vec3(.96,.55,.22)*(.035+flicker*.11)*arc;
 c+=vec3(.06,.084,.145)*smoothstep(.33,.85,d)+vec3(.024,.037,.066)*(1.-smoothstep(.05,.26,d));
 float horizontal=exp(-abs(pos.y)*150.)*exp(-abs(abs(pos.x)-.243)*8.);
 c+=vec3(1.,.67,.31)*horizontal*(.1+.36*haze);
 c=mix(c,c.bgr*vec3(.66,.87,1.21),.08);
 c*=1.-.53*smoothstep(.18,.8,length(xy*vec2(.72,1.)));
 vec2 planet=(pos-vec2(.471,.166))/.058;
 float surface=length(planet);
 vec3 N=vec3(planet,sqrt(max(0.,1.-dot(planet,planet))));
 float sun=pow(max(0.,dot(N,normalize(vec3(-.95,-.34,-.48)))),2.);
 vec3 moon=vec3(.026,.034,.052)+vec3(.92,.64,.41)*(.63+.51*texture2D(noiseMap,planet*.43).r)*sun;
 c=mix(c,moon,1.-smoothstep(.98,1.,surface));
 c+=vec3(.67,.47,.27)*sun*exp(-36.*abs(surface-1.));
 gl_FragColor=vec4(c,1.);
 }`,
  });
  const plane = mesh(scene, new T.PlaneGeometry(2, 2), mat);
  plane.renderOrder = -999;
  plane.frustumCulled = false;
  return (aspect: number, shift: number, drift: number, scale: number) => {
    size.set(aspect, scale);
    offset.set(shift, drift);
  };
}
export function portal(r: Resources) {
  return new T.Mesh(
    new T.PlaneGeometry(12, 12),
    new T.ShaderMaterial({
      uniforms: { noiseMap: { value: r.noise }, t: r.time, gate: r.gate },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float t,gate;uniform sampler2D noiseMap;
 void main(){
 vec2 p=(v-.5)*2.;p.x*=1.65;
 float d=length(p);vec2 q=p/max(d,.001);float h=t*1.65-d*5.;
 q=mat2(cos(h),sin(h),-sin(h),cos(h))*q;
 float n=texture2D(noiseMap,q*.36+vec2(.22*d,t*.15)).g;
 float radius=gate*.69;
 float edge=abs(d-radius+.035*(n-.5));
 float band=exp(-edge*22.);
 float a=1.-smoothstep(radius-.005,radius+.13,d);
 vec3 warm=vec3(1.,.64,.21);
 vec3 c=vec3(.36,.19,.54)*n+warm*(1.-smoothstep(0.,radius,d))*(.6+n)+1.4*warm*band*(.6+n)+exp(-edge*105.);
 c+=vec3(1.,.95,.85)*exp(-d*9.)*2.;
 gl_FragColor=vec4(c,a*smoothstep(0.,.12,gate));}`,
    }),
  );
}
