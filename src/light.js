import {T,geom,glass,group,v,color,rand,pi,texture} from './art.js'
import {solar} from './time.js'
import {testero} from './physics.js'
export function lighting(scene,renderer,lamps){
 const sun=new T.DirectionalLight(0xffebce,3.2), skyLight=new T.HemisphereLight(0xfff8e8,0xcead8f,1.65)
 scene.add(sun,sun.target,skyLight)
 sun.target.position.set(9,0,4.8)
 sun.castShadow=true
 // PCF suavizado filtra en texeles. Un paso mayor ensancha ligeramente la penumbra.
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.intensity=.88
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:12,bottom:-12,near:1,far:75})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.013;sun.shadow.bias=-.00010
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.fog=new T.FogExp2(0xc0dfdf,.017)
 const fog=scene.fog
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{sun:{value:v()},day:{value:0},horizon:{value:fog.color},zenith:{value:color(0x548bc3)}},
 vertexShader:`varying vec3 p;void main(){p=position; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform vec3 sun,zenith,horizon; uniform float day;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(p);float s=max(dot(sun,d),0.);
 vec3 c=mix(horizon,zenith,pow(clamp(d.y*1.55,0.,1.),.65));
 vec2 u=d.xz/(.12+max(d.y,0.))*3.0;
 float f=noise(u)*.56+noise(u*2.6)*.28+noise(u*5.6)*.12+noise(u*11.)*.04;
 c=mix(c,mix(vec3(.055,.08,.12),vec3(1.,.975,.90),day),.7*smoothstep(.51,.66,f)*smoothstep(.0,.24,d.y));
 c+=day*vec3(1.,.68,.36)*(.35*pow(s,10.)+.45*pow(s,90.)+2.*smoothstep(.99948,.9996,s));
 c+=(1.-day)*step(.999,hash(floor(u*110.)))*.48;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 const sky=geom(scene,new T.SphereGeometry(90,40,24),skyMat);sky.castShadow=false;sky.renderOrder=-2
 let lights=[]
 for(const [x,y,z,k] of [[3.8,2.17,4.7,15],[11,2.85,4.5,21],[17.5,3,5,18],[-1,2.85,4.8,12]]){
  let l=new T.PointLight(0xffcd8c,0,9,1.7);l.position.set(x,y,z);scene.add(l);lights.push([l,k])
 }
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 let prev=-1,fondo=20.4,anterior=-1
 return (h,camera,lluvia=0)=>{
  sky.position.copy(camera.position)
  if(fondo!==testero){
   fondo=testero
   const extra=(fondo-20.4)/2
   sun.target.position.x=9+extra
   Object.assign(sun.shadow.camera,{left:-15-extra,right:15+extra,top:12+extra,bottom:-12-extra})
   sun.shadow.camera.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
   lights[2][0].position.x=17.5+extra
   lights[2][0].distance=9+extra
  }else if(h===prev&&lluvia===anterior)return
  anterior=lluvia
  prev=h
  const dir=solar(h),day=smooth(h,5.6,7.2)*(1-smooth(h,20,21.6)),high=smooth(dir[1],0,.6)
  sun.position.copy(sun.target.position).addScaledVector(v(...dir),36)
  sun.intensity=3.45*smooth(dir[1],0,.24)*(1-.69*lluvia)
  sun.color.set(0xff9d56).lerp(color(0xfff2db),high)
  skyLight.intensity=.57+day*1.36
  skyLight.color.set(0x92bde8).lerp(color(0xe7f5ff),day)
  skyLight.groundColor.set(0x697387).lerp(color(0xe3bf9e),day)
  fog.color.set(0x304b68).lerp(color(0xfac096),day).lerp(color(0xc6e5ed),high)
  skyMat.uniforms.zenith.value.set(0x0a1833).lerp(color(0x428cc7),day)
  fog.density=.017+.014*lluvia
  fog.color.lerp(color(0x82929b),lluvia*day*.77)
  skyMat.uniforms.zenith.value.lerp(color(0x87979f),lluvia*day*.93)
  skyMat.uniforms.sun.value.set(...dir);skyMat.uniforms.day.value=day*(1-.65*lluvia)
  glass.uniforms.day.value=day
  lamps.emissiveIntensity=1.45-day*1.25
  for(const [l,k] of lights)l.intensity=k*(1-day*.91)
 }
}
