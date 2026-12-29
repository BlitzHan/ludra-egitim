import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Direction of the low sun. The sky, the reflections and the shadows all use it.
export const sunDirection=new T.Vector3(-.56,.4,-.73).normalize()

// Dusk over a sea of clouds. It is drawn once into a texture, so it costs nothing per frame.
export function dusk(renderer){
 const target=new T.WebGLRenderTarget(2048,1024,{type:T.HalfFloatType,depthBuffer:false})
 target.texture.wrapS=T.RepeatWrapping
 const quad=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:{sun:{value:new T.Vector3(sunDirection.x,.1,sunDirection.z).normalize()}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 v;uniform vec3 sun;
  float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
  void main(){
   float a=(v.x-.5)*6.2831853,b=(v.y-.5)*3.14159265;
   vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));
   float s=max(dot(d,sun),0.),h=d.y;
   vec3 rim=mix(vec3(.21,.12,.23),vec3(.95,.42,.17),pow(s,3.));
   vec3 up=mix(rim,vec3(.022,.03,.085),pow(clamp(h*1.25,0.,1.),.42));
   up+=vec3(1.,.5,.2)*(pow(s,9.)*.3+pow(s,70.)*.9+smoothstep(.9988,.9995,s)*9.);
   up+=vec3(.8,.85,1.)*step(.9975,hash(floor(v*vec2(1400.,700.))))*smoothstep(.22,.6,h)*.7;
   vec2 q=d.xz/(abs(h)+.13);
   float warp=fbm(q*.7+3.);
   float c=fbm(q*1.1+warp*1.5);
   float cover=smoothstep(.45,.8,c)*smoothstep(.015,.2,h);
   vec3 cloud=mix(vec3(.055,.04,.095),vec3(1.,.44,.24),pow(s,2.2)*.75+.1)*(.55+1.1*smoothstep(.42,.6,fbm(q*1.1+warp*1.5+sun.xz*.25)));
   up=mix(up,cloud,cover*.88);
   float deep=fbm(q*1.7+warp*2.2);
   vec3 low=mix(vec3(.018,.014,.045),mix(vec3(.2,.125,.23),vec3(.85,.4,.22),pow(s,2.5)),smoothstep(.3,.78,deep));
   low*=mix(1.,.2,smoothstep(.12,.95,-h));
   vec3 col=h>0.?up:low;
   col=mix(col,rim,exp(-abs(h)*15.)*.9);
   gl_FragColor=vec4(col,1.);
  }`,depthTest:false,depthWrite:false}))
 renderer.setRenderTarget(target);quad.render(renderer);renderer.setRenderTarget(null)
 quad.material.dispose();quad.dispose()
 const sky=target.texture
 sky.mapping=T.EquirectangularReflectionMapping
 const pmrem=new T.PMREMGenerator(renderer),light=pmrem.fromEquirectangular(sky).texture
 pmrem.dispose()
 return {sky,light}
}

// Opens a soft hole in whatever stands between the camera and the player, and in anything that
// touches the lens. That is what lets you run under the dragon and through its legs.
const cut={focus:{value:new T.Vector3(0,0,-8)},open:{value:0}}
export function aim(camera,point,on){
 cut.focus.value.copy(point).applyMatrix4(camera.matrixWorldInverse);cut.open.value=on?1:0
}
export function seeThrough(material,rim){
 material.onBeforeCompile=shader=>{
  shader.uniforms.cutFocus=cut.focus;shader.uniforms.cutOpen=cut.open
  shader.uniforms.rimColor={value:new T.Color(rim||'#000')}
  shader.vertexShader='varying vec3 vCut;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vCut=mvPosition.xyz;')
  shader.fragmentShader='varying vec3 vCut;uniform vec3 cutFocus,rimColor;uniform float cutOpen;\n'+shader.fragmentShader
   .replace('void main() {',`void main() {
    if(cutOpen>0.){
     float reach=length(cutFocus),along=dot(vCut,cutFocus)/reach;
     float away=length(vCut-cutFocus*along/reach);
     float hole=(1.-smoothstep(1.5,2.3,away))*(1.-smoothstep(reach-1.1,reach-.2,along));
     hole=max(hole,1.-smoothstep(1.6,3.6,length(vCut)));
     if(hole>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.98+.01)discard;
    }`)
   .replace('#include <opaque_fragment>',`
    #ifdef STANDARD
    outgoingLight+=rimColor*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.5);
    #endif
    #include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=>'see-through'
 return material
}

// Bloom and filmic colours. Slow machines step down by themselves: fewer pixels first, bloom last.
// Edges are smoothed at the end: multisampling a half-float target cost twice as much per frame.
const steps=[[1.65,true],[1.25,true],[1,true],[1,false]]
export function lens(renderer,scene,camera,coarse){
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
 let level=coarse?2:0,composer,width=0,height=0,last=0,slow=16,seen=0
 function build(){
  const [ratio,bloom]=steps[level]
  composer?.dispose();composer=null
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,ratio));renderer.setSize(width,height,false)
  if(!bloom)return
  composer=new EffectComposer(renderer,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}))
  composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(width,height)
  composer.addPass(new RenderPass(scene,camera))
  const glow=new UnrealBloomPass(new T.Vector2(width/2,height/2),.27,.6,1),full=glow.setSize.bind(glow)
  glow.setSize=(w,h)=>full(w/2,h/2)
  composer.addPass(glow);composer.addPass(new OutputPass());composer.addPass(new FXAAPass())
 }
 return {
  get level(){return level},
  size(w,h){width=w;height=h;build()},
  render(){
   const now=performance.now(),gap=now-last;last=now
   // The first second compiles shaders. Long gaps are a hidden tab, not a slow one.
   if(gap<250&&++seen>60){
    slow+=(gap-slow)/90
    if(seen>180&&slow>19.5&&level<steps.length-1){level++;slow=16;seen=0;build()}
   }
   composer?composer.render():renderer.render(scene,camera)
  }
 }
}
