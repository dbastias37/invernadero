import {v,y,offset as pt,polar as D,curva as g,tinta as mix,sin,cos,PI,tau,min,max} from './malla.js'
import {oro,tira} from './organos.js'
// Largo, semiancho y semiespesor en mm. Los dos últimos valores miden el
// eje y el número de nudos para tallos o de láminas para las rosetas.
const datos=[
 [37,8,5,144,13],[7,2.6,2,52,14],[88,37,4,321,7],[68,31,5,174,6],
 [62,14,6,205,7],[134,41,5,370,7],[102,42,7,266,6],[38,18,8,121,5],
 [75,9,9,295,7],[42,4,4,158,6],[34,13,3,183,7],[23,2,2,107,9],
 [395,39,14,45,16],[334,25,9,275,18],[144,24,10,45,15],[104,15,8,22,29],
 [785,49,15,138,34],[1090,108,31,190,22],[616,103,14,385,23],[168,21,14,46,43]
]
const seno=u=>max(0,sin(PI*u))
function grano(b){
 const {m,t}=b,k=1-g(t,1.48,2.09)
 if(!k)return
 const o=v(0,.000235*k,0),ap=g(t,.2,1.3)
 for(const s of [-1,1])m.banda(22,34,(u,a)=>{
  const h=seno(u),x=cos(PI*u),w=cos(a),z=sin(a)
  const ranura=g(h,.63,1)*g(-w,.38,1)
  const rr=1+.047*cos(17*a+sin(26*u))+.03*sin(49*u+a)
  const p=pt(o,v(.00035*x,.000315*h*w*rr+.00011*ranura,.000176*h*(.5*z+.5*s)*rr+s*ap*.000073*ranura),k)
  m.punto(p,ranura>.56?0x836950:0x342a28,rr**4)
 })
 m.huevo(v(0,.000105*k,0),.000062*k,.000111*k,.000094*k,0xdbc18c,12)
 const u=g(t,.9,1.91)
 if(u){
  const q=v(0,.009*u,0)
  m.tallo([v(),q],.00047*u,0xa57d49,.00035*u)
  for(let s of [-1,1]){
   const w=.0031*u*(1-g(t,2.4,3.3))
   if(w)m.huevo(pt(q,D(.6),s*w*.87,y,.19*w),w,.3*w,.37*w,0x8dbe5e,12,null,[D(.6),y,D(.6+PI/2)])
  }
 }
}
export function modelar(b){
 const {e,t,variante:V,r,m,parte,color,estres}=b,n=+e.clave.slice(1),ro=n>=34,ag=n>=38,tr=n>=30&&n<=33,F=V?e.corola2:e.corola
 const [len,width,depth,H,N]=datos[n-22]
 const nuevo=g(t,1.18,5.56),fl=g(t,4.37,5.97),fin=g(t,7,8)
 const tono=n===33?0x9e5141:n===30?0x989356:0x73904c
 const mort=ag?fin:.12*fin
 const lod=m.lod
 function hoja(M,p,a,ang,size,curva,toma,mini,id){
  if(size<.00005)return
  const L=size*len*.001*(V?1.05:1),W=size*width*.001*(V?.92:1),T=size*depth*.001*(1-.27*estres)
  const A=D(a),B=D(a+PI*.5),b0=ang-.19*estres-.48*mort,b1=curva-.19*estres
  const compact=mini||n===23||n===31||n===33
  const U=compact?[8,6,4][lod]:[22,14,9][lod],K=compact?[8,6,5][lod]:[14,10,8][lod]
  const C=mix(mix(color,0xd4d283,.091*r(91+a)),0x9c7242,.7*mort+.21*estres)
  function geom(u,f,draw=false){
   let x=cos(f),z=sin(f),s=seno(u),rb=s**.62,q=0
   if(ro)rb=(.95+.18*sin(PI*u))*(1-u**(n===41?4:1.8))**.79*(.5+.5*g(u,0,.16))
   if(n===40)rb=s**.67*(.55+.89*u)
   if(n===22||n===25||n===26||n===28||n===29)rb=s**.46*(.31+.98*u)
   if(n===23)rb=s**.39
   if(n===24||n===25)rb*=1+.074*sin(u*PI*(n===24?18:10))*g(u,.18,.47)
   if(n===27)rb=s**.38*(1.39-1.31*u)*(.96+.09*cos(u*PI*18))
   if(n===30||n===31)rb=s**.27*(.92+.16*u)
   if(n===32){rb=s**.68*(1.55-1.15*u);q=-.12*g(u,.0,.17)*(1-g(u,.22,.51))*x*x}
   if(n===33)rb=s**.25
   if(n===30||n===36||n===41)z=z>0?.36*z:z*(1-.53*Math.abs(x))
   let h=(ro?.39:n===30?.24:.08)*x*x*rb*W+z*rb*T
   let angle=b0+u*b1,du=Math.abs(b1)>.001?(sin(angle)-sin(b0))/b1:u*cos(b0),dv=Math.abs(b1)>.001?(cos(b0)-cos(angle))/b1:u*sin(b0)
   const point=pt(p,A,L*(du+q)-h*sin(angle),B,W*rb*x,y,L*dv+h*cos(angle))
   if(draw){
    const edge=Math.abs(x),dist=Math.abs(u-.7)
    let c=C
    if(n===22||n===28)c=mix(c,n===22?0xbd5422:0xbb4542,g(edge,.88,1)*g(u,.18,.74))
    if(n===26&&u>.45&&edge>.78&&sin(35*u+a*.12)>.03)c=0x623631
    if(n===27&&z<0&&cos(31*u+f*4)>.45)c=0x795560
    if(n===36&&((sin(u*42+3*x)>.3&&cos(67*u-8*x)>.04)||edge>.99))c=0xeee8cd
    if(n===37&&cos(40*u+sin(13*f))>.72&&sin(11*f)>.05)c=0xdde9c5
    if(n===39&&V&&edge>.84)c=0xf5da72
    if(n===41&&edge>.98)c=0xf9edd0
    if(n===32||n===25||n===24)c=mix(c,0xb7d787,.39*g(z,.89,1))
    M.punto(point,c,.74+.17*u+.13*max(0,z))
   }
   return point
  }
  M.banda(U,K,(u,f)=>geom(u,f,true))
  M.limbo(id,'carnosa',min(1,size))
  // Las espinas, propágulos y marcas nacen en la sección real de la malla.
  const borde=(i,s)=>geom(i/U,s>0?0:2*PI*Math.floor(K/2)/K)
  if(mini)return
  if(ro&&![40,41].includes(n)&&lod<2){
   for(let side of [-1,1])for(let i=3;i<U-1;i+=n===36||lod?3:2){
    const o=borde(i,side),w=W*(n===36?.04:ag?.095:.11)*(1-.53*i/U)
    M.tallo([o,pt(o,B,w*side,A,w*(ag?-.55:.25),y,w*.68)],w*.46,n===39?0x54311e:n===38?0x80533a:0xe4e8c6,w*.02,4)
   }
  }
  if(n===41&&!lod)for(let side of [-1,1]){
   const raya=tira(9,u=>geom(.12+.69*u,Math.acos(side*(.98-.78*u))))
   M.tallo(raya,W*.039,0xf5eed5,W*.012,3)
  }
  if(n===37||ag&&n!==40){
   const q=geom(1,0),l=L*(n===37?.14:n===41?.085:.044),j=b0+b1
   M.tallo([q,pt(q,A,l*.5*cos(j),y,l*.5*sin(j)),pt(q,A,l*cos(j),y,l*(sin(j)+.18))],T*(n===37?.07:.29),n===37?0xf5e6c7:0x392827,.00002,6)
  }
  if(n===26||n===29){
   if(!lod)for(let i=1;i<26;i++){
    const u=1+(i*19)%(U-1),o=borde(u,i%2?1:-1)
    M.tallo([o,pt(o,y,T*.22,B,(i%2?1:-1)*T*.116)],T*.023,0xf2e9d3,.00001,3)
   }
   if(n===29)for(let i=-2;i<=2;i++){
    let p0=geom(1-1/U,PI*(.5-.19*i)),j=b0+b1
    M.tallo([p0,pt(p0,A,L*.084*cos(j),B,.15*W*i,y,L*.094*sin(j)+.23*T)],T*.237,0x904730,T*.015,6)
   }
  }
  if(n===27){
   const prop=g(t,3.2,5.97)*g(L,.042,.091)
   if(prop)for(let s of [-1,1])for(let i=0;i<5;i++){
    const o=borde(Math.round(U*(.23+.11*i)),s),q=pt(o,y,prop*.003),f=toma&&s===1&&i===2?parte:M
    if(f===parte)b.ancla=q
    f.tallo([o,q],prop*.00073,0x729064,.00054*prop,4)
    for(let z=0;z<3;z++)hoja(f,q,a+z*oro,.84,.036*prop,.18,false,true,`${id}.${s}.${i}.${z}`)
   }
  }
 }
 function flor(M,o,a,w,abre){
  if(w<.00005)return
  const tono=mix(F,0xa56c45,fin*.7),K=n===25?4:tr&&n!==33?(lod?18:35):5
  if(n>=26&&n<=29){
   const dir=D(a),Z=D(a+PI/2)
   M.tubo(7,lod?9:16,(u,f)=>{
    let b=(.09+.22*seno(u)+.29*abre*u**6)*w
    M.punto(pt(o,dir,.52*w*u+b*cos(f),y,-w*u+b*.49*cos(f)+.06*w*cos(f*(n===27?4:5))*u**5,Z,b*sin(f)),mix(tono,0x813735,u*.45))
   })
   return
  }
  const bud=1-.79*abre
  M.huevo(o,w*.31*bud,w*.48*bud,w*.31*bud,0x85974c,7)
  for(let j=0;j<K;j++){
   const angle=a+tau*j/K,dir=D(angle),nor=D(angle+PI/2)
   const A=1.48-(n===33?.94:1.21)*abre+.12*sin(j*12)
   const W=w*(tr&&n!==33?.084:n===33?.58:n===25?.475:.218)
   M.petalo(lod?3:5,3,(u,_,k)=>{
    const s=k-1,b=seno(u)**(n===33?.4:.61),h=.18*s*s*b*W
    M.punto(pt(o,dir,u*w*cos(A),y,u*w*sin(A)+h,nor,s*b*W),mix(tono,0xffefd6,.23*(1-u)),.83+.17*u)
   },false)
  }
  M.disco(pt(o,y,w*.1),w*.235,w*.175,w*.235,n===24?0x9b404c:0xf8c642,8)
  if(!lod)for(let i=0;i<7;i++){
   const q=pt(o,D(i*2.4),w*.21,y,w*(.29+.09*sin(i)))
   M.filamento([o,q],w*.019,0xf6c668,w*.013,3)
   M.antera(q,w*.048,w*.047,w*.048,0xfcc354,4)
  }
 }
 function grupo(M,o,a,G){
  if(G<.005)return
  const ti=G*g(t,4.48,5.58)
  if(!ti)return
  if(tr||n===23){
   const w=ti*(n===30?.027:n===31?.019:n===32?.009:n===23?.006:.022)
   const q=pt(o,y,w*.72)
   M.tallo([o,q],.088*w,0x859052,.047*w)
   flor(M,q,a,w,.96*fl)
   return
  }
  const z=n===24?.043:n===25?.028:n===22?.019:n===26||n===29?.034:.051
  const h=n===28?.157:n===27?.124:n===22?.023:.066
  const q=pt(o,y,h*ti)
  M.tallo([o,q],z*.074*ti,tono,z*.041*ti)
  const N=n===24?32:n===25?13:n===22?8:7
  for(let j=0;j<N;j++){
   let rad=Math.sqrt((j+.5)/N),u=g(t,4.73+rad*.42,5.62+rad*.44)
   if(!u)continue
   const A=a+j*oro,q1=pt(q,D(A),rad*z*ti*u,y,z*ti*u*(.41-.28*rad*rad))
   M.tallo([q,q1],z*.023*ti,0x80954d,z*.015*ti,4)
   flor(M,q1,A,z*(n===25?.32:n===22?.35:n===24?.19:.38)*ti*u,u*fl)
  }
 }
 function espiga(M,p,esc){
  const u=g(t,4.59,6.05)
  if(!u||esc<.001)return
  const h=esc*([.59,.64,.335,.285,3.42,4.19,1.79,1.17][n-34])*u
  const inclina=n===40,ram=n===38||n===39,c=ag?0xa3aa61:0x8ca051
  const top=s=>inclina?pt(p,D(.28),h*.86*(s-.46*sin(PI*s)*.59),y,h*.71*sin(s*2.27)):pt(p,D(.9),h*.042*s*s,y,h*s)
  const L=inclina?40:28
  const arr=tira(L,top)
  M.tallo(arr,h*(inclina?.016:.011),c,h*.0035,8)
  for(let j=ram?13:inclina?11:16;j<=L;j++){
   let a=oro*j,x=j/L,R=h*(ram?.107:inclina?.042:.055)*(1-.69*x**3)
   if(ram&&j%2)continue
   const o=arr[j],q=ram?pt(o,D(a),R,y,R*.28):o
   if(ram)M.tallo([o,q],h*.006,c,h*.003,5)
   const num=ram?12:inclina?5:3
   for(let k=0;k<num;k++){
    const A=ram?k*oro:a+tau*k/num,d=D(A),W=D(A+PI/2)
    const p0=ram?pt(q,d,R*k*.48/num,y,R*.29):q
    if(ram)M.tallo([q,p0],R*.024,c,R*.013,4)
    const prog=g(t,5+.7*x,5.79+.49*x)
    const finFlor=g(t,6.49+x*.55,7.68+x*.26),ton=mix(F,0x9d8145,finFlor)
    const l=R*(ram?.35:1.15)*(1-.59*finFlor),an=l*(ram?.19:.164)
    const aba=ag?.57:(.91-1.44*prog)
    const E=pt(v(),d,cos(aba),y,sin(aba)),S=pt(v(),d,-sin(aba),y,cos(aba))
    M.tubo(lod?3:5,lod?5:8,(s,f)=>{
     const r=an*(.31+.65*seno(s)+.67*prog*s**5)
     M.punto(pt(p0,E,l*s,W,r*sin(f),S,r*cos(f)),mix(c,ton,g(s,0,.52)))
    })
    if(!lod&&prog&&ag&&!inclina)for(let j=0;j<3;j++)M.tallo([pt(p0,E,l*.72),pt(p0,E,l*(.85+.45*prog),W,an*(j-1))],an*.088,0xf9ca46,an*.048,3)
   }
  }
 }
 if(ro){
  const ini=e.mm[0]/(1.73*len),esc=ini+(1-ini)*nuevo
  function corona(M,o,scale,hijo=-1){
   const mini=hijo>=0
   const count=mini?min(N,10):N
   const h=scale*len*.000105
   const eje=u=>pt(o,y,h*u)
   M.tallo([o,eje(1)],scale*width*.00091,0x788755,scale*width*.00037)
   for(let j=0;j<count;j++){
    let a=(n===36?tau/3:oro)*j+.4
    const u=j/(count-1),base=mini?1:j<5?1:g(t,1+(j-4)/count*3.49,2.11+(j-4)/count*3.49)
    if(!base)continue
    const prog=min(1,j/max(4,(count-1)*g(t,.99,5.03)))
    const angle=(n===38?.51:n===36?.61:n===41?.19:n===35?.49:.36)+prog*(n===36?.88:n===41?1.29:1.17)
    const curva=(n===39?-1:n===35?-1.19:n===40?-.64:n===38?-.36:n===34?-.55:-.13)*(1-prog)
    const inicioHoja=M.pos.length/3
    hoja(M,eje(u),a,angle,scale*base*(.9+.15*r(j))*(1-.47*prog**4),curva,false,mini,`r${hijo}.${j}`)
    if(!mini)M.foliar(inicioHoja,'r'+j)
   }
   if(!mini)espiga(M,eje(1),scale)
  }
  const h=(n===35||n===40?H*.001:len*.000028)*esc
  const main=u=>pt(v(),y,h*u,D(.3),h*.108*u)
  m.tallo([v(),main(1)],esc*width*.00089,0x90815a,esc*width*.00069,10)
  corona(m,main(1),esc)
  const off=g(t,3.01,6.5)
  if(off){
   for(let j=0;j<(n===35?3:1);j++){
    const M=j?m:parte,a=j*oro+1.36,o=main(n===35?.42:.07)
    const q=pt(o,D(a),off*len*(n===35?.00084:.00063),y,off*(n===35?.109:.000084*len))
    const p=pt(o,D(a),off*len*.00041,y,off*(n===35?.047:.000017*len))
    M.tallo([o,p,q],width*.00054*off,0x8e9063,width*.00032*off)
    corona(M,q,off*(n===35?.65:.34),j)
    if(!j)b.ancla=p
   }
  }
  return
 }
 if(n===33){grano(b);if(t<=1.4)return}
 const centro=n===33?v(0,.009*g(t,.9,1.91),0):v()
 const num=n===27?1:n===23?11:n===33||n===31?9:tr?6:n===22?4:3
 for(let j=0;j<num;j++){
  const G=j?g(t,2.04+.13*j,4.37+.12*j):n===33?g(t,1.4,4.5):.31+.69*nuevo
  if(!G)continue
  const az=j*oro+.79+(V?.24:0),h=H*.001*G*(j?.61+.35*r(j):1)
  const E=tr||n===23?h*.98:h*(j?.54:.13),Z=tr?h*(n===30?.095:n===31?.38:.22):n===23?h*.44:h
  const ini=j?centro.clone().lerp(b.nudo,.18+.74*r(j+112)):centro
  const path=tira(N,u=>pt(ini,D(az),E*u,y,Z*(tr?u*u:u)+h*.038*sin(PI*u),D(az+PI/2),.058*h*sin(tau*u)))
  if(!j)b.nudo=path[1]
  const M=j===1&&n!==27?parte:m
  if(M===parte)b.ancla=path[1]
  const w=G*(n===23?.0014:n===33?.0017:n===31||n===32?.0024:.0044)
  M.tallo(path,w,tono,w*.59,7)
  const dos=n!==22&&n!==23&&n!==33
  for(let i=1;i<=N;i++){
   const P=path[i],u=i/N,B=j?g(t,2.27+u*1.56+j*.11,3.61+u*1.56+j*.11):n!==33&&i<=3?1:g(t,1.14+2.15*u,2.67+2.45*u)
   if(!B)continue
   const tam=B*(.31+.69*nuevo)*(1-.39*u**4)*(.91+.16*r(i+j*N))*(j?.79:1)
   const angle=(tr?.46:n===23?.94:.24)+.41*u
   for(let side=0;side<(dos?2:n===33?3:1);side++){
    const a=az+(n===33?i*oro+side*tau/3:tr?(side?1:-1)*1.12:dos?i*PI/2+side*PI:i*oro)
    let p0=n===33?P.clone().lerp(path[i-1],side*.30):P
    if([24,25,27,32].includes(n)){
     p0=pt(P,D(a),tam*len*.000153,y,tam*len*.00006)
     M.tallo([P,p0],min(w*.69,width*tam*.00019),0x7e9954,w*.42,5)
    }
    const inicioHoja=M.pos.length/3,inicioParte=b.parte.pos.length/3
    hoja(M,p0,a,angle,tam,n===30?.21:n===27?-.61:.12,!j&&i===3&&!side,false,`h${j}.${i}.${side}`)
    M.foliar(inicioHoja,'h'+j+'.'+i+'.'+side)
    if(M!==b.parte)b.parte.foliar(inicioParte,'h'+j+'.'+i+'.'+side)
    if(n===32&&i===N-2&&side===1)grupo(M,P,a,G)
   }
  }
  if(n!==32&&(!j||n!==24))grupo(M,path[N],az,G)
 }
}
