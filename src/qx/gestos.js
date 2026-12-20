// El trabajador mira hacia +Z. La derecha del personaje es d = -1.
// La mano usa +Z para los dedos, +Y para el pulgar y -d X para la palma.
import {Quaternion,Matrix4} from 'three';
import {v,group,form,pack,sin,cos,PI} from './forma.js';
import {mano} from './carga.js';

export function expression({kind,t,w}){
  const laugh=kind==='risa'?w:0,stress=kind==='estres'?w:0,no=kind==='no'?w:0;
  const beat=.5+.5*sin(20*t+.58*sin(7*t)),sway=sin(10*(t-.25));
  return {
    lean:stress*.19+laugh*(.065+.045*beat),lift:laugh*.019*beat,
    nod:stress*.57-laugh*(.06+.095*beat)+no*.049,
    yaw:no*.49*sway,roll:laugh*.071+stress*.034*sin(5*t)+no*.042*sway,
    smile:laugh*(.8+.2*beat)+(kind==='saludo'?.56*w:0),
    frown:stress*.7+no*.37,laugh,beat
  }
}

function orient(fingers,thumb){
  const z=fingers.normalize(),x=thumb.cross(z).normalize(),y=v().crossVectors(z,x);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
}

// La vista local comparte la articulación de la mano y el ritmo del personaje.
// Los anclajes de cámara dejan la mira despejada, incluso en pantalla dividida.
function motion(e,d,first,pitch=0,face=null){
  const {kind,t}=e;
  const right=d<0;
  const wave=sin(11.4*(t-.3)),shake=sin(10*(t-.25)),beat=sin(20*t+.58*sin(7*t));
  if(kind==='saludo'&&right||kind==='no'){
    const hi=kind==='saludo',sw=hi?wave:shake;
    const x=d*(hi?.405:.244)+(hi?.069:.061)*sw;
    const y=hi?.665-.018*sw*sw:.46+.017*cos(10*t);
    const pos=first?v(d*(hi?.225:.19)+.044*sw,hi?-.085-.016*sw*sw:-.163+.014*cos(10*t),hi?.416:.45)
      :v(x,y,hi?.24:.353);
    return {pos,q:orient(v(sw*(hi?.45:.3),1,.09),v(-d,0,.1*d)),spread:hi?.16:.09,
      pole:v(.64*d,-1,-.28)}
  }
  if(kind==='estres'){
    const rub=.009*sin(t*9);
    const pos=first?v(d*(.155+rub),-.064+rub,.234+rub):
      v(d*.213,-.082+rub,.113).applyMatrix4(face.head.matrix).applyMatrix4(face.pivot.matrix);
    return {pos,q:orient(first?v(-d*.15,.96,-.22):v(-d*.15,1,-.19),v(0,-.22,-1)),
      spread:.118,pole:v(.64*d,-.93,1.21)}
  }
  if(kind==='apuntar'||kind==='risa'){
    const laughing=kind==='risa';
    if(right){
      const a=first?0:Math.max(-1.03,Math.min(.89,pitch)),bounce=laughing?.014*beat:0;
      const pos=first?v(-.147,-.145+bounce,.461):v(-.194,.398+.508*sin(a)+bounce,.504*cos(a));
      return {pos,q:orient(first?v(.32,.21+bounce,1):v(.05,sin(a)+bounce,cos(a)),v(.12,1,0)),
        point:1,pole:v(-.55,-1,-.16)}
    }
    if(laughing){
      const pos=first?v(.155,-.176+.016*beat,.314):v(.095,.148+.013*beat,.218);
      return {pos,q:orient(v(-1,.06,.025),v(0,1,-.08)),curl:.15,pole:v(1,-.86,.13)}
    }
  }
}

// Reutiliza el codo de dos tramos de la locomoción. La muñeca describe un arco
// al subir para no atravesar la manga, el pecho ni la cara durante la transición.
export function reach(e,d,torso,face,pitch,shoulder,target,pole,length){
  const pose=motion(e,d,false,pitch,face);
  if(!pose)return;
  const w=e.w,arc=4*w*(1-w);
  target.lerp(pose.pos.applyMatrix4(torso.matrix),w);
  target.z+=.128*arc;
  target.x+=d*.042*arc;
  pole.lerp(pose.pole,w);
  const offset=target.clone().sub(shoulder);
  if(offset.length()>length)target.copy(shoulder).add(offset.setLength(length));
  return pose
}

// Solo se construyen al usar la rueda. Manga y puño comparten el origen
// de la muñeca, con rotación independiente de la palma.
export function firstPerson(d){
  const root=group(null,'Gesto'+d),sleeve=group(root,'Puño'+d);
  const {wrist,grip}=mano(root,d,'#1f3649',true);
  const band=(color,rows)=>form(sleeve,color,rows,20,2);
  band('#103b46',[[-.53,.082],[-.27,.077],[-.173,.072],[-.113,.068],[-.093,.057]]);
  band('#1f3649',[[-.133,.062],[-.125,.066],[-.076,.061],[-.038,.052],[-.012,.045],[.003,.038],[.011,.021]]);
  band('#ffba39',[[-.122,.066],[-.12,.068],[-.107,.067],[-.104,.065]]);
  band('#365368',[[-.077,.061],[-.073,.063],[-.061,.06],[-.058,.055]]);
  pack(root);
  const down=v(0,-1,0);
  return function play(e){
    const pose=motion(e,d,true);
    if(!pose||e.w<=0)return;
    const {eye,yaw,pitch,w}=e;
    root.position.set(...eye);
    root.rotation.set(-pitch,yaw+PI,0,'YXZ');
    const p=wrist.position.set(d*.265,-.64,.315).lerp(pose.pos,w);
    p.z+=.07*sin(PI*w);
    sleeve.position.copy(p);
    const dir=v(d*.305,-.563,.023).sub(p).normalize();
    sleeve.quaternion.setFromUnitVectors(down,dir);
    wrist.quaternion.identity().slerp(pose.q,w);
    grip((1-w)*.7,0,pose,w);
    return root
  }
}
