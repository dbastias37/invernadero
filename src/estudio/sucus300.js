import {v,y,polar as D,offset as at,curva as S,tinta as mix,sin,cos,PI,tau,max,min,abs} from './malla.js'
import {oro,eje,tira} from './organos.js'

// Longitud, semiancho y semiespesor de las hojas (mm), número por corona.
const medidas=[[451,23,1.1,30],[554,36,3,10],[618,13,13,9],[82,10,5,24],[36,8.3,7.7,23],[32,6,11,13],[147,22,7,13]]
const onda=u=>max(0,sin(PI*u))
function tallo(M,fn,R,C,fin=.56,N=9,K=8){
 const path=eje(N,fn)
 M.tallo(path.path,R,C,fin*R,K)
 return path
}
// La sección transversal gira junto con la tangente longitudinal, incluso
// al doblarse la hoja. La base permanece en el punto de inserción original.
function espada(b,M,p,a,A,B,tam,retoño,sem,id){
 if(tam<1e-5)return
 const {n,variante:V,color,estres:sed}=b
 const [l,w,h]=medidas[n-42],L=l*tam*.001,W=w*tam*.001,H=h*tam*.001*(1-.21*sed)
 const d=D(a),z=D(a+PI/2),k=min(M.lod+Number(retoño),2)
 const N=(n===43?[46,23,13]:n===45?[32,19,11]:[24,15,9])[k],K=[16,12,8][k]
 const C=mix(color,0xb7ad56,.21*sed+.062*b.r(sem))
 const ini=A-sed*(n===47?.045:.12),giro=B-sed*(n===42?.69:n===47?.034:.11)
 M.banda(N,K,(s,f)=>{
  let u=s,x=cos(f),q=sin(f),zx=abs(x),r=1,j=1,dob=0,col=C
  if(n===42){
   r=(.39+.61*S(s,0,.21))*(1-s**2.7)**.82
   j=r;dob=(.26+.4*(1-s))*zx**1.8*r
   col=mix(col,V?0xe9e698:0x97bc56,V?.94*S(1-zx,.47,.65):.22*S(zx,.69,1))
  }else if(n===43||n===44){
   r=(n===43?.36+.64*S(s,0,.31):1-.35*s)*(1-s**(n===43?8:17))**.82
   j=r
   dob=n===43?.33*zx*zx*r:-.2*r*S(q,.87,1)
   const cebra=.58*sin(111*s+1.46*sin(8*x+11*s)+sem)+.28*sin(67*s+x*8)+.43*cos(266*s+3*f)
   col=mix(col,n===43?0xa0bf92:0xafd097,(n===43?.69:.32)*S(cebra,-.51,.59))
   if(n===43&&V)col=mix(col,0xf2d652,S(zx,.81,.91))
   if(n===44)col=mix(col,0x345534,.24*S(q,.69,1)+.062*cos(5*f))
   if(s>.94)col=mix(col,0x86613c,S(s,.947,1))
  }else if(n===45){
   const bandas=S(cos(PI*(16*s+.24*cos(f*8)+.49*sin(f*3+sem))),V?-.26:.22,.78)
   const perla=bandas*(q<0?.97:.32)*S(s,.05,.24)
   r=(.68+.42*S(s,0,.19))*(1-s)**.84
   j=r*(1+.14*perla)
   dob=.29*r*zx
   col=mix(col,0xfff7dc,perla)
  }else if(n===46){
   r=j=onda(s)**.48*(.63+.58*s)
   const venas=S(cos(5*f+.29*sin(11*s)),.18,.94)
   col=mix(col,V?0xa4d5c8:0xb5df97,S(s,.53,.77)*(1-.81*venas*(1-S(s,.73,.97))))
  }else if(n===47){
   // Último anillo plegado hacia dentro para cerrar la ventana plana.
   const tapa=s>(N-2)/N,fin=max(0,(s-1)*N+2)*.5
   u=min(1,s*N/(N-2))
   r=(.28+.67*S(u,0,.88))*(1-fin)
   j=(.23+.73*S(u,0,.72))*(1-fin)
   q*=.86+.14*abs(q)
   if(tapa||u>.99)col=mix(col,0xaebfac,.57+.14*sin(f*6+sem)+.043*sin(f*13))
  }else{
   r=(.62+.39*S(s,0,.35))*(1-s**6)**.39
   j=r*(1-.21*s)
   dob=.088*zx*r
   col=mix(col,0xe5e8b2,S(cos(f*8+11*s)*sin(46*s+f*3+sem),V?.46:.68,.82))
  }
  const E=ini+giro*u
  const along=abs(giro)<.001?u*cos(ini):(sin(E)-sin(ini))/giro
  const up=abs(giro)<.001?u*sin(ini):(cos(ini)-cos(E))/giro
  const ht=H*q*j+W*dob
  const pos=at(p,d,L*along-ht*sin(E),y,L*up+ht*cos(E),z,W*r*x)
  M.punto(pos,col,.72+.23*u+.11*q+.045*cos(f*4))
 })
 M.limbo(id,'carnosa',min(1,tam))
}
function vara(b,P,tam){
 const {m,n,t}=b,fl=S(t,4.51,5.94),esc=fl*tam
 if(esc<1e-5)return
 const yuc=n===42,san=n===43||n===44,gas=n===48
 const L=esc*[.52,.52,.51,.188,.151,.173,.251][n-42],R=L*(yuc?.024:san?.008:.0067)
 const Q=tallo(m,u=>at(P,y,L*u,D(2.89),L*(san?.17:yuc?.11:.42)*u**1.6),R,0x88a259,.33,20)
 const N=yuc?12:san?15:8
 for(let i=0;i<N;i++){
  const x=i/(N-1),a=oro*i+.36,H=S(t,4.72+x*.83,5.72+x*.72)
  if(!H)continue
  const o=Q(.43+.57*x),d=D(a),G=gas?.062:yuc?.059:san?.036:.017
  const A=yuc?tallo(m,u=>at(o,d,L*(.267-.152*x)*u*H,y,L*.157*u*u*H),R*.41*H,0x88a35b,.29,5):null
  const K=yuc?4:san?3:1
  for(let j=0;j<K;j++){
   const dir=a+(yuc?1.21*j:tau*j/K),z=D(dir+PI/2),h=D(dir),start=A?A(.25+.75*j/(K-1)):o
   const fin=S(t,6.92+x*.41,7.76+x*.4)
   const w=G*H*(1-.55*fin),q=at(start,h,w*.31,y,w*(yuc||gas?-.118:.17))
   m.tallo([start,q],.043*w,gas?0xc98974:0x83a75a,w*.028,5)
   const c=gas?0xe17b67:yuc?0xf8f0ce:0xf8f6e4
   const angle=yuc?-1.05:gas?-1.26:san?.34:.14,open=S(t,5.13+x*.39,5.99+x*.53)*(1-fin)
   const R=at(v(),h,cos(angle),y,sin(angle)),Y=at(v(),h,-sin(angle),y,cos(angle))
   m.tubo(m.lod?5:9,m.lod?8:12,(u,f)=>{
    let r=gas?.051+.103*onda(u**.48)**2+.022*u**4:yuc?.08+.19*onda(u)+.24*open*u**3:.036+.045*onda(u)+.09*open*u**5
    const end=.04*cos(f*6)*u**6
    let col=mix(c,gas?0x8ba963:0xb7bd8d,gas?S(u,.52,.8):yuc||san?.18:.41*S(cos(f*6),.08,.81))
    m.punto(at(q,R,w*(u+end),z,w*r*cos(f),Y,w*r*sin(f)),mix(col,0x927046,.84*fin))
   })
   if(san&&open&&m.lod<2)for(let k=0;k<6;k++){
    const f=tau*k/6,D1=at(v(),z,cos(f),Y,sin(f))
    m.tallo(tira(5,u=>at(q,R,w*(.88+.31*sin(2.85*u)),D1,w*open*(.083+.35*u))),.038*w,c,.005*w,4)
   }
  }
 }
}
function coronas(b){
 const {m,n,r,t,parte}=b
 const [l,w,h,N]=medidas[n-42],yu=n===42,san=n===43||n===44,fan=n===44||n===47||n===48
 const prog=S(t,1,5.89),esc=[.265,.214,.207,.31,.42,.56,.31][n-42]*(1-prog)+prog
 const a0=.08+.1*r(2)
 function copa(M,o,g,hija=false,rama=0){
  if(g<.00001)return
  const H=g*[.137,.061,.027,.011,.009,.004,.024][n-42],R=w*.00076*g
  const A=tallo(M,u=>at(o,y,H*u),R,0x798249,.44,3,10)
  const count=hija?min(N,yu?16:7):N
  for(let i=0;i<count;i++){
   const pos=i/(count-1),edad=i<4||hija?1:S(t,.91+3.89*pos,2+4.62*pos)
   if(!edad)continue
   const u=min(1,i/max(3,(count-1)*(hija?1:S(t,.99,5.62))))
   const ang=fan?i*PI+a0:a0+i*oro
   const C=yu?.53+u:san?(n===43?1.187+.35*u:.71+.87*u):n===47?1.28+.29*u:n===48?.26+1.13*u:.33+1.13*u
   const B=yu?-2.29+2.12*u:san?(n===43?-.29+.47*r(i):.095):n===47?.08*(1-u):n===48?-.53+.34*u:n===45?.49*u-.08:.061
   const size=g*edad*(.89+.16*r(45+i))*(n===47?.94+.14*(1-u):san?.75+.41*sin(2.78*u):1-.47*u**4)
   const inicio=A(pos),p=at(inicio,D(ang),R*(1-u)*(n===47?2.41+(hija?1:4.11*S(t,2,5.46)):fan?1.89:1))
   const desde=M.pos.length/3
   if(p.distanceToSquared(inicio)>1e-18)M.tallo([inicio,p],R*(n===47?.86:.56)*edad,0x778547,R*(n===47?.74:.47)*edad,6)
   espada(b,M,p,ang,C,B,size,hija,i+3,'r'+rama+'.'+i)
   M.foliar(desde,'r'+rama+'.'+i)
  }
  if(!hija)vara(b,A(yu?1:.4),g)
 }
 const H=yu?.092+.695*prog:0
 let tronco
 if(yu){
  const radio=.021+.064*prog
  tronco=eje(32,u=>v(.043*H*u*u,H*u,-.04*H*u))
  m.banda(64,18,(u,a)=>{
   const R=radio*(1+.69*(1-u)**9-.36*u+.032*cos(u*PI*64)+.028*cos(a*7))
   m.punto(at(tronco(u),D(a),R),mix(0x85634a,0xac9573,.27+.19*cos(u*PI*64+.42*sin(a))),.81+.13*cos(6*a))
  })
  m.huevo(tronco(1),radio*.67,radio*.5,radio*.67,0x917348,12)
 }else{
  const W=.001*w*esc
  m.huevo(v(),W,W*.57,W*.84,san?0xc79658:0xa39f71,13)
 }
 copa(m,yu?tronco(1):v(),esc)
 for(let j=0;j<(yu||san||n===46?2:1);j++){
  const G=S(t,2.8+.72*j,5.82+.83*j)
  if(!G)continue
  const M=j?m:parte,a=(yu?.54:n===47?1.53:n===45||n===46?1.24:.36)+2.75*j,L=G*(yu?.254:san?.092:n===47?.00086*l:.00057*l)
  const o=yu?tronco(.69-.28*j):v()
  const lateral=tallo(M,u=>at(o,D(a),L*u,y,L*(yu?.97*u*u+.26*u:.081*u-.22*onda(u))),.001*G*w*(yu?1.36:.47),yu?0x88644b:0xc0915b,.84,10)
  if(!j)b.ancla=lateral(.64)
  copa(M,lateral(1),G*(yu?.78:san?.52:.48),true,j+1)
 }
}
// Láminas ovadas, cordadas y obcordadas. La hendidura de H. kerrii
// queda en el extremo opuesto a la de Ceropegia.
function lamina(b,M,p,a,ang,L,W,edad,id){
 if(L<.00001)return
 const {n,variante:V,color,estres:sed}=b
 const cor=n===52,inv=n===54,yy=n===49,dir=D(a),z=D(a+PI/2)
 const verde=mix(color,0x8ebe4d,(yy?.85:.36)*(1-edad))
 const N=[15,10,6][M.lod],K=[12,8,6][M.lod]
 const inicioHoja=M.pos.length/3
 M.banda(N,K,(u,f)=>{
  const e=ang-(.38+.32*sed)*u
  const x=cos(f),k=abs(x),q=sin(f),h=onda(u)**(inv||cor?.61:.68)
  const w=h*(inv?.46+1.13*u:cor?1.57-1.17*u:1.1-.22*u)
  const notch=(cor?-1:1)*(inv||cor?W*1.46*w*k**1.48*(1-S(inv?1-u:u,.01,.38)):0)
  const fold=W*w*((n===54?.205:.118)*q*(1-.35*sed)-.14*x*x+.12*(1-edad)*k)
  const dist=L*(sin(ang)-sin(e))/(.38+.32*sed)+notch,up=L*(cos(e)-cos(ang))/(.38+.32*sed)
  let c=verde
  if(cor){
   c=q<0?0x793b64:mix(verde,0xc7d8c7,S(.49*sin(14*u+7*k)+cos(u*23-k*7)+.48*sin(f*8+37*u),-.46,.97))
   if(V)c=mix(c,0xf2bcca,S(k,.66,.94))
  }else if(V&&!yy)c=mix(c,0xf4e8a8,S(k+.057*cos(u*39+f),.73,.96))
  if(!cor&&q>.97)c=mix(c,0xa4c776,yy?.14:.24)
  M.punto(at(p,dir,dist-notch*(1-cos(ang))-fold*sin(e),z,W*w*x,y,up+notch*sin(ang)+fold*cos(e)),c,.94+.13*q+.11*sin(PI*u))
 })
 if(id!=null)M.limbo(id,'carnosa',edad)
 M.foliar(inicioHoja,a)
}
function zamioculca(b){
 const {m,parte,r,t}=b,G=.29+.71*S(t,1.33,5.78),R=.047*G
 m.huevo(v(),R,R*.74,R*.81,0xbb955d,18,(q,u,a)=>{q.z*=1+.1*sin(4*a+6*u)})
 for(let i=0;i<8;i++){
  const a=i*oro+.34,g=i<2?G:S(t,.86+i*.59,2.79+i*.62)
  if(!g)continue
  const M=i===4?parte:m,o=at(v(),D(a),R*.75),H=(.39+.12*r(i))*g,W=.014*g
  const P=tallo(M,u=>at(o,D(a),H*u*(.17+.34*r(i+82)+.35*u),y,H*(u-(.14+.28*b.estres)*u**3)),W,mix(0x35572c,0x92bc4e,1-g),.16,18,10)
  if(M===parte)b.ancla=P(.16)
  M.huevo(o,W*1.02,W*1.38,W*1.02,0x6f8a42,10)
  for(let j=0;j<7;j++)for(let s of [-1,1]){
   const q=P(.31+.107*j+s*.019),A=a+s*(1.48-.125*j),l=g*(.081+.027*r(10*i+j))*(1-.19*(j/6)**3)
   const tip=at(q,D(A),l*.075,y,l*.066)
   const desde=M.pos.length/3
   M.peciolo([q,tip],l*.028,0x698342,l*.019,5)
   lamina(b,M,tip,A,.51+.135*j+.51*(1-g),l,l*.249,g,'h'+i+'.'+j+'.'+s)
   M.foliar(desde,'h'+i+'.'+j+'.'+s)
  }
 }
 const u=S(t,4.87,6.26)
 if(!u)return
 const q=at(v(),D(1.39),.099*u,y,.041*u)
 m.tallo([v(),q],.006*u,0x77a551,.005*u)
 lamina(b,m,q,1.07,1.52,.084*u,.023*u,1)
 m.disco(at(q,y,.033*u,D(1.54),.008*u),.008*u,.037*u,.008*u,mix(0xeadaaa,0x89633e,S(t,6.8,8)),14)
}
function perla(b,M,p,a,L,id,edad){
 const red=b.n===50,d=D(a),z=D(a+PI/2),N=[10,7,5][M.lod],K=[10,8,6][M.lod]
 const inicioHoja=M.pos.length/3
 M.banda(N,K,(u,f)=>{
  const W=red?L*.427*onda(u)**.55:L*.164*onda(u)**.65*(1.14-.49*u)
  const q=sin(f),x=cos(f),angle=red?-.35:1.09-1.82*u
  const h=red?L*u*cos(angle):L*(sin(1.09)-sin(angle))/1.82
  const alt=red?L*u*sin(angle):L*(cos(angle)-cos(1.09))/1.82
  const tono=mix(b.color,b.variante&&red?0xf1edb2:0x90bf67,b.variante&&red?S(cos(f+.67*u),.22,.44):.18*u)
  const c=mix(tono,0x335333,S(x,.88,.98))
  M.punto(at(p,d,h-W*q*sin(angle),y,alt+W*q*cos(angle),z,W*x),c,.86+.14*q)
 })
 M.limbo(id,'carnosa',edad)
 M.foliar(inicioHoja,a)
}
function umbel(b,M,p,w,h){
 const {n,t}=b,sec=S(t,6.97,7.96)
 if(w<.00001)return
 if(n===52){
  M.tubo(11,10,(u,a)=>{
   const r=w*(.057+.084*S(1-u,.58,.82)+.055*S(u,.57,.92))
   M.punto(at(p,D(a),r,y,w*.72*u),mix(0xf1a490,0x862453,u+sec*.36))
  })
  for(let i=0;i<5;i++)M.tallo(tira(7,u=>at(p,y,w*(.72+.29*u),D(i*tau/5),w*(.11*(1-u)+.081*onda(u)))),w*.032,0x621943,w*.023,5)
  return
 }
 if(n<=51){
  M.huevo(p,w*.23,w*.38,w*.23,0x7a9848)
  for(let i=0;i<13;i++){
   const d=D(i*oro),s=.24*Math.sqrt(i/13),q=at(p,d,w*s,y,w*(.58-.34*s))
   M.filamento([p,q],.043*w,0xebe1bd,.088*w,5)
   if(!M.lod)M.filamento([q,at(q,y,w*.12),at(q,d,.082*w,y,w*.19)],w*.018,0x98473f,w*.008,4)
  }
  return
 }
 // Umbela con pedicelos divergentes y doble estrella de cinco puntas.
 for(let i=0;i<17;i++){
  const a=i*oro,k=Math.sqrt(i/17)*1.24,d=D(a),z=D(a+PI/2)
  const E=at(v(),d,sin(k),y,-cos(k)),Y=at(v(),d,cos(k),y,sin(k))
  const q=at(p,E,w*.89),R=w*.252*(1-.42*sec)
  M.tallo([p,q],w*.012,0xb3927a,w*.017,4)
  const C=mix(n===53?0xf9bcc8:0xffefdf,0xad754c,sec)
  const abre=S(h,.16+i*.016,.72+i*.011)
  if(abre<.97)M.huevo(q,R*(1-abre),R*(1-abre),R*(1-abre),C,8)
  for(let j=0;j<2;j++)M.tubo(3,10,(u,f,i)=>{
   const rad=R*abre*(j?.57:1)*u*(i%2?.48:1),a=f+j*PI/5
   const alto=j?.28+.15*u:.16*onda(u)+.08*u
   M.punto(at(q,Y,rad*cos(a),z,rad*sin(a),E,R*alto),j?(n===53?0xfff6dd:0x852a44):C)
  })
  M.disco(at(q,E,.43*R),R*.17,R*.17,R*.17,n===53?0xa4234d:0xffc158,5)
 }
}
function cadenas(b){
 const {m,parte,t,n,r}=b,cur=n<=51,hoya=n>=53,jade=n===54
 const [J,N,H,W,L]=[[9,23,.262,.00082,.0102],[8,19,.273,.0011,.023],[6,11,.32,.00074,.019],[3,7,.475,.0028,.085],[3,6,.453,.0031,.069]][n-50]
 for(let j=0;j<J;j++){
  const G=j?S(t,1.22+.27*j,4.04+.32*j):.21+.79*S(t,1.62,5.93)
  if(!G)continue
  const a=.39+j*oro,dir=D(a),z=D(a+PI/2),g=H*G*(j?.77+.27*r(j):1)
  const creciendo=u=>{
   const f=u*g,borde=hoya?.18:.118
   const x=f<borde?f:borde+.043*(1-Math.exp(-(f-borde)/.043))
   const elev=hoya?f*(.71-.26*sin(j))+.032*sin(f*23):.017*sin(min(1,f/borde)*PI)+.026*min(1,f/borde)-max(0,f-borde)**1.13*1.21
   return at(v(),dir,x,y,elev,z,.023*sin(f*39+j)-.023*sin(j))
  }
  const w=W*min(1,G*3.84)
  // El esqueje ocupa el tramo final de la misma polilínea que la guía.
  const visible=max(j?0:(cur?4:2)/N,min(1,G+.062)),P=eje(3*N,u=>creciendo(.024*u+.976*min(1,u/visible))),corte=j?N:N-(hoya?1:cur?5:3),lim=corte*3
  m.tallo(P.path.slice(0,lim+1),w,0x6b8149,w*.68,7)
  if(!j){
   parte.tallo(P.path.slice(lim),w*.68,0x778a4a,w*.44,7)
   b.ancla=P((corte+.41)/N)
  }
  for(let i=1;i<=N;i++){
   const u=i/N,edad=i<=(cur?4:2)&&!j?.68+.32*G:S(G,u-.061,min(1,u+.131))
   if(!edad)continue
   const o=P(u),M=i>corte?parte:m
   if(n===52&&i%4===2&&t>3.9){
    const R=.005*edad*S(t,3.9,5.62)
    M.huevo(o,R,R*.82,R,0x958468,10)
   }
   for(let k=0;k<(cur?1:2);k++){
    const A=a+(cur?oro*i:(k===0?1:-1)*(1.37+.24*sin(i*2)))+.18*sin(i*4)
    const l=L*edad*(.83+.25*r(j*N+i))*(1-.22*u**4)
    const desde=M.pos.length/3
    const id='h'+j+'.'+i+'.'+k
    if(cur)perla(b,M,o,A,l,id,edad)
    else{
     const p=at(o,D(A),l*.137,y,l*(hoya?.074:-.04))
     M.tallo([o,p],l*.033,0x718046,l*.022,6)
     lamina(b,M,p,A,hoya?.72+.16*sin(i+j):-.66,l,l*(jade?.54:hoya?.271:.55),edad,id)
    }
    M.foliar(desde,id)
   }
   if((cur?j%2===0&&i===4:hoya?j<2&&i===3:i===4||i===6)&&t>4.56){
    const h=S(t,4.56+.14*j,6.04+.1*j),R=h*edad*(hoya?.038:cur?.014:.022)
    if(!R)continue
    const q=at(o,D(a+.8),R*(hoya?1.27:.44),y,R*(hoya?-.94:cur?2.64:.38))
    M.tallo([o,q],.04*R,0x867c59,.025*R)
    umbel(b,M,q,R,h)
   }
  }
 }
}
export function modelar(b){
 const n=+b.e.clave.slice(1),info={...b,n}
 if(n<49)coronas(info)
 else if(n===49)zamioculca(info)
 else cadenas(info)
 b.ancla=info.ancla
}
