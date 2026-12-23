import {deVivero,camisaVivero} from '../personas/ropa.js'
import {guante} from '../personas/guantes.js';
import {faldon} from '../personas/delantal.js';
import * as T from 'three';
import {v,group,clamp,smooth,mix,cos,sin,abs,sqrt,PI,TAU,min,max,pack} from './forma.js';
import {reach,expression} from './gestos.js';
import {rostro} from './cara.js';
import {palettes,jacket,sneaker,extremidad} from './vestuario.js';
import {uniforme,esPersonal} from './uniforme.js';
import {mano} from './carga.js';
import {perfil} from './perfiles.js';
import {detalles} from './detalles.js';



// Valores fijados en el estudio 3D. El juego conserva su propio ciclo y zancada a 1×.
const balanceo=.13,respiracion=1.22,gestos=1.73,suavidad=1.30;
const phase=(t,period)=>t/period-Math.floor(t/period);
function hinge(A,B,L1,L2,pole){
  const f=B.clone().sub(A),distance=max(.001,f.length());
  f.multiplyScalar(1/distance);
  const along=(L1*L1-L2*L2+distance*distance)/(2*distance);
  const across=sqrt(max(0,L1*L1-along*along));
  pole.addScaledVector(f,-pole.dot(f)).normalize();
  return A.clone().addScaledVector(f,along).addScaledVector(pole,across)
}
// Frases con pausas y formas vocálicas distintas, sin sonido.
const talkKeys=[
  [[0,0,0],[.14,.49,1],[.22,.21,.15],[.32,.84,0],[.45,0,0],[.76,.71,0],[.89,.23,0],[1.02,.78,.16],[1.17,.12,0],[1.31,.62,.8],[1.45,0,0],[1.6,.64,0],[1.75,.14,0],[1.87,.75,.62],[2.04,.24,0],[2.19,.51,0],[2.34,0,0],[2.9,0,0],[3.05,.7,.65],[3.23,.25,.3],[3.35,.81,0],[3.56,.04,0],[3.69,.66,.22],[3.82,.2,.2],[3.94,.47,.9],[4.11,0,0],[4.8,0,0]],
  [[0,0,0],[.17,.66,.88],[.28,.29,.23],[.46,.55,.05],[.59,0,0],[.72,.84,0],[.89,.28,.77],[1.03,.59,.33],[1.24,0,0],[1.32,.3,.18],[1.58,.76,0],[1.72,.21,.23],[1.9,.68,.76],[2.03,.23,0],[2.22,.81,.1],[2.39,0,0],[2.8,0,0],[3,.8,.24],[3.24,.14,0],[3.38,.78,.75],[3.51,.16,.42],[3.7,.62,0],[3.94,0,0],[4.8,0,0]]
];
export function speak(b,time){
  const t=phase(time+(b?.56:.12),4.5)*4.8,keys=talkKeys[+b];
  let k=1;while(keys[k][0]<t)k++;
  const a=keys[k-1],p=keys[k],s=smooth((t-a[0])/(p[0]-a[0]));
  return [mix(a[1],p[1],s),mix(a[2],p[2],s),sin(t*7+.3)*smooth(t*6)*smooth((4.27-t)*3)]
}
export function cliente(base=0,op={}){
  const profile={...perfil(+base,op.variante===10?8:op.variante||0),oficio:op.oficio,medio:op.medio,lejano:op.lejano};
  if(op.apariencia){
    const a=profile.apariencia=op.apariencia;
    profile.variante=op.variante;
    profile.piel=profile.colores.skin=a.piel;
    profile.pelo=a.pelo;
    const peinado=perfil(a.peinado%30,a.detalle);
    profile.acento=peinado.acento;
    profile.colores.coat=peinado.colores.coat;
    profile.colores.shoe=peinado.colores.shoe;
  }
  const name=op.nombre||profile.nombre;
  const b=profile.hombre,root=group(null,name),c={...profile.colores,perfil:profile};
  const torso=group(root,'Torso'),face=rostro(torso,b,c.skin,profile);
  if(deVivero(profile))camisaVivero(torso,b,c);
  else if(esPersonal(c))uniforme(torso,b,c);
  else jacket(torso,b,c);
  const sides=[-1,1].map(d=>{
    const ankle=group(root,'Tobillo'+d);sneaker(ankle,d,b,c);
    return {d,ankle,leg:extremidad(root,false,d,b,c),arm:extremidad(root,true,d,b,c),...(deVivero(profile)?guante(root,d,op.apariencia.guantes):mano(root,d,op.apariencia?.guantes||c.skin,op.oficio==='operador'))}
  });
  const item=group(root,'Maceta en manos');
  // Referencias locales de la base y del centro de las asas, independientes
  // de la altura del cliente y de su orientación en el recorrido.
  const apoyo=group(item,'Apoyo de la maceta',-.259,.012,.012);
  const asa=group(item,'Centro del asa');
  pack(root);
  root.scale.set(profile.ancho,profile.alto,profile.ancho).multiplyScalar(.957);

  const vestir=detalles(root,profile), delantal=faldon(torso,profile);
  function pose({identidad=root,time=0,cycle=0,walk=1,own=0,reparto=null,dosBultos=false,talk=0,mood=[0,0,0],look=0,pitch=0,emote=null}={}){
    const action=!own&&emote;
    const expr=action&&expression(action);
    const t=time*TAU/18,phi=TAU*cycle,weight=(b?.58:.83)*own,hold=own;
    const [happy,angry,surprised]=mood;
    const [syll,round,beat]=speak(b,time);
    const lift=sin(2*phi-PI*.5),step=sin(phi),breath=sin(t*(b?6:7));
    const sway=(.025*step*walk+.01*(1-walk)*sin(4*t))*(b?1.16:1)
      +balanceo*(.012*sin(phi-.22)*walk+.015*sin(t*3-.72)*(1-walk));
    const bajar=reparto?.bajar||0;
    const hips=.795-.47*bajar+walk*(-.014+.012*lift)-weight*.014
      +respiracion*.006*sin(t*5-.4)+walk*balanceo*(.005*sin(phi*2-2)+.002*sin(phi*4-.56));
    const waistYaw=walk*.126*cos(phi-.09)*(1-.53*hold)+balanceo*walk*.058*cos(phi+.16);
    const lean=1.01*bajar+.038*walk-.056*weight+.012*breath+talk*.017*beat+angry*.068+(expr?.lean||0)
      +balanceo*(walk*.014*sin(2*phi-.8)+.014*weight)+respiracion*.009*sin(t*5);
    const twist=-(b?.105:.137)*walk*cos(phi-.28)*(1-.74*hold)+.033*sin(t*6)*(1-hold)
      +balanceo*(.043*walk*cos(phi-.77)*(1-.71*hold)+.027*sin(t*5-.29)*(1-walk));
    torso.position.set(sway,hips+.004*breath+(expr?.lift||0),-.008*weight-.092*bajar);
    torso.rotation.set(lean,twist,-sway*.8+.013*beat*talk,'YXZ');
    torso.updateMatrix();
    face.pivot.position.set(0,.59+.004*breath,.013);
    face.pivot.rotation.set(-pitch*.48-lean*.63+.013*lift*walk+.018*sin(t*6)+.034*beat*talk+.067*angry-.045*surprised+.016*syll*talk,
      look+.071*sin(t*4)+.042*cos(t*6)-.74*twist+.079*beat*talk,-.022*sin(6*t)+.024*step*walk+.052*happy+.07*surprised);
    const expresion=gestos*(1-(action?.w||0));
    face.pivot.rotation.y+=expresion*(.095*sin(t*3-.18)+.027*sin(t*7)+.084*smooth((sin(t*4+.55)-.6)*3))*(1-.61*hold)-twist*.08;
    face.pivot.rotation.x+=expresion*(.018*sin(t*7)+talk*(.038*sin(t*10-.42)+.018*sin(t*16)));
    face.pivot.rotation.z+=expresion*.032*sin(t*4-.71);
    if(expr){
      face.pivot.rotation.x+=expr.nod+pitch*.48*action.w;
      face.pivot.rotation.y+=expr.yaw;
      face.pivot.rotation.z+=expr.roll;
      face.pivot.updateMatrix();face.head.updateMatrix();
      const joy=mix(happy,1,expr.smile),speech=expr.laugh||talk;
      face.act(time,[joy,expr.frown,surprised],speech,expr.beat,expr.laugh?.28+.44*expr.beat:syll,expr.laugh?.05:round,look)
    }else face.act(time,mood,talk,beat,syll,round,look);
    const bob=(hips-.787)*.82+.004*breath+.006*sin(2*phi-.84)*walk;
    const J=v(sway,.981+bob,.363+lean*.22);
    function cargo(g,position,w){
      position.y+=.006*respiracion*sin(t*5+.6)+.006*walk*balanceo*sin(phi*2-1.88);
      position.z-=.011*walk*balanceo*cos(phi*2-.83);
      position.x+=.009*balanceo*sin(phi-.7)*walk;
      const pop=dosBultos?1:smooth((w-.48)/.52);
      g.visible=pop>.005;
      g.position.copy(position);
      g.position.y-=.15*(1-pop);
      g.rotation.set(.02*sin(t*5)+.019*walk*lift,twist*.52,.013*step*walk);
      g.rotation.y+=balanceo*.023*sin(2*phi-.51)*walk;
      g.scale.setScalar(max(.0001,pop));
      g.updateMatrix()
    }
    cargo(item,J,own);
    if(dosBultos){
      // La maceta va nivelada. El otro brazo baja, con el codo flexionado,
      // y la bolsa oscila alrededor de las asas, con retardo respecto al paso.
      item.rotation.x=item.rotation.z=0;
      item.updateMatrix();
      asa.position.set(.326,-.208+.011*walk*lift,-.221-.053*walk*cos(phi-.36));
      asa.rotation.x=.15*walk*cos(phi-1.11);
    }
    const leaves=item.getObjectByName('Hojas');
    if(leaves){leaves.rotation.set(.07*walk*sin(phi*2-.62),.02*sin(t*6),.062*walk*cos(phi)+.025*sin(t*9))}
    for(const {d,ankle,leg,arm,grip,wrist} of sides){
      // El tramo de apoyo tiene velocidad constante. El pie rueda de talón a punta.
      const p=phase(cycle+(d===1?0:.5),1),support=.58;
      const s=clamp((p-support)/(1-support));
      const stride=.311*(1-.15*weight);
      // Retorno de Hermite. La tangente reproduce el avance del pie de apoyo.
      const tangente=-2*(1-support)/support;
      const progress=p<=support?1-2*p/support:-1+2*smooth(s)+mix(-.22*sin(TAU*s),tangente*s*(s-1)*(2*s-1),suavidad);
      const swing=sin(PI*s),heel=smooth((p-.39)/.19)*(1-smooth(s/.57));
      const toe=(1-smooth(p/.11))+smooth((s-.65)/.35);
      const arc=swing*swing*(1.04+.22*cos(PI*s));
      const tilt=walk*mix(heel*.39+.225*swing*cos(PI*s)-.177*toe,.36*heel+.165*sin(TAU*s)-.15*toe,suavidad);
      const footY=.096+walk*max(0,mix(swing,arc,suavidad))*(.077+.027*(1-weight))+
        (.096*(cos(tilt)-1)+max(0,sin(tilt)*.178,-sin(tilt)*.09))*(b?1.06:1);
      const footX=d*((b?.122:.107)+.012*swing*walk+.011*arc*walk*suavidad);
      ankle.position.set(footX,footY,stride*progress*walk+.016*d*(1-walk));
      ankle.rotation.set(tilt,d*(.09+.053*(1-walk)),d*.02*swing*walk,'YXZ');
      if(reparto?.pies){
        const pie=reparto.pies[d===1?1:0];
        ankle.position.y=.096+pie.y/root.scale.y;
        ankle.position.z=pie.z/root.scale.z;
        ankle.rotation.x=0;
      }
      const hip=v(sway+d*(.102+.027*bajar),hips-.006+d*.01*step*walk,waistYaw*d*.148-.092*bajar);
      const knee=hinge(hip,ankle.position,.357,.347,v(.14*d,0,1));
      leg(hip,knee,ankle.position);
      // El objetivo de la muñeca está en coordenadas locales de la carga.
      const shoulder=v(d*(b?.231:.211),.398,.004).applyMatrix4(torso.matrix);
      const swingZ=-d*cos(phi-.36);
      const natural=v(sway+d*(b?.33:.307),hips-.068+.034*walk*swingZ*swingZ+.01*breath,.056+.183*walk*swingZ);
      natural.x+=d*balanceo*(.018*walk*swingZ*swingZ+.007*sin(t*4+d));
      natural.y+=balanceo*.046*walk*swingZ*swingZ+.012*respiracion*sin(t*5+d*.34);
      natural.z+=balanceo*(walk*(-.040*d*cos(phi-.76)+.037)+.016*sin(t*4-.37+d));
      const cue=(.43+.33*sin(10*t)+.135*beat+.07*sin(t*7))*talk*(1-.56*walk);
      const gesture=clamp((d===-1?cue:.18*cue)+surprised*.52+.15*happy*talk+angry*(d===1?.51:.16));
      natural.lerp(v(sway+d*.327,1.158+.115*surprised+.052*beat,.351),gesture);
      // Las palmas miran al fondo de la maceta de greda. El centro del
      // soporte sigue al tronco mientras los dedos acompañan cada paso.
      const conBolsa=dosBultos&&d>0;
      const personal=dosBultos
        ?(conBolsa?asa.position.clone().add(v(0,.043,-.018)):apoyo.position.clone().add(v(0,-.034,-.054)))
        :v(d*.066,-.045,-.068);
      personal.applyMatrix4(item.matrix);
      // La caja se expresa en metros aunque cambie la complexión del repartidor.
      // Las palmas apoyan contra los costados, con los pulgares fuera del cartón.
      if(reparto?.caja){
        const {w,h,y,z}=reparto.caja;
        personal.set(d*(w/2+.044*root.scale.x),y+h*.48,z-.065).divide(root.scale);
        natural.x=mix(natural.x,d*max(abs(natural.x),abs(personal.x)+.058),smooth(own*3));
      }
      const use=reparto?.caja?own:smooth(own/(dosBultos?.66:.93)),free=1-use;
      const target=natural.clone().lerp(personal,use);
      const pulsar=d===1?reparto?.pulsar||0:0;
      if(pulsar)target.lerp(v(.235,1.483,.43).divide(root.scale),pulsar);
      const pole=v(d*(.42+hold*.22),-.87,-.88);
      const upper=b?.269:.26,lower=b?.266:.259;
      const pose=action&&reach(action,d,torso,face,pitch,shoulder,target,pole,upper+lower-.001);
      const elbow=hinge(shoulder,target,upper,lower,pole);
      arm(shoulder,elbow,target);
      wrist.position.copy(target);
      const angle=Math.atan2(elbow.y-target.y,target.z-elbow.z);
      wrist.rotation.set(angle*free-.034*use,.015*d*free-.078*d*use,
        (-.17*d-.93*d*gesture)*free-d*1.47*use,'YXZ');
      wrist.rotation.x+=.073*balanceo*swingZ*free*walk;
      wrist.rotation.z+=d*(.061*walk*sin(phi-.6)+.017*sin(5*t))*balanceo*free;
      if(pose)wrist.quaternion.slerp(pose.q,action.w);
      if(dosBultos&&use){
        const q=new T.Quaternion().setFromAxisAngle(v(0,0,1),conBolsa?PI/2:1.48);
        wrist.quaternion.slerp(q.premultiply(item.quaternion),use)
      }
      if(reparto?.caja)wrist.quaternion.slerp(new T.Quaternion(),use);
      if(pulsar)wrist.quaternion.slerp(new T.Quaternion(),pulsar);
      if(pulsar)grip(1,0,{point:1},pulsar);
      else if(conBolsa)grip(free,0,{curl:2.19},use)
      else grip(free*(1-gesture*.91),use,pose,pose?action.w:0)
    }
    delantal?.coser(phi,walk);
    vestir?.(time,identidad,walk,hold,phi);

    root.updateMatrixWorld(true);
    return root
  }
  pose();
  return {root,torso,face,item,sides,pose,name,b,profile,apoyo,asa}
}
