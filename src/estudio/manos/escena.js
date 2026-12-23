import * as T from 'three'
import {grupo as G,caja as B,bola as S,cil as C,arco,aro,soldar} from '../taller.js'
import {mano20} from '../../qx/manos.js'
import {libre20} from '../../qx/poses20.js'
export const V=(...p)=>new T.Vector3(...p),pi=Math.PI,Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
export const smooth=(t,a=0,b=1)=>{let u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
export function sello(g,txt,x,y,z,w,h,color='#204735',bg='#fff1cc'){
 let c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w)
 const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,640,c.height)
 a.fillStyle=color;a.textAlign='center';a.textBaseline='middle';a.font='bold '+Math.floor(c.height*.6)+'px Georgia';a.fillText(txt,320,c.height*.52,584)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,side:T.DoubleSide}));p.position.set(x,y,z);g.add(p);return p
}
const green=0x225545,cream=0xffeacf,clay=0xcf6a43,wood=0xcb9266
export function taller(scene){
 const g=G(scene)
 scene.background=new T.Color(0xd4e3ce)
 scene.fog=new T.FogExp2(0xf5e9cd,.147)
 scene.add(new T.HemisphereLight(0xfff9eb,0xffddd0,1.82))
 let key=new T.DirectionalLight(0xffefd0,2.18);key.position.set(-1.6,3,-1.1);scene.add(key);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-1.4,right:1.4,bottom:-1.4,top:1.4,near:.1,far:8});key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.0013;key.shadow.bias=-.00012
 let fill=new T.DirectionalLight(0xe1f4ff,.86);fill.position.set(3,2,1);scene.add(fill)
 B(g,0xb9a189,0,-.935,0,9,.05,8)
 for(let i=-3;i<=3;i++)B(g,[0xd8a375,0xddab80,0xdeac7e][i+3>2?(i+3)%3:i+3],0,-.032,i*.139-.175,2.32,.064,.138,.005)
 for(let x of [-1,1])for(let z of [-.53,.18])B(g,green,x,-.45,z,.079,.89,.079)
 // Bandeja de esquejes y herramientas en el extremo posterior del mesón.
 for(const a of [-1,1]){
  const tray=G(g,a*.523,.004,-.467)
  B(tray,0x966545,0,.022,0,.407,.045,.197,.009)
  for(let j=-1;j<=1;j++){
   const pot=G(tray,j*.131,.042,0)
   C(pot,a*j>0?clay:cream,0,.05,0,.058,.105,.046)
   C(pot,a*j>0?clay:cream,0,.094,0,.063,.023)
   C(pot,0x613324,0,.105,0,.055,.004)
   for(let k=0;k<11;k++){
    const q=G(pot,0,.108,0);q.rotation.y=2.41*k
    const r=.03+.02*Math.cos(k*4+j)
    S(q,[0x498563,0x91b854,0x6e954c][k%3],r,.067-r*.68,0,.026,.069,.018).rotation.z=-r*23
   }
  }
 }
 for(let i=0;i<76;i++){
  const x=Math.sin(17*i)*1.15,z=(i%7-3)*.139-.175+.057*Math.cos(7.91*i)
  S(g,0xc99165,x,.00012,z,.031+.023*Math.cos(i*31),.00025,.00084)
 }
 // Mesa de propagación con borde latonado.
 B(g,0x8b653e,0,-.052,.314,2.29,.009,.004)
 for(let i=0;i<4;i++){
  let wall=G(g);wall.rotation.y=i*pi/2
  B(wall,0x6a8871,0,-.42,-2.73,5.5,1,.12)
  B(wall,0xe4f1dd,0,1.4,-2.85,5.7,2.6,.08)
  for(let j=-4;j<=4;j++){
   B(wall,0x446859,j*.68,1,-2.68,.047,2.65,.047)
   for(let k=0;k<7;k++)S(wall,[0x90ae79,0xb2c99a,0x799576][k%3],j*.68+Math.sin(k)*.31,.2+Math.cos(k*14+j)*.37,-2.77,.26,.38,.045)
  }
  for(let y of [.06,.96,1.85])B(wall,0x456759,0,y,-2.68,5.5,.058,.055)
  B(wall,wood,0,-.04,-2.1,4.7,.06,.54)
  for(let j=-5;j<=5;j++){
   let p=G(wall,j*.4,-.01,-2.09);p.scale.setScalar(.68+Math.cos(j*7.5+i)*.31)
   C(p,j%2?clay:cream,0,.098,0,.13,.197,.09);C(p,j%2?clay:cream,0,.185,0,.14,.046)
   for(let k=0;k<9;k++){
    const r=k*2.4
    let f=S(p,[0x2b6244,0x508454,0x91a954][k%3],.107*Math.cos(r),.36+.08*Math.cos(k*7.12),.107*Math.sin(r),.058,.21,.042)
    f.rotation.set(Math.sin(r)*.7,0,-Math.cos(r)*.7)
   }
  }
 }
 soldar(g);return g
}
const skin=0xba704c,hair=0x462821,shirt=0xc95d41,apron=0x255447
export function cuerpo(scene){
 const raiz=G(scene),body=G(raiz,0,0,.498),head=G(body,0,.688,-.035)
 S(body,shirt,0,.282,0,.211,.298,.14);B(body,apron,0,.18,-.081,.335,.496,.168,.075)
 B(body,0x376551,0,.153,-.17,.221,.129,.019,.012)
 C(body,skin,0,.543,0,.071,.164)
 S(head,skin,0,0,0,.151,.172,.151)
 S(head,hair,0,.052,.023,.166,.174,.151)
 S(head,hair,0,.157,.124,.102,.106,.101)
 aro(head,0xe6a766,0,.128,.115,.091,.011)
 for(let i=-3;i<=3;i++)S(head,hair,i*.039,.11+.022*Math.cos(i),-.094+.006*i*i,.055,.052,.046)
 S(head,0xbf7854,0,-.035,-.148,.02,.017,.016)
 arco(head,hair,[[-.027,-.072,-.135],[0,-.078,-.14],[.027,-.072,-.135]],.003)
 for(let a of [-1,1]){
  S(head,skin,a*.146,-.011,.002,.029,.042,.023)
  S(head,0xf3b551,a*.157,-.044,-.008,.01)
  S(head,0x301e18,a*.059,.002,-.141,.011,.021,.007)
  S(head,0xffffff,a*.056,.011,-.148,.004)
  S(head,hair,a*.059,.042,-.137,.028,.006,.006).rotation.z=-a*.13
  S(head,0xbb6146,a*.087,-.035,-.119,.024,.011,.006)
  B(body,apron,a*.113,.434,-.096,.047,.221,.05,.017).rotation.x=.32
  S(body,0xefbe69,a*.113,.397,-.164,.011)
  C(raiz,0x343a42,.105*a,-.455,.51,.094,.91,.071)
  S(raiz,0x573c2d,.105*a,-.84,.465,.091,.077,.151)
 }
 sello(body,'Invernadero',0,.309,-.167,.178,.05).rotation.y=pi
 const limbs=[-1,1].map(a=>{
   let h=mano20({mirror:a<0,detalle:2,primeraPersona:false});raiz.add(h.root);h.cuff.visible=false
   const mesh=h.root.getObjectByName('Guante continuo')
   mesh.material=new T.MeshStandardMaterial({color:0xf4b571,roughness:.79});mesh.castShadow=true
   const upper=C(raiz,shirt,0,0,0,.067,1,.054),elbow=S(raiz,shirt,0,0,0,.054),shoulder=S(raiz,shirt,0,0,0,.067)
   const lower=C(raiz,0xe69e62,0,0,0,.053,1,.036),rib=C(raiz,apron,0,0,0,.044,1,.043)
   const dot=S(raiz,0xff4f30,0,0,0,.009);dot.material=new T.MeshBasicMaterial({color:0xff5232,depthTest:false});dot.renderOrder=99
   return {a,h,mesh,upper,lower,elbow,shoulder,rib,dot}
 })
 const axis=V(0,1,0)
 function bone(m,p,q){m.position.lerpVectors(p,q,.5);m.scale.y=p.distanceTo(q)+.002;m.quaternion.setFromUnitVectors(axis,p.clone().sub(q).normalize())}
 function update(targets,size,dots){
  const wrists=limbs.map(({a},j)=>{
    let r=targets[j]||{p:libre20(.29),v:V(.355*a,.07,.243),q:Q(-1.27,-a*.15,0)}
    const p=r.p,w=V(...p.wrist);w.x*=a;w.multiplyScalar(.01*size).applyQuaternion(r.q).add(r.v)
    return {...r,w}
  })
  let lean=0,shift=0
  for(let {w} of wrists){lean=Math.max(lean,.135-w.z*.79);shift+=w.x*.085}
  lean=Math.min(.31,lean)
  body.rotation.x=-lean;body.position.x=shift;head.rotation.x=-.48+lean*.44
  body.updateMatrixWorld(true)
  for(let [j,l] of limbs.entries()){
    const {a,h}=l,{w,p,v,q}=wrists[j]
    const s=body.localToWorld(V(a*.194,.461,-.021))
    // Codo analítico. Si la mesa exige más alcance se adelanta el hombro.
    const dist=s.distanceTo(w)
    if(dist>.615)s.lerp(w,(dist-.615)/dist)
    const dir=w.clone().sub(s).normalize(),len=w.distanceTo(s)
    let pole=V(a*.72,-.92,.36)
    pole.addScaledVector(dir,-pole.dot(dir)).normalize()
    const along=(.32**2-.30**2+len**2)/(2*len)
    const e=s.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,.32**2-along**2)))
    // Se rota el plano de flexión para despejar la cubierta, conservando longitudes.
    if(e.y<.051&&e.z<.34){
     const radio=Math.sqrt(Math.max(0,.32**2-along**2))
     const base=s.clone().addScaledVector(dir,along)
     const fuera=V(a*.99,.02,.6)
     fuera.addScaledVector(dir,-fuera.dot(dir)).normalize()
     const u=smooth(.055-e.y,0,.055)
     e.copy(base).addScaledVector(pole.lerp(fuera,u).normalize(),radio)
    }
    const fore=e.clone().sub(w).normalize()
    l.shoulder.position.copy(s);l.elbow.position.copy(e)
    bone(l.upper,s,e);bone(l.lower,e,w);bone(l.rib,w.clone().addScaledVector(fore,.055),w.clone().addScaledVector(fore,.008))
    const arm=fore.applyQuaternion(q.clone().invert());arm.x*=a;p.arm=arm.toArray()
    h.root.position.copy(v);h.root.quaternion.copy(q);h.root.scale.setScalar(size);h.update(p)
    l.dot.visible=dots&&!!targets[j];l.dot.position.copy(v)
  }
 }
 return {update,head,limbs,body}
}
