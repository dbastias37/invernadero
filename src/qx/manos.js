// Mano articulada de la prueba Q-Express, adaptada al espacio local del juguete.
// Las medidas del molde están en centímetros. El juego y el renderer usan metros.
import * as T from 'three';
import {mesh,material,pack,form} from './forma.js';
import {brazosJugador} from './transparencia.js'

const V=(...a)=>new T.Vector3(...a), unit=v=>V(...v).multiplyScalar(.01);
const group=(parent,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x*.01,y*.01,z*.01);parent.add(g);return g};

function object(parent,geo,color,kind,name){
 const m=geo.attributes.color?new T.Mesh(geo,material):mesh(parent,geo,color);
 if(!m.parent)parent.add(m);
 m.userData.kind=kind;m.name=name;return m
}
function uniformSleeve(parent,electric,largo){
 const g=group(parent,'Perfil fijo');
 const band=(color,rows)=>form(g,color,rows,20,2);
 band('#365a4d',[[-largo,.082],[-.27,.077],[-.173,.072],[-.113,.068],[-.093,.057]]);
 band('#284539',[[-.133,.062],[-.125,.066],[-.076,.061],[-.038,.052],[-.012,.045],[.003,.038],[.011,.021]]);
 band('#d58d52',[[-.122,.066],[-.12,.068],[-.107,.067],[-.104,.065]]);
 band('#658778',[[-.077,.061],[-.073,.063],[-.061,.06],[-.058,.055]]);
 pack(g);
 const cloth=g.children[0];parent.add(cloth);g.removeFromParent();
 cloth.name='Tela de uniforme';
 cloth.userData.kind=electric?'rubber':'fabric';
 return cloth
}
// Cuando la acción completa se realiza fuera de alcance se ve solamente
// el guante, rematado con un puño cerrado. La mano conserva la misma escala.
function sleeve(parent,mirror,electric,largo){
 const g=group(parent,'Manga Q-Express');
 const cloth=uniformSleeve(g,electric,largo);
 const end=group(g,'Puño corto');
 const band=(color,rows)=>form(end,color,rows,32,2);
 band('#132939',[[-.033,.00001],[-.034,.016],[-.037,.025],[-.041,.030],[-.042,.032]]);
 band('#658778',[[-.041,.030],[-.044,.031],[-.044,.034],[-.042,.035]]);
 band('#284539',[[-.043,.034],[-.045,.036],[-.044,.040],[-.041,.043],[-.035,.044],
   [-.018,.042],[-.003,.038],[.003,.035],[.009,.021]]);
 band('#d58d52',[[-.039,.0435],[-.037,.0448],[-.032,.0449],[-.030,.0441]]);
 band('#658778',[[-.013,.041],[-.011,.0414],[-.008,.0407],[-.006,.0393]]);
 pack(end);const cap=end.children[0];g.add(cap);end.removeFromParent();
 cap.name='Puño';cap.userData.kind='knit';
 let logo=group(g,'Insignia',0,-2.11,4.278);
 logo.traverse(m=>{if(m.isMesh)m.userData.kind='fabric'});logo.rotation.x=-.157;
 if(mirror)logo.scale.x=-1;
 const extras=[cap,logo];
 if(electric){
  const flash=new T.Shape();
  flash.moveTo(-.07,1.55);flash.lineTo(-1.04,-.24);flash.lineTo(-.15,-.24);
  flash.lineTo(-.51,-1.59);flash.lineTo(1.01,.34);flash.lineTo(.09,.34);
  flash.lineTo(.78,1.55);flash.closePath();
  const bolt=object(g,new T.ShapeGeometry(flash),'#ffbf38','rubber','Rayo');
  bolt.position.set(0,-.042,.0545);bolt.scale.setScalar(.01);bolt.rotation.x=-.24;
  g.flash=bolt
 }
 g.corto=compact=>{
  cloth.visible=!compact;
  for(const obj of extras)obj.visible=compact;
  if(g.flash)g.flash.visible=!compact
 };
 g.corto(false);return g
}


import {skin20} from './molde20.js';
// Las manos del recorrido, de traslado y del mesón comparten los tintes.
// El material con color de vértice también sirve al barrio. Los tintes
// se aplican a copias locales, conservando los pliegues de cada pieza.
let vestuario=null
export function vestirManos(perfil=null){
 vestuario=perfil
}
function colorear(root){
 const tela=vestuario?.tela||'#365a4d', guantes=vestuario?.guantes||'#1f3649'
 root.traverse(m=>{
  if(!m.isMesh)return
  const mano=m.name==='Guante continuo'
  if(mano||m.name==='Tela de uniforme'||m.name==='Puño'){
   const rgb=m.geometry.attributes.color
   if(!rgb)return
   const original=m.userData.patron??=rgb.array.slice()
   const tono=new T.Color(mano?guantes:tela)
   for(let i=0;i<rgb.count;i++){
    const x=original[3*i],y=original[3*i+1],z=original[3*i+2]
    if(!vestuario||!mano&&x>y){rgb.setXYZ(i,x,y,z);continue}
    const luz=mano?(x+y+z)/.118:y/.102
    rgb.setXYZ(i,tono.r*luz,tono.g*luz,tono.b*luz)
   }
   rgb.needsUpdate=true
  }
 })
}
export function mano20({electric=false,mirror=false,detalle=2,largo=.53,primeraPersona=true}={}){
 const root=new T.Group(),draw=skin20(root,{mirror,detail:detalle,electric});
 const cuff=sleeve(root,mirror,electric,largo);
 if(primeraPersona)root.getObjectsByProperty('isMesh',true).forEach(brazosJugador.vincular)
 const pt=V(),a=V(),b=V(),m=new T.Matrix4();
 const previous=new Float64Array(69).fill(NaN);
 let lastPose,ultimoVestuario;
 return {root,cuff,update(p){
  // La manga apunta hacia el codo, no se hereda el eje del objeto.
  const sign=mirror?-1:1;
  const {arm,wrist}=p;
  cuff.position.set(wrist[0]*sign,wrist[1],wrist[2]).multiplyScalar(.01);
  a.set(-sign*arm[0],-arm[1],-arm[2]).normalize();
  b.set(0,0,1);b.addScaledVector(a,-b.dot(a));
  if(b.lengthSq()<1e-8){b.set(0,1,0);b.addScaledVector(a,-b.dot(a))}
  b.normalize();
  pt.crossVectors(a,b);cuff.quaternion.setFromRotationMatrix(m.makeBasis(pt,a,b));
  let changed=!lastPose,index=0;
  function check(a){
   for(let j=0;j<3;j++,index++){
    if(previous[index]!==a[j])changed=true;
    previous[index]=a[j]
   }
  }
  check(p.wrist);check(p.arm);check(p.plano||[0,0,0]);
  for(const chain of p.digits)for(const node of chain)check(node);
  if(changed)draw(p);
  if(ultimoVestuario!==vestuario){colorear(root);ultimoVestuario=vestuario}
  lastPose=p;
  return p
 }}
}
