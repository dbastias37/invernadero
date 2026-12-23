import {insignia} from './uniforme.js'
import * as T from 'three';
import {TAU,PI,sample,shell,mesh,box,sin,cos,mix} from './forma.js';

const azul='#103b46',oro='#ffba39';
export function gorraEmpresa(g,{n,fino,lejos,bola,hilo},reparto=false){
  const perfil=[[.071,.237,.225],[.093,.241,.229],[.145,.236,.225],
    [.196,.22,.21],[.241,.181,.173],[.273,.114,.109],[.285,.001,.001]];
  function punto(a,t,r=0){
    const [y,w,d]=sample(perfil,t),c=cos(a);
    return [(w+r)*sin(a),y+.037*c*(1-t),-.011+(d+r)*c]
  }
  // Casco con caída hacia la nuca. El ribete entra por debajo del pelo.
  const pasos=n(60,36,24);
  mesh(g,shell(pasos,n(18,12,6),(u,t)=>punto(TAU*u,t)),azul);
  mesh(g,shell(pasos,n(4,3,2),(u,t)=>{
    const [x,y,z]=punto(TAU*u,0,-.068*(1-t)**3);
    return [x,y-.007*sin(PI*t),z]
  }),'#0d303a');
  bola(g,oro,0,.286,-.011,.021,.012,.021,14);
  if(!lejos){
    for(let i=0;i<6;i++){
      const a=TAU*(i+.5)/6;
      hilo(g,'#285560',Array.from({length:13},(_,j)=>punto(a,j/12,.0004)),.0022,6,1);
      if(fino&&i>0&&i<5){
        const [x,y,z]=punto(a+PI/6,.54,.001);
        bola(g,'#092d33',x,y,z,.006,.006,.006,8)
      }
    }
    mesh(g,shell(pasos,1,(u,t)=>punto(TAU*u,.059+.019*t,.001)),'#39717a');
    box(g,'#092d35',0,.051,-.239,.128,.028,.013,.005);
    box(g,'#eea73a',.039,.051,-.247,.019,.035,.009,.004);
    if(fino)for(let j=-2;j<=1;j++)bola(g,'#34717b',.017*j,.051,-.246,.004,.004,.002,8)
  }
  // Dos caras de la visera unidas por un canto suave. El arco lateral
  // sigue el contorno de la cabeza, dejando libres las cejas al hablar.
  function ala(u,v,alto){
    const a=(u-.5)*2.91,s=sin(a),c=cos(a);
    return [.213*s,.082+.03*c*c-.008*v+alto,.078+c*mix(.077,.248,v)]
  }
  const curva=n(42,26,16);
  mesh(g,shell(curva,2,(u,t)=>ala(u,1-t,.008),false),oro);
  mesh(g,shell(curva,2,(u,t)=>ala(u,t,-.008),false),'#d48221');
  mesh(g,shell(curva,n(6,4,2),(u,t)=>{
    const a=PI*t,[x,y,z]=ala(u,1,-.008*cos(a));
    return [x+.007*sin(a)*sin(2.91*(u-.5)),y,z+.007*sin(a)*cos(2.91*(u-.5))]
  },false),oro);
  if(fino)hilo(g,'#f9df8d',Array.from({length:31},(_,i)=>ala(.012+.976*i/30,.94,.008)),.0016,5,1);
  if(reparto){
    insignia(g,(x,y)=>Math.sqrt(Math.max(0,.232**2-x*x))-.011-(y-.145)*.34,0,.177,.099,1,fino,.002)
    return
  }
  for(const d of [-1,1]){
    bola(g,'#fff2c6',d*.024,.181+d*.009,.216-d*.004,.015,.035,.009,16).rotation.z=-d*.73
  }
  bola(g,oro,0,.155,.223,.009,.018,.007,10)
}
