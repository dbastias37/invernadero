// Melisa y frutales del huerto. Las medidas del perfil están en mm.
// El eje de cada ramilla sirve también de soporte interpolado a sus órganos.
import {Malla,v,y,offset,polar,sin,cos,PI,tau,abs,min,max,tinta,curva} from './malla.js'
import {pedicelo} from './pedicelo.js'
import {eje,tira,oro} from './organos.js'
const nivel=(m,a,b,c)=>[a,b,c][m.lod]
function rama(m,n,fn,w,c,f=.29,caras=7,perfil){
 const tr=eje(n,fn)
 m.tallo(tr.path,w,c,w*f,caras,perfil)
 return tr
}
const corteza=0x715039, tallo=0x6a863a
function hoja(b,m,p,a,h,g,id){
 if(g<.003)return
 const {k,estres,t,variante:alt}=b
 const inicioHoja=m.pos.length/3,clave='h'+id+'.'+Math.round(a*1e5)
 const [,,,l,w,,,verde]=b.e.perfil
 const mel=k===60,vid=k===95,higo=k===92,palma=vid||higo
 const uva=vid||k===100,plegada=mel||k===98
 const caduco=uva||k<=93&&!mel
 const largo=l*g*.001,ancho=w*g*.001*(k===94?1.19:1),pec=largo*(k===100?.52:palma?.39:mel?.28:k===98?.094:.16)
 const d=polar(a),n=polar(a+PI/2)
 const w0=min(.0021,ancho*(k===94||k===93?.097:.055))
 const nuevo=k===99?0xba663b:0xa1b954
 const C=tinta(tinta(verde,nuevo,.057+.88*curva(1-g,0,.6)),k===91?0xd95524:0xc9a447,caduco?curva(t,6.93+.28*b.r(id),7.6):0)
 const vena=tinta(C,0xdac377,.38)
 const o=offset(p,d,pec*cos(h),y,pec*sin(h))
 m.peciolo([p,o],w0,k===100||vid?0xa35b3c:vena,w0*.77,5)
 const E=h-.22-estres*.46,F=(k===99||k===98?.62:mel?.32:.35)+estres*.32
 if(palma){
  // Los lóbulos y sus nervios comparten un solo limbo de base hendida.
  const N=nivel(m,60,24,16),K=nivel(m,5,3,2)
  const pt=(u,z)=>{
   const ang=z*2.52
   const lobo=(.5+.5*cos(5*ang))**.48
   const corte=(higo?.52:.73)+(higo?.48:.27)*lobo
   const borde=vid?1+.051*cos(30*PI*z):1+.021*cos(15*PI*z)
   const r=u*largo*corte*(.66+.34*cos(ang))*borde
   const alza=E-F*u*.51
   return offset(o,d,r*cos(ang)*cos(alza),n,r*sin(ang)*1.07,y,r*(sin(alza)+.10*abs(sin(ang))+.035*sin(8*ang)))
  }
  m.banda(K,N+1,(u,_,j)=>m.punto(pt(u,2*j/N-1),C,.78+.19*u+.06*sin(j*PI*10/N)),false)
  if(!m.limbo(clave,'abanico',min(1,g))&&m.lod<2)for(let j=-2;j<=2;j++)m.tallo(tira(K,u=>pt(u,j*(j===-2||j===2?.86:1)*.5)),w0*.57,vena,w0*.06,4)
  m.foliar(inicioHoja,clave)
  return
 }
 const N=nivel(m,k===98?18:plegada?24:k===100?20:10,8,5),K=nivel(m,plegada?3:2,1,1)
 const pt=(u,z)=>{
  const edge=abs(z),s=max(0,sin(u*PI)),A=E-F*u*.5
  const lat=s**(k===100?.53:.73)*(mel||k===100?1.34-.8*u:k===98?.66+.65*u:k===99?1.19-.37*u:1)
  const tooth=!m.lod&&(plegada||k===100)?cos(N*PI*u)*edge**3:0
  const x=largo*u-(mel||k===100?.35:0)*lat*edge**2*ancho*(1-u)**2
  const onda=plegada?.078*sin(16*PI*u-2.6*edge):.027*sin(9*PI*u+id)
  return offset(o,d,x*cos(A),n,ancho*z*lat*(1-.057*tooth),y,x*sin(A)+ancho*lat*(.07*z*sin(a)+onda+edge*edge*(k===94?.29:mel?-.16:.13)))
 }
 m.banda(N,2*K+1,(u,_,j)=>{
  const z=j/K-1
  const base=mel&&alt&&abs(z)>.82?0xe1cf57:k===94&&abs(z)>.91?0x9ba58e:z===0?tinta(C,vena,.58):C
  m.punto(pt(u,z),base,.76+.20*u+.04*z)
 },false)
 if(!m.limbo(clave,'plana',min(1,g))&&!m.lod&&(plegada||k===100||id%4===0)){
  const nervio=rama(m,N,u=>pt(u,0),w0*.53,vena,.07,4)
  if(plegada||id%3===0)for(let i=1;i<=(mel?5:plegada?7:4);i++)for(let sg of [-1,1]){
   const x=i*(mel?.14:plegada?.11:.17)
   m.tallo([nervio(x),pt(x+.066,sg*.54),pt(x+.14,sg*.94)],w0*.21,vena,w0*.02,3)
  }
 }
 m.foliar(inicioHoja,clave)
}
function flor(b,m,p,a,s){
 const {k}=b
 if(s<.01||k===92)return
 const gr=k===93,ki=k===100,tiny=k===94||k===95||k===96||k===99
 const R=s*(ki?.024:gr?.022:tiny?.0033:k===97?.026:k===98?.008:.011)
 const N=k===97?3:k===94||k===91?4:gr||ki||k===96?6:5
 const C=gr?0xe6421f:k===97?0xb9bc70:k===96||k===95?0xccd578:k===99?0xf1be9c:0xfff3d7
 const A=k===97?-1.28:gr?.44:ki?-.22:.26
 for(let j=0;j<N;j++){
  const z=a+tau*j/N,d=polar(z),n=polar(z+PI/2)
  const K=tiny?1:m.lod?2:gr?4:3
  m.petalo(tiny||m.lod?3:6,2*K+1,(u,_,i)=>{
   const f=(i/K-1),Q=R*sin(PI*u)**.63*(.58+.6*u)*(k===97?.22:.49)
   const h=A+(1-s)*.65+.17*u
   m.punto(offset(p,d,R*u*cos(h),n,f*Q,y,R*u*sin(h)+Q*(f*f*.26+(gr?.19*sin(12*f+u):0))),C,.69+.32*u)
  },false)
 }
 if(tiny||k===97||k===98&&m.lod){m.disco(p,R*.31,R*.41,R*.31,0xe9c447,5);return}
 if(gr||k===98)m.pistilo(p,y,R*.54,R*.041,k===98?5:1)
 const n=m.lod?6:ki?21:gr?22:k===98?5:7
 for(let j=0;j<n;j++){
  const ang=j*oro+a
  const q=offset(p,polar(ang),R*(.29+.14*sin(j)),y,R*(.24+.13*cos(j*2)))
  m.filamento([p,q],R*.022,0xffd77b,R*.016,3)
  m.antera(q,R*.052,R*.064,R*.036,0xdca335,4)
  if(ki)m.filamento([p,offset(p,polar(ang),R*.20,y,.45*R)],R*.034,0xfff8e5,R*.026,4)
 }
}
function fruta(b,m,q,a,u,mad,id){
 const {k,e,color,variante:alt}=b
 if(u<.001)return
 const [,,,,,w,h]=e.perfil
 const R=w*.001*u*(k===91&&alt?.82:1)
 const H=h*.001*u*(k===91&&alt?1.38:k===100&&alt?.79:k===96&&alt?1.13:1)
 const small=k===94||k===95||k===98,gr=k===93,ch=k===97
 const N=small?nivel(m,8,6,4):ch?nivel(m,32,18,9):nivel(m,16,10,7)
 const W=small?nivel(m,10,8,4):ch?nivel(m,48,24,12):nivel(m,24,16,9)
 const piel=tinta(0x7ea337,color,mad)
 const D=polar(a)
 const punto=(s,z)=>{
  const Y=cos(PI*s),X=sin(PI*s)
  let r=X,des=0,A=0
  if(k===91){r*=1+.039*cos(z*4);A=.088*(Y**7-1)}
  if(k===92)r*=1-.37*Y+.11*cos(PI*Y+.75)
  if(gr)r*=1+.039*cos(z*6)
  if(k===96)r*=(1-.38*Y)*(1+(alt?.008:.026)*sin(z*11+5*Y)*cos(Y*33))
  if(ch){
   const placa=sin(PI*8*s)**2*sin(6*z+PI*.5*Math.floor(8*s))**2
   r*=(1+.27*Y)*(1+placa*(alt?.127:.065))
  }
  if(k===98)r*=1-.2*Y
  if(k===99){des=(1-Y)*.12+.28*X*X;r*=1+.12*Y+.18*cos(z-a)*Y}
  if(k===100)r=r**.74
  return offset(q,y,-H*(1-Y+A),polar(z),R*r,D,R*des)
 }
 m.banda(N,W,(s,z)=>{
  let C=piel
  if(k===99||gr&&alt)C=tinta(piel,0xc13321,mad*(alt?.32:.82)*curva(cos(z-a)-s*.51,-.44,.69))
  if(ch)C=tinta(piel,0x385526,.44*(1-sin(PI*8*s)**2*sin(6*z+PI*.5*Math.floor(8*s))**2))
  if(k===92)C=tinta(piel,0xcbd06b,.35*curva(1-s,.44,1))
  m.punto(punto(s,z),C,.89+.09*cos(s*PI)+.04*sin(6*z+s*17+id))
 },true,'fruto')
 const end=punto(1,0)
 if(k===91||gr||k===98){
  const caqui=k===91,c=caqui?0x627333:gr?0x932f22:0x5a341e
  const inicio=caqui?q:end,n=caqui?4:gr?6:5
  for(let j=0;j<n;j++){
   const z=a+tau*j/n,d=polar(z),nrm=polar(z+PI/2)
   const K=k===98?1:2
   m.banda(k===98?3:5,2*K+1,(s,_,i)=>{
    const h=i/K-1
    const f=caqui?.81:gr?.22:.17
    const lado=caqui?.31*max(0,sin(PI*s))**.66:.093*(1-s*s)
    const lift=caqui?-.28*s*s+.105*s*h*h:gr?-.32*s:-.11*s
    m.punto(offset(inicio,d,R*f*s,nrm,R*lado*h,y,R*lift),c,.78+.17*s)
   },false)
  }
 }else if(k===92||k===100){
  m.huevo(end,R*.113,R*.039,R*.109,k===92?0x752c31:0x3e2d17,10)
  if(k===100&&!m.lod)for(let i=0;i<130;i++){
   const s=.08+.84*b.r(1420+i),z=oro*i
   const pos=punto(s,z)
   m.tallo([offset(pos,polar(z),-.023*R),offset(pos,polar(z),R*.036,y,-R*.023)],R*.0056,0xcba470,R*.0011,3)
  }
 }
}
function cosecha(b,o,a,id){
 const {m,t,r,k}=b
 const fase=t-.18*r(513+id)
 const brote=curva(fase,4.56,5.48)
 if(brote<.001)return
 const fruto=curva(fase,k===92?5.12:5.87,6.8)
 const floracion=brote*curva(fase,5.12,5.87)*(1-curva(fase,6.01,6.41))
 const vid=k===95,olivo=k===94,nis=k===98,pan=k===96||k===99
 const ped=(vid?.14:olivo?.043:nis?.076:pan?.112:k===100?.063:k===92?.013:.033)*brote
 const d=polar(a),N=vid?24:olivo?4:nis?5:pan?14:1
 const racimo=vid||nis,conjunto=racimo||olivo||pan
 const P=id===0&&(!olivo&&!pan)?b.parte:m
 const at=rama(P,nivel(P,9,6,4),s=>offset(o,d,ped*s*((vid?.16:.61)+.21*sin(PI*s)),y,ped*s*((vid?-.8:.65)-(vid?.17:1.37)*fruto-.17*s)),brote*(vid||pan?.0024:olivo?.0009:.0019),0x7c8742,.56,5,'pedicelo')
 if(P===b.parte)b.ancla=at(.10)
 for(let j=0;j<N;j++){
  const central=!j,exito=!pan||central
  const M=id===0&&(racimo||central)?b.parte:m
  const z=a+j*oro,pos=central?1:vid?.26+.71*(j-1)/N:.18+.79*j/N
  const l=central?(olivo?.009:pan?.022:0):vid?.033*(1.27-.89*pos):nis?.031:olivo?.014:.038
  const fx=at(pos)
  const punta=l&&offset(fx,polar(z),l*brote*(central?.32:1),y,l*brote*(.41-(central?1.34:.66)*fruto))
  const ramal=l?pedicelo(M,fx,punta,brote*(central&&pan?.0021:.00083),0x7f853e,.18,4):null
  if(id===0&&central&&(olivo||pan))b.ancla=ramal(.18)
  const q=l?ramal(1):fx
  if((!vid||j%3===0)&&floracion>.004)flor(b,M,q,z,floracion)
  else if(fase<=5.45&&k!==92){const S=brote*(conjunto?.0017:.0047)*(1-curva(fase,5.1,5.45));M.huevo(q,S,S*1.26,S,0x9aaf63,6)}
  if(exito)fruta(b,M,q,z,fruto*(central?1:.85+.14*r(903+j)),curva(fase,6.32+.11*r(j),6.81),id+j)
 }
}
function melisa(b){
 const {m,t,r,e,parte}=b
 const g=curva(t,.84,4.66),gr=.0032+.0018*g
 m.huevo(v(),gr*1.4,gr*.67,gr*1.4,0x9c9958,12)
 for(let h=0;h<5;h++){
  const a=h*oro,n=polar(a)
  const o=offset(v(),n,gr*.92)
  m.tallo([v(),o,offset(o,n,gr*.71,y,gr*.52)],gr*.77,0x9b9b51,gr*.38,6)
  hoja(b,m,o,a,.29,.19+.16*g,17+h)
 }
 for(let j=0;j<e.perfil[2];j++){
  const u=j<3?.18+.82*g:curva(t,.65+j*.22,3.27+j*.27)
  if(u<.001)continue
  const a=j*oro+1.42,d=polar(a),h=u*(j?.19+.112*r(j):.315)
  const ancho=u*(j?.07+.096*r(j+35):.026)
  const color=0x86a541
  const stem=s=>offset(v(),d,ancho*(s+.12*sin(PI*s)),y,h*s)
  // La porción de cosecha continúa el mismo tallo del nudo inferior.
  const a1=rama(m,10,x=>stem(x*.69),u*.0029,color,.72,4)
  const M=j?m:parte
  const a2=rama(M,6,x=>stem(.69+x*.31),u*.002088,color,.39,4)
  if(!j)b.ancla=a2(.05)
  const cnt=7
  for(let i=0;i<cnt;i++){
   const s=.16+i*.137
   const nudo=s<.69?a1(s/.69):a2((s-.69)/.31)
   const escala=u*(1.11-.47*s*s)*(.8+.28*r(j*19+i))
   const pieza=s<.69?m:M
   for(let z of [0,1]){
    const ang=a+i*PI*.5+z*PI
    hoja(b,pieza,nudo,ang,.19+.47*s,escala,i+j*15)
    const f=curva(t,4.68+.11*i,5.77+.06*i)*(1-curva(t,6.65,7.78))
    if(i>3&&f>.005)for(let w of [-1,1]){
     const dir=polar(ang+.43*w)
     const q=offset(nudo,dir,.007*f,y,.006*f)
     pieza.tallo([nudo,q],.00086*f,0x839946,.0016*f,4)
     for(let signo of [-1,1]){
      pieza.petalo(4,3,(s,_,ii)=>{
       const ancho=f*.0021*sin(PI*s)**.57
       const gula=.0046*s*f
       pieza.punto(offset(q,dir,gula,polar(ang+.43*w+PI/2),ancho*(ii-1),y,signo*gula*s*.63),0xfff6df)
      },false)
     }
    }
   }
  }
 }
}
function parron(b){
 const {m,e,t,r,k,estres}=b,vid=k===95
 const g=curva(t,.67,4.69)
 const largo=.164+g*(e.perfil[0]*.001-.164),W=.005+.005*g,alc=.014*g
 // La vid avanza por sarmientos y zarcillos. El kiwi se enrosca por su tallo.
 const ejeCentral=rama(m,36,s=>vid?v(.019*g*sin(4*s),largo*s,.014*g*sin(8*s)):v(alc*sin(s*PI*4),largo*s,alc*(cos(s*4*PI)-1)),W,corteza,.47,9)
 m.huevo(v(),W*1.16,W*.75,W*1.16,corteza,12)
 for(let j=1;j<=5;j++){
  const p=ejeCentral(j/5)
  m.huevo(p,W*.91,W*.89,W*.88,0x815d37,8)
  if(j>=3)hoja(b,m,p,oro*j,.23,(1-.88*g)*.46,j)
 }
 for(let j=0;j<2;j++){
  const a=.13+j*PI,d=polar(a),n=polar(a+PI/2)
  const o=ejeCentral(j?.81:.96),u=curva(t,1+j*.18,4.51)
  if(u<.004)continue
  const reach=u*e.perfil[1]*.001
  const brazo=rama(m,25,s=>offset(o,d,reach*s,n,.034*u*sin(PI*2*s),y,.085*u*sin(PI*1.1*s)-.042*u*s),.006*u,corteza,.25)
  for(let i=0;i<5;i++){
   const p=brazo(.115+.21*i)
   const direc=a+(i%2?1:-1)*1.29
   const ex=curva(t,1.64+i*.32,3.58+i*.25)
   if(ex<.004)continue
   const tx=polar(direc),tn=polar(direc+PI/2)
   const brote=rama(m,11,s=>offset(p,tx,.229*ex*s,tn,.022*ex*sin(6*s),y,ex*(.128*s-.15*s*s-.057*estres*s)),.0033*ex,tallo,.27)
   for(let h=0;h<5;h++){
    const z=100*j+i*11+h
    const q=brote(.16+.21*h),az=direc+(h%2?1:-1)*(1.2-h*.18)
    hoja(b,m,q,az,.48-.062*h,ex*(.99-.09*h)*(.79+.27*r(z))*(1-.87*curva(t,7.44,8)),z)
    if(vid&&h===3){
     const d=polar(az+PI),n=polar(az+PI*.5)
     const zarcillo=rama(m,25,s=>offset(q,d,.069*ex*s,n,.014*ex*sin(11*s),y,ex*(.026*s+.013*(1-cos(11*s)))),ex*.00112,tallo,.14,4)
     const base=zarcillo(.36)
     rama(m,13,s=>offset(base,d,.043*ex*s,n,.017*ex*sin(s*6),y,ex*(.019*s+.01*(1-cos(s*6)))),ex*.00074,tallo,.15,4)
    }
    if((h===1&&i%2===0)||(!vid&&h===2&&i%2===1))cosecha(b,q,az+PI,j*10+i)
   }
  }
 }
}
function arbol(b){
 const {m,k,e,r,t,estres,variante:alt}=b
 const [H,W,N]=e.perfil
 const esqueje=e.inicio==='Esqueje',arb=k===93,caduco=k<=93
 const g=curva(t,.64,4.76),h=.001*H*(.226+.774*g)*(alt?.963:1)
 const c=k===94?0x726857:k===92?0x918574:corteza
 const w=(arb?.011:.014)*(.39+.61*g)
 const alto=h*(arb?.95-.7*g:.95),A=arb?.21:.28
 const trunk=rama(m,24,s=>v(w*(.48*sin(7*s)+.17*sin(15*s)+.48*curva(s,.1,.18)),alto*s,w*sin(5*s)),w,c,.31,10)
 m.huevo(v(),w*1.22,w*.8,w*1.22,c,12)
 if(!esqueje)m.huevo(trunk(.135),w*1.13,w*1.58,w*1.14,tinta(c,0xc4b794,.19),11)
 for(let j=1;j<=6;j++){
  const o=trunk(.274+.117*j)
  const a=j*oro
  const u=(1-.92*g)*.66
  if(!esqueje||k===94)hoja(b,m,o,a,.62,u,j)
  if(k===94)hoja(b,m,o,a+PI,.46,u,j+1)
  m.huevo(offset(o,polar(a),w*(.73-j*.077)),.0028,.0041,.0027,0x8c693e,7)
 }
 // La caída de hojas del caqui deja el fruto naranja visible en las ramas.
 const caida=caduco?curva(t,k===91?6.86:7.38,k===91?7.61:8):0
 const carga=curva(t,6,6.96)
 for(let j=0;j<N;j++){
  const u=j<2&&(!esqueje||arb)?.23+.77*g:curva(t,.92+.21*j,3.07+.22*j)
  if(u<.002)continue
  const a=1.34+oro*j+.15*sin(j*14),dir=polar(a),side=polar(a+.5*PI)
  const z=j/(N-1),p=trunk(A+z*(1-A))
  const ancho=.001*W*u*(1-(arb?.23:.43)*z)*(.84+.36*r(40+j))
  const alza=h*u*(arb?.82-.11*z:.43-.27*z)*(.81+.29*r(j))
  const curvaCarga=arb?.15:k===92?.13:k===94?.07:.102
  const br=rama(m,16,s=>offset(p,dir,ancho*(s+.06*sin(PI*s)),side,.029*u*sin(6*s),y,alza*s+h*u*(.053*sin(s*PI)-curvaCarga*carga*s*s)),u*w*(arb?.69:.48),tinta(c,0x788039,.15),.25)
  const op=k===93||k===94
  const numero=k===92?6:op?9:7
  for(let i=0;i<numero;i++){
   const s=(k===98?.43:.16)+(k===98?.55:.82)*i/(numero-1)
   const id=j*20+i,q=br(s)
   const ang=k===98||k===99?a+i*oro:a+(i%2?1:-1)*(1.53-.75*s)
   const tam=u*(.94+.23*r(id+37))*(1-.24*s)*(1-caida)
   const onda=.26+.57*r(440+id)-(k===99?.52:0)
   hoja(b,m,q,ang,onda,tam,id)
   if(op)hoja(b,m,q,ang+PI,.28+.31*r(id+323),tam,id+10)
   if(k===92&&i===3||k===94&&i===4)cosecha(b,q,ang,j+31)
  }
  for(let n=0;n<(k===92?1:2);n++){
   const s=n?.66:.43,phi=a+(n?1:-1)*1.14,li=u*curva(t,1.87+.14*j,4.27+.16*j)
   if(li<=.005)continue
   const q=br(s)
   const brote=rama(m,7,x=>offset(q,polar(phi),li*ancho*.54*x,y,h*li*(.19*x-.069*x*x-.044*estres*x)),li*w*.19,0x7c743c,.35,5)
   const hojas=op?6:k===92?3:k===96?6:4
   for(let i=1;i<=hojas;i++){
    const q=brote(i/hojas),az=phi+(i%2?1:-1)*1.02
    const talla=li*(.73+.24*r(143+j*77+n*31+i))*(1-caida)
    hoja(b,m,q,az,.44+.15*sin(j+i),talla,150+j*20+i)
    if(op)hoja(b,m,q,az+PI,.50,talla,304+j*20+i)
   }
   if(k===94)cosecha(b,brote(.83),phi,100+j*2+n)
  }
  if(j%2===0||![96,97,99].includes(k))cosecha(b,br([93,96,98,99].includes(k)?1:.79),a,j)
 }
}
export function modelar(b){
 const k=b.k=Number(b.e.clave.slice(1))
 if(k===60)melisa(b)
 else if(k===95||k===100)parron(b)
 else arbol(b)
}
// Las muestras permiten observar las unidades reproductivas incluso en las
// fichas cuyo cultivo se inicia por vía vegetativa.
export function muestra300(g,e,f={}){
 const m=new Malla(f.lod??0),[L,W,D,C]=e.grano,k=Number(e.clave.slice(1))
 const pepita=k===95,carozo=k===94||k===99,palta=k===96,mango=k===99
 const n=nivel(m,55,32,16),pasos=nivel(m,66,38,22)
 const p=(u,a)=>{
  const h=sin(u*PI)**(palta?.46:carozo?.72:k===93?.52:.63)
  let r=h*(palta?1.35-.76*u:pepita?1.52-.93*u:k===60?.84+.32*u:1.14-.26*u)
  if(pepita)r*=1-.24*sin(2*PI*u)*sin(2*PI*u)*u
  if(k===93)r*=1+.084*sin(5*a+1.21*u)
  if(k===94)r*=1+.057*cos(9*a+sin(6*u))+.019*cos(a*17+u*49)
  if(mango)r*=1+.036*cos(9*a+4*u)+.034*sin(a*18+u*34)
  if(palta)r*=1-.028*Math.exp(-61*sin(a)**2)
  if(k===98)r*=1-.16*max(0,cos(a))**2
  if(k===97)r*=1-.18*curva(u,.79,.97)
  const flex=mango?.16*sin(PI*u):k===91||k===97?.11*u*u:0
  return v(W*.0005*(cos(a)*r+flex),L*u*.001,D*.0005*sin(a)*r)
 }
 m.banda(n,pasos,(u,a)=>{
  const hilio=k===98&&cos(a)>.71?.47:palta&&u<.123?.35:0
  const c=tinta(C,0xeacd94,hilio+.063+.047*cos(8*a+7*u))
  m.punto(p(u,a),c,.9+.06*cos(6*a+u*PI)+.032*sin(47*a-65*u))
 })
 if(carozo||palta||k===97){
  for(let z of [0,PI])m.tallo(tira(n,s=>p(.007+.98*s,z)),W*.000012,palta?0x603720:0x91603e,W*.000006,5)
 }
 if(mango&&m.lod<2)for(let i=0;i<135;i++){
  const a=i*oro,u=.038+.89*(i%32)/32,o=p(u,a)
  m.tallo([o,offset(o,polar(a),.0017,y,.0034+.002*sin(i))],.00019,0xe2c38d,.000016,3)
 }
 if(!carozo&&!palta){
  const a=PI*.5
  const q=p(.092,a)
  m.huevo(q,W*.000084,L*.000038,D*.000047,0xcca671,11)
  m.tallo(tira(n,t=>p(.091+.789*t,a)),W*.000013,tinta(C,0xf5cc97,.32),W*.000004,5)
 }
 m.montar(g,e.muestra)
}
