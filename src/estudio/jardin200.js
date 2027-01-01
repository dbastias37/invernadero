import {guiar,hasta} from '../poda/brotes.js'
import {v,y,offset as add,polar as d,curva as s,tinta as mix,PI,tau,sin,cos,max,min} from './malla.js'
import {tira,oro} from './organos.js'

// Una hoja se origina en una muestra real del eje. Nervios y margen usan
// exactamente la misma cuadrícula, también durante el despliegue.
function hoja(b,id,p,a,L,W,ang,C,comp,clave){
 const {m,estres}=b
 if(L<.00004)return
 const A=ang-estres*.54,D=d(a),T=d(a+PI*.5)
 const lob=id===31||id===24||id===30||id===29
 const K=m.lod?2:3,N=(comp?[10,8,6]:lob?[32,18,12]:[24,14,9])[m.lod]
 const serr=[24,25,26,28,31,32,37,38,39,40].includes(id)
 const V=mix(C,0xd5e48b,.33)
 const perfil=(u,f,i)=>{
  let w=max(0,sin(PI*u))**(id===29?.41:id===26||id===25?.69:.78)
  if([26,25,38].includes(id))w*=1.28-.69*u
  if([28,29,41,43].includes(id))w*=.54+.82*u
  if(serr&&i%2)w*=id===40?.956:.905
  if(lob)w*=1-([.4,.35,.84,.46][[31,24,30,29].indexOf(id)])*(.5+.5*cos((id===30?14:id===29?11:8)*PI*u))
  const bend=L*u*(sin(A)-u*(.245+.22*estres))
  const pliegue=f*f*(.11+.075*sin(4*PI*u+a))+.046*f*sin(4*PI*u)
  return add(p,D,L*u*cos(A),T,f*W*w,y,bend+W*w*pliegue)
 }
 const row=[]
 m.banda(N,2*K+1,(u,_,k,i)=>{
  let f=k/K-1,q=perfil(u,f,i)
  if(!k)row.push([])
  row[i].push(q)
  m.punto(q,k===K?mix(C,V,.46):C,.84+.17*u+.054*f+.061*cos(9*PI*u+2*f))
 },false)
 const mapa=m.limbo(clave)
 if(!mapa&&!m.lod&&!comp){
  const w=W*.024
  m.tallo(row.map(z=>z[K]),w,V,w*.05,4)
  if(id===30||id===29)return
  for(let j=0;j<5;j++)for(let h of [-1,1]){
   const u=2+Math.floor(j*N*.145)
   m.tallo([row[u][K],row[u+1][K+h],row[u+2][K+h*2],row[u+3][K+h*3]],w*.44,V,w*.045,3)
  }
 }
}

function peciolo(b,id,p,a,L,W,E,C,clave){
 if(L<.00016)return
 const {m}=b,D=d(a),compound=[32,33,35].includes(id)
 const n=id===35?4:id===33?3:2
 const k=compound?.68:id===26?.34:id===38?.23:.15
 const axis=tira(compound?2*n+1:3,u=>add(p,D,k*u*L*cos(E),y,L*k*u*(sin(E)+.11*(1-u))))
 const w=L*(id===38?.021:compound?.011:.016)
 const inicioHoja=m.pos.length/3
 m.peciolo(axis,w,mix(C,0xaac96d,.27),w*.49,5)
 if(compound)for(let j=0;j<n;j++)for(let side of [-1,1]){
  const q=axis[2*j+2],ang=a+side*(1.32-j*.072)
  hoja(b,id,q,ang,L*(.24+.052*j/n),W*(.84+.14*j/n),E*.61,C,true,`${clave}.${j}.${side}`)
 }
 hoja(b,id,axis.at(-1),a,L*(1-k),W,E,C,compound,clave)
 m.foliar(inicioHoja,clave)
}

const oroFloral=0xf2bb35
function flor(b,m,p,id,a,U,R,V,C){
 const {r}=b
 const edad=s(U,6.97,8)
 const u=s(U,4.2,5.56)
 if(!u)return
 R*=u
 const abre=s(U,4.89,5.93)*(1-.53*edad)
 const L=m.lod,peque=id===24||id===25||id===38
 const pet=mix(C,id===42?0xf5d795:0xad763d,edad*(id===42?.62:.57))
 // Segmentos curvos en el plano local del receptáculo.
 function paleta(q,az,l,w,theta,curva,c,giro=0,forma=0){
  const pequena=peque||forma===2||id===43||id===39||id===31
  const K=pequena||L===2?1:L?2:forma===1?2:4
  const N=K===1?4:L?6:forma===1?8:13
  m.petalo(N,K*2+1,(x,_,j)=>{
   const f=j/K-1,ang=az+giro*x
   const ancho=Math.pow(max(0,sin(x*PI)),forma===3?.31:.54)*(.46+x*.99)
   let bend=curva*x
   const xa=Math.abs(curva)<.0001?x*cos(theta):(sin(theta+bend)-sin(theta))/curva
   const ya=Math.abs(curva)<.0001?x*sin(theta):(cos(theta)-cos(theta+bend))/curva
   let extra=w*ancho*(f*f*(forma===3?.31:.135)+f*.076*sin(x*5+az))
   const point=add(q,d(ang),l*xa-extra*sin(theta+bend),d(ang+PI/2),f*w*ancho,y,l*ya+extra*cos(theta+bend))
   // En gazania el anillo es pigmento del limbo, no cuerpos esféricos.
   const mancha=s(x,.12,.25)*(1-s(x,.35,.54-.09*f*f))
   const col=forma===1&&id===29?mix(c,0x38162e,mancha):c
   m.punto(point,col,.69+.34*x+.061*f)
  },false)
 }
 const tallo=(p,q,R,c,w=R*.71)=>m.tallo([p,q],R,c,w,5)
 function polen(q,N,radio,l){
  for(let j=0;j<N;j++){
   const a=j*oro,z=add(q,d(a),radio*(.29+.7*(j+1)/N),y,l)
   m.filamento([q,z],l*.027,0xf9ecac)
   m.antera(z,l*.082,l*.135,l*.082,oroFloral,5)
  }
 }
 function centro(q,w,c){m.disco(q,w,.57*w,w,c,8)}
 function embudo(q,H,W,C,start=.22,end=1){
  m.tubo(5,L?8:14,(u,az)=>m.punto(add(q,y,H*u,d(az),W*(start+(end-start)*u**2.6)*(1+.08*sin(5*az))),C,.59+.41*u))
  return add(q,y,H)
 }
 const axis=add(p,y,R*.087)
 tallo(p,axis,R*.091,0x659243)
 m.huevo(axis,R*.132,R*.075,R*.132,0x7ba246,8)
 if(peque){
  let hyd=id===38,N=hyd?35:id===25?22:16
  for(let j=0;j<N;j++){
   const az=j*oro,dist=Math.sqrt((j+.48)/N)
   const q=add(axis,d(az),R*dist*.93,y,R*(.19+(hyd?.88:.32)*(1-dist*dist)))
   tallo(axis,q,R*.017,0x91aa55)
   const co=id===25?mix(0xffea40,pet,s(U+dist*.84,6.16,6.89)):mix(pet,0xfff9cf,r(94+j)*.28)
   const z=add(q,y,R*.106)
   m.filamento([q,z],R*.026,co,R*.04)
   for(let k=0;k<(hyd?4:5);k++)paleta(z,az+k*tau/(hyd?4:5),R*(hyd?.207:.26),R*(hyd?.134:.115),1.48-1.05*abre,-.47*abre,co,0,2)
   if(!L)centro(z,R*.048,hyd?pet:0xfff0b5)
  }
 }else if(id===26){
  for(let j=0;j<5;j++)paleta(axis,a+tau*j/5,R*1.09,R*.64,1.48-.87*abre,-.79*abre,pet,.54,3)
  const tip=add(axis,d(a),R*.74,y,R*.84)
  m.filamento([axis,tip],R*.038,0xd83a36)
  for(let i=0;i<28;i++){
   const q=axis.clone().lerp(tip,.56+.33*i/28)
   const z=add(q,d(i*oro),R*.116,y,.009*u)
   m.filamento([q,z],.00048*u,0xffc154)
   m.antera(z,.0024*u,.0017*u,.0018*u,0xffcb36,6)
  }
  for(let i=0;i<5;i++){
   const q=add(tip,d(i*tau/5),R*.078,y,.005*u)
   m.filamento([tip,q],R*.015,0xdd4754)
   centro(q,R*.046,0xc92537)
  }
 }else if(id===27){
  for(let j=0;j<3;j++){
   const az=a+j*tau/3
   paleta(axis,az,R*1.01,R*.42,1.5-.78*abre,.17,pet,.22)
   const z=add(axis,d(az),R*.192,y,R*.46)
   tallo(axis,z,R*.046,0xf5e9bd)
   for(let k=0;k<5;k++)paleta(z,k*1.257,R*.10,R*.052,.32,-.24,0xfff5df,0,2)
  }
 }else if(id>=28&&id<=31){
  const n=id===31?75:id===29?18:24
  for(let j=0;j<n;j++){
   const f=id===31?j/n:.16*(j%2)
   const az=a+j*oro
   paleta(axis,az,R*(1-.44*f),R*(id===29?.211:.128),1.56-(1.23-f*.76)*abre,(id===31?.18+.6*f:-.39)*abre,pet,.1,1)
  }
  const co=id===28?0x372077:0xffaf13
  const z=add(axis,y,R*.126)
  centro(z,R*.245,co)
  if(!L)for(let i=0;i<25;i++){
   const dist=Math.sqrt(i/25),q=add(z,d(i*oro),R*.221*dist,y,R*.12*Math.sqrt(1-dist*dist))
   m.disco(q,R*.033,R*.058,R*.033,id===28?0x8060db:0xffce36,5)
  }
 }else if(id===32||id===40||id===42){
  const n=id===32?30:id===42?14:19
  for(let j=0;j<n;j++){
   const k=j/n,angulo=1.54-abre*(1.09-.77*k)
   paleta(axis,a+j*oro,R*(1-.41*k),R*(.57-.38*k),angulo,(id===42?-.66:-.47)*abre+.68*k*abre,pet,id===42?.97:.41,3)
  }
  polen(axis,11,R*.24,R*.41)
 }else if(id===33||id===34){
  for(let i=0;i<6;i++){
   const az=i*oro,q=add(axis,d(az),i===0?0:R*1.69,y,R*(i===0?1.36:.43+.46*r(i)))
   tallo(axis,q,R*.049,0x83a747)
   const h=embudo(q,R*.72,R*.193,V&&id===33?0xfaafce:pet)
   for(let j=0;j<5;j++)paleta(h,j*tau/5+i,R,R*(id===34?.28:.36),1.42-abre,-.59*abre,pet,id===34?.87:.06)
   centro(h,R*.127,0xfce77f)
  }
 }else if(id===35){
  let stem=tira(24,k=>add(axis,d(a),R*.25*sin(k*PI),y,-R*1.5*k))
  m.tallo(stem,.002*u,0x729043,.0004*u,5)
  for(let i=1;i<=24;i++){
   const az=i*oro,w=R*(.169-.108*i/24),q=add(stem[i],d(az),w*.92,y,-w*.38)
   tallo(stem[i],q,R*.005,0x92a858)
   paleta(q,az,w,w*.74,-1.44+1.58*abre,.8,mix(pet,0xffffff,.23))
   for(let h of [-1,1])paleta(q,az+h*.69,w*.84,w*.49,-1.44+.54*abre,-.12,pet,0,2)
  }
 }else if(id===36){
  for(let i=0;i<7;i++){
   const az=i*tau/7
   const path=tira(8,k=>add(axis,d(az),R*k*.65,y,R*(.64*k-.27*k*k)))
   m.filamento(path,R*.071,mix(pet,0xd07049,.17),R*.122)
   const q=path.at(-1)
   paleta(q,az,R*.53,R*.21,.62,.55,pet)
   paleta(q,az,R*.47,R*.11,-.63,-.41,pet)
   m.pistilo(q,add(v(),d(az),.94,y,.34).normalize(),.71*R,.013*R)
   for(let j=-2;j<=2;j++){
    const z=add(q,d(az+j*.074),R*.49,y,R*(.18+.09*j))
    m.filamento([q,z],R*.011,0xfbe499)
    m.antera(z,R*.038,R*.052,R*.028,0xb96724,6)
   }
  }
 }else if(id===37){
  for(let i=0;i<5;i++)paleta(axis,i*tau/5+a,R*(i<2?1:.83),R*.56,1.45-abre*1.31,-.19,pet,0,3)
  const spur=tira(10,k=>add(axis,d(a+PI),R*(.38*k+.44*k*k),y,-R*.59*sin(2*k)))
  m.tallo(spur,.00181*u,pet,.0002*u,6)
  centro(axis,R*.18,0xfffce6)
 }else if(id===39){
  const q=add(axis,y,-R*.55)
  m.filamento([axis,q],R*.153,pet,R*.193)
  const purp=V?0xfff8fa:0x6323b6
  for(let i=0;i<4;i++){
   paleta(q,i*PI*.5,R*.83,R*.163,-1.54+abre*.98,1.3*abre,pet)
   paleta(q,i*PI*.5+.68,R*.68,R*.318,-1.51+.32*abre,.22,purp)
  }
  m.pistilo(q,v(0,-1,0),R*1.22,R*.029,1,0xffe7c8)
  for(let i=0;i<8;i++){
   const z=add(q,d(i*tau/8),R*.224,y,-R*(i%2?.87:1))
   m.filamento([q,z],R*.018,pet)
   m.antera(z,R*.043,R*.061,R*.035,0xc73256,6)
  }
 }else{
  const n=id===43?8:3
  for(let i=0;i<n;i++){
   const az=i*oro,q=add(axis,d(az),i===0?0:R*(n===8?1.56:.99),y,R*(i===0?1.46:.23))
   tallo(axis,q,R*.058,0x6f9e48)
   const h=embudo(q,R*.76,R*.55,pet)
   centro(h,R*.548,pet)
   for(let j=0;j<5;j++)paleta(h,az+j*tau/5,R*.93,R*.49,1.35-.56*abre,-.71*abre,pet,.12)
   polen(h,id===43?10:5,R*.31,R*.62)
   m.pistilo(h,y,R*.78,R*.024)
   if(!L)for(let j=0;j<9;j++){
    const k=.16+r(41+j)*.24,z=add(h,d(az),R*k,d(az+PI/2),R*(r(j)-.5)*.26,y,R*.28*Math.sqrt(1-k*k/.3))
    centro(z,R*.038,0x9c294f)
   }
  }
 }
}

// La rama nueva sale de la misma coordenada del nudo que su hoja axilar.
// Los tramos existentes se conservan mientras avanza la guía.
export function modelar(b){
 const {m,t,e,parte,r,variante:V,color:C,estres}=b,id=+e.clave.slice(1)
 const [H,A,N,L,W,R]=e.porte,[cut,diam]=e.mm
 const verde=e.verde
 const g=s(t,1.6,5.1),par=[24,25,33,34,36,38,39,42].includes(id)
 const guia=[27,33,34,35,36].includes(id),leña=!([24,28,29,30,31,37,39].includes(id))
 const base=v(),ra=diam*.0005*(1+g*(leña?1.42:.44)),alt=cut*.001
 const tone=id===39?0x983f34:leña?0x82603b:0x769940
 const eje=tira(5,x=>add(base,y,x*alt,d(1.2),.041*alt*x*x))
 m.tallo(eje,ra,tone,ra*.81,10)
 m.huevo(base,ra*1.07,ra*.78,ra*1.07,tone,10)
 for(let h=2;h<=4;h++){
  const q=eje[h],a=par?h*PI/2:h*oro
  m.huevo(q,ra,ra*.8,ra,0x79944a,8)
  for(let z=0;z<(par?2:1);z++){
   peciolo(b,id,q,a+z*PI,.00067*L,.00069*W,.32+.12*h,verde,'b'+h+'.'+z)
  }
 }
 const nudos=[]
 let p=eje.at(-1)
 const K=guia?10:id===29?4:7
 const htotal=(H-cut)*.001*(V?.96:1)
 nudos.push(p)
 for(let j=0;j<K;j++){
  const u=s(b.poda?.cortes.a?.edad??t,1.03+2.57*j/K,2.63+2.27*j/K)
  const a=guia?j*.96:j*oro
  const dist=htotal*u/K
  const q=add(p,d(a),dist*(guia?.39:.147),y,dist*(id===29?.12:.94)-dist*.13*estres)
  nudos.push(q)
  const corte=b.poda?.cortes.a
  if(u&&(!corte||j/K<corte.u)){
   m.tallo([p,q],ra*u*(.84-.49*j/K),mix(0x669644,tone,g*.81),ra*u*(.84-.49*(j+1)/K))
   m.huevo(q,ra*.59*u,ra*.71*u,ra*.59*u,0x678540,7)
   if(id!==29)for(let f=0;f<(par?2:1);f++){
    const dir=(par?PI/2:oro)*j+f*PI
    peciolo(b,id,q,dir,L*u*.001,W*u*.001,.28+j/K*.34,verde,'t'+j+'.'+f)
   }
   if([27,32].includes(id)){
    const sp=add(q,d(a+.99),.006*u,y,-.003*u)
    m.tallo([q,sp,add(sp,d(a+.99),.002*u,y,-.004*u)],.00198*u,0x955433,.00012,6)
   }
  }
  p=q
 }
 const tope=guiar(b,'a',nudos,.7,ra*.82)
 if(tope<1){
  const j=Math.round(b.poda.cortes.a.u*K)
  m.tallo([nudos[j],nudos[j].clone().lerp(nudos[j+1],.019*K)],ra*(.84-.49*j/K),tone,ra*(.84-.49*j/K))
 }
 const count=id===29?19:N
 for(let i=0;i<count;i++){
  const az=i*oro+.8
  const k=(id===29?0:1+Math.floor((K-1)*(i%N)/N))
  if(k/K>tope)continue
  const B=nudos[k]
  const birth=id===29?1.1+.094*i:1.49+k*2.1/K
  const u=s(t,birth,birth+1.64)
  if(!u)continue
  const l=L*u*.001,w=W*u*.001
  const c=mix(verde,0xc6d456,.14*r(i)+.21*(1-u))
  if(id===29)peciolo(b,id,B,az,l,w,.32+.38*r(41+i),c,'r'+i)
  if(i>=N)continue
  const span=A*u*.001*(.69+.31*r(i+49))*(b.poda?.ancho||1)
  const altura=id===29?H*.00084*u:htotal*u*(1-k/K)*(.43+.56*r(i+19))
  const arc=id===24?-.37:id===39?.49:id===35?.46:guia?.19:.021
  const axil=(par?PI/2:oro)*(k-1)
  const delta=id===29?0:Math.atan2(sin(axil-az),cos(axil-az))
  const dir=az+(par&&Math.abs(delta)>PI/2?delta-Math.sign(delta)*PI:delta)
  const path=tira(8,f=>add(B,d(dir),span*f*.18,d(az),span*f*.82,d(az+PI*.5),span*.12*sin(PI*f),y,altura*f+span*(arc*sin(PI*f)-.32*estres*f*f)))
  const stop=path.at(-1)
  const thick=ra*u*(id===37?.73:.46)
  const fin=guiar(b,'r'+i,path,az,thick)
  if(!fin)continue
  m.tallo(hasta(path,fin),thick,mix(tone,0x80aa48,.43),thick*.43,7)
  if(id!==29){
   let pares=[33,35,38].includes(id)?[3,6]:[2,4,6]
   if(id===43||id===41)pares=[3,5,6,7]
   for(let j of pares){
    if(j/8>fin)continue
    let node=path[j],q=s(t,birth+j*.135,birth+j*.135+.96)
    if(!q)continue
    const num=id===39&&j===4?3:par?2:1
    const ang=az+(j%4===0?.53:1.42)*(j===4?-1:1)
    m.huevo(node,thick*.81,thick*.73,thick*.81,tone,6)
    for(let f=0;f<num;f++){
     peciolo(b,id,node,ang+f*tau/num,l*.78*q,w*.81*q,.26+.17*r(i+j),c,'h'+i+'.'+j+'.'+f)
    }
   }
  }
  // Pedúnculos axilares o terminales, cada uno arranca en el eje vivo.
  for(let h=0;h<(id===39||id===27?3:1);h++){
   if((id===39?6-h*2:8-h*2)/8>fin)continue
   const cepa=path[id===39?6-h*2:8-h*2]
   const a=az+2.21*h
   const P=s(t,3.9+.18*h,5.06+.19*h)
   if(!P)continue
   const length=P*(id===39?.042:id===35?.06:id===29?.014:id===34?.025:.037)
   const corte=i===0&&h===0
   const M=corte?parte:m
   const pt=tira(5,f=>add(cepa,d(a),length*.55*f,y,length*(id===39?.24*sin(PI*f)-f:f)))
   M.tallo(pt,u*P*min(.002,thick*.73),id===39?0xc13456:0x709842,u*P*.00081)
   if(corte)b.ancla=pt[2]
   flor(b,M,pt.at(-1),id,a,t-.35*i/N-.21*h,R*.001*(V?1.06:1),V,C)
  }
 }
}
