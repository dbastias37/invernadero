import {T,form,mesh,group,ball,ring,cord,lock,shell,tint,mix,clamp,sin,cos,PI,TAU,smooth} from '../qx/forma.js'
import {tejer} from './telas.js'
import {collar} from './joyas.js'

export const deVivero=p=>p?.oficio==='operador'&&!!p.apariencia&&!p.apariencia.reparto
const nata='#ffefd2',miel='#e5ad61',bronce='#a86940',cuero='#774434'
const aclarar=(c,t)=>new T.Color(c).lerp(new T.Color(nata),t)
const sombra=(c,t=.56)=>new T.Color(c).multiplyScalar(t)

// Se conservan los once números de las prendas que ya hay en las campañas.
const patrones=[
 ['blusa','vuelta','lona','#464359'],
 ['sueter','larga','punto','#594641'],
 ['camisa','vuelta','cuadros','#394e60'],
 ['acolchada','larga','lona','#4a3d38'],
 ['viento','larga','gabardina','#394756'],
 ['lino','vuelta','lino','#675549'],
 ['chaqueta','larga','mezclilla','#453c43'],
 ['chaleco','larga','punto','#544441'],
 ['jardinera','vuelta','lino',null],
 ['cintura','corta','cuadros','#425065'],
 ['florista','vuelta','lino','#32455b']
]
export function patronVivero(p){
 const [tipo,manga,tejido,pantalon]=patrones[p.variante]||patrones[10]
 const tela=p.apariencia.tela
 const camisa=tipo==='florista'||tipo==='jardinera'?nata:tipo==='cintura'?aclarar(tela,.49):tela
 return {tipo,manga,tejido,pantalon:pantalon||tela,tela,camisa}
}

const perfil=[
 [0,.197,.153],[.025,.219,.167],[.082,.225,.172],[.118,.221,.171],
 [.186,.215,.165],[.245,.211,.161],[.307,.214,.164],[.36,.219,.164],
 [.402,.222,.156],[.43,.223,.144],[.454,.214,.134],[.474,.194,.12],
 [.49,.16,.107],[.501,.126,.095],[.506,.073,.072]
]
export function camisaVivero(g,b,c){
 const p=c.perfil,{tipo,tela,camisa,pantalon,tejido}=patronVivero(p)
 const peto=tipo==='florista'||tipo==='jardinera',cintura=tipo==='cintura'
 const punto=tipo==='chaleco'||tipo==='sueter',abrigo=tipo==='acolchada'||tipo==='viento'
 const volumen=abrigo||punto?1.047:1,ancho=(b?1.09:1)*volumen,fondo=(b?1.065:1)*volumen
 const oscuro=sombra(tela),hilo=aclarar(tela,.42),sesgo=aclarar(tela,.14)
 form(g,pantalon,[[-.089,.05,.04],[-.049,.17,.115],[-.01,.201,.145],[.091,.2,.147],[.128,.159,.119]],32,2,.88)
 form(g,c.skin,[[.42,.097,.096],[.51,.079,.074],[.593,.075,.07],[.64,.068,.063]],24,2)
 function radios(y){
  let i=1
  while(i<perfil.length-1&&y>perfil[i][0])i++
  const a=perfil[i-1],b=perfil[i],t=clamp((y-a[0])/(b[0]-a[0]))
  const relieve=tipo==='acolchada'?.012*sin(PI*(y-.012)/.078)**2:0
  return [ancho*mix(a[1],b[1],t)+relieve,fondo*mix(a[2],b[2],t)+relieve]
 }
 function z(x,y,e=0){
  const [w,r]=radios(y)
  return (r+e)*Math.sqrt(Math.max(0,1-(x/(w+e))**2))
 }
 function panel(color,desde,hasta,e=0,arco=PI,trama){
  const n=Math.ceil(64*arco/PI),m=Math.max(2,Math.ceil((hasta-desde)*110))
  const o=mesh(g,shell(n,m,(u,t)=>{
   const y=mix(desde,hasta,t),a=(2*u-1)*arco,[w,r]=radios(y)
   const pliegue=.0031*sin(13*a+5*y)*sin(PI*t)
   return [(w+e+pliegue)*sin(a),y,(r+e+pliegue)*cos(a)]
  },arco===PI),color)
  if(trama)tejer(o,trama)
  return tint(o,(col,x,y)=>col.multiplyScalar(.86+.14*smooth(y/.096)-.19*smooth((y-.39)/.107)))
 }
 function linea(color,pts,r=.002,e=.009){
  cord(g,color,pts.map(([x,y])=>[x,y,z(x,y)+e]),r,7,3)
 }
 function boton(x,y,e=.014,tinte=miel){
  ball(g,bronce,x,y,z(x,y)+e,.0105,.0105,.005,12)
  ball(g,tinte,x,y,z(x,y)+e+.004,.007,.007,.003,10)
 }
 function bolsillo(x,y,w,h,color,e=.012,solapa=false){
  const coords=(u,t,alto=0)=>{
   const a=x+(u-.5)*w,b=y+h*t-.014*(1-t)*(1-Math.abs(2*u-1))
   return [a,b,z(a,b)+e+.006*sin(u*PI)*t+alto]
  }
  tejer(mesh(g,shell(14,7,(u,t)=>coords(u,t),false),color),'lona')
  const costura=(u,t)=>coords(u,t,.002)
  for(const u of [.045,.955])cord(g,hilo,[costura(u,.95),costura(u,.53),costura(u,.055)],.00145)
  cord(g,hilo,[.045,.27,.5,.73,.955].map(u=>costura(u,.055)),.0015)
  cord(g,solapa?oscuro:miel,Array.from({length:9},(_,i)=>costura(i/8,1)),.004,8)
  if(solapa){
   tejer(mesh(g,shell(12,4,(u,t)=>coords(u,.68+.34*t,.005),false),sesgo),'lona')
   boton(x,y+h*.78,e+.014)
  }else for(const u of [.04,.96])ball(g,miel,...coords(u,.91,.003),.004)
 }
 const base=panel(camisa,0,.506,0,PI,tejido)
 base.name='Camisa · '+tipo
 // Cuello vuelto, tapetas y refuerzos adaptados a la complexión.
 ring(g,punto?oscuro:abrigo?tela:sombra(camisa,.8),0,.493,0,.088,.016,36).rotation.x=PI/2-.19
 if(abrigo){
  const capucha=group(g,'Capucha',0,.428,-.112)
  ball(capucha,tela,0,-.032,-.013,.196,.117,.138,28)
  cord(capucha,sesgo,[[-.17,.006,-.064],[-.114,-.006,-.121],[0,-.028,-.143],[.114,-.006,-.121],[.17,.006,-.064]],.009)
  form(g,tela,[[.438,.133,.125],[.472,.144,.132],[.508,.13,.118],[.51,.083,.087]],36,2)
 }else if(!punto&&tipo!=='blusa'&&!cintura){
  for(const s of [-1,1]){
   const color=peto?nata:aclarar(camisa,.09)
   lock(g,color,[[.135*s,.473,.028,.012],[.105*s,.487,.075,.039,.021],[.081*s,.464,.118,.04,.012],
    [.063*s,.432,.143,.024,.009],[.051*s,.415,.153,.001]],[0,0,1],14,4)
  }
 }
 if(peto||cintura){
  if(peto){
   // El faldón empieza bajo el cinturón. No se duplica el paño por dentro.
   panel(tela,tipo==='florista'?.116:.003,.214,.008,tipo==='florista'?1.18:PI,'lona')
   panel(tela,.204,.41,.011,.774,'lona')
   for(const s of [-1,1]){
    const pts=[[.116*s,.386,.156],[.123*s,.45,.128],[.135*s,.49,.083],[.135*s,.505,0],[.135*s,.489,-.079]]
    for(let i=0;i<=12;i++){
     const x=mix(.128,-.122,i/12)*s,y=mix(.463,.114,i/12)
     pts.push([x,y,-z(x,y)-.011-(s===1?.009:0)])
    }
    lock(g,tipo==='florista'?cuero:tela,pts.map(v=>[...v,.019,.007]),[0,0,1],12,3)
    boton(.115*s,.393,.029)
    linea(hilo,[[.14*s,.403],[.137*s,.324],[.135*s,.226]],.0017,.018)
   }
   linea(hilo,[-.138,-.07,0,.07,.138].map(x=>[x,.402]),.0018,.016)
   if(tipo==='florista'){
    bolsillo(0,.169,.255,.092,oscuro,.024)
    linea(hilo,[[.049,.165],[.049,.207],[.049,.26]],.002,.033)
    for(const [x,col] of [[-.087,'#eb7959'],[-.063,miel]])linea(col,[[x,.257],[x-.007,.296]],.006,.021)
   }else bolsillo(0,.244,.21,.12,oscuro,.021,true)
  }
  panel(oscuro,.098,.138,.017,PI,'lona')
  panel(sesgo,.126,.132,.021)
  // Cantos de la pretina y nudo sobre la espalda.
  for(const y of [.098,.138]){
   const [w,r]=radios(y)
   cord(g,oscuro,Array.from({length:49},(_,i)=>[(w+.013)*sin(i*TAU/48),y,(r+.013)*cos(i*TAU/48)]),.0065,6,1)
  }
  if(tipo!=='jardinera'){
   for(const s of [-1,1]){
    lock(g,tela,[[0,.119,-.193,.012],[s*.052,.141,-.199,.019,.009],[s*.08,.122,-.21,.016,.009],
      [s*.047,.108,-.217,.018,.009],[0,.116,-.208,.009]])
    lock(g,tela,[[0,.116,-.204,.014],[s*.023,.082,-.197,.018,.009],
     [s*.043,.024,-.179,.018,.008],[s*.052,-.028,-.178,.016,.006]])
   }
   ball(g,oscuro,0,.118,-.21,.022,.022,.016)
  }
  if(cintura){
   for(const s of [-1,1])bolsillo(.094*s,.155,.125,.119,camisa,.012)
  }
 }else{
  panel(oscuro,.013,punto?.072:.04,.005)
  panel(sesgo,.025,.03,.007)
  if(abrigo||tipo==='chaqueta'||tipo==='lino'||tipo==='camisa'||tipo==='blusa'){
   const inicio=tipo==='blusa'?.306:.035
   panel(abrigo?oscuro:aclarar(camisa,.12),inicio,.469,.006,.07)
   if(abrigo){
    linea(miel,Array.from({length:22},(_,i)=>[0,.037+.02*i]),.003,.011)
    boton(0,.405)
    for(const s of [-1,1])linea(oscuro,[[.086*s,.11],[.126*s,.15],[.159*s,.204]],.01,.01)
   }else for(let y=.406;y>inicio;y-=.078)boton(0,y,.01,nata)
  }
  if(tipo==='chaqueta'||tipo==='camisa')for(const s of [-1,1])bolsillo(.102*s,.242,.124,.098,aclarar(tela,.035),.012,true)
  if(tipo==='chaleco'){
   for(const s of [-1,1])linea(nata,[[.112*s,.466],[.082*s,.414],[0,.345]],.012,.012)
  }
  if(tipo==='sueter')for(const s of [-1,1])for(let j=0;j<7;j++){
   const y=.089+j*.042
   linea(sesgo,[[s*.067,y],[s*.084,y+.023],[s*.066,y+.047]],.006,.004)
  }
 }
 // Ramita de dos hileras, bordada sobre el propio patrón.
 if(['florista','blusa','lino','chaleco','viento'].includes(tipo)){
  const x=peto?(p.apariencia.collar?.078:0):.097,y=peto?.298:.281,e=peto?.019:.009
  linea(miel,[[x-.018,y],[x,y+.038],[x+.011,y+.077]],.0025,e)
  for(let j=0;j<5;j++){
   const s=j%2?1:-1,a=x+.007*(j-2)+s*.013,h=y+.021+j*.014
   const hoja=ball(g,j%2?miel:nata,a,h,z(a,h)+e,.009,.021,.004)
   hoja.rotation.set(0,a*3.6,-s*.92,'YXZ')
  }
 }
 if(p.apariencia.collar)collar(g,p.apariencia.collar,z,b,peto,abrigo)
}

export function anillosVivero(brazo,c,row){
 const {tipo,camisa,pantalon,manga}=patronVivero(c.perfil)
 const guante=c.perfil.apariencia.guantes
 if(!brazo){
  const costura=aclarar(pantalon,.19)
  for(const [t,w,ao=1,r=1] of [[-.09,.066,.59],[-.053,.09,.78,1.18],[.024,.105,.77,1.26],[.112,.105,.9,1.25],
   [.231,.098,1,1.19],[.346,.09,1,1.1],[.404,.086],[.438,.085],[.482,.083,.89],[.523,.085],[.572,.084],
   [.604,.08,.92],[.621,.084],[.679,.082],[.798,.078],[.843,.08],[.868,.073,.86]])row(t,w,pantalon,ao,r)
  row(.877,.078,costura);row(.925,.078,costura);row(.932,.068,pantalon,.77);row(.94,.054,pantalon,.7);row(.995,.051,pantalon)
  return
 }
 const tela=tipo==='chaleco'?nata:camisa,borde=sombra(tela,.74)
 const holgura=tipo==='blusa'||tipo==='acolchada'?1.1:1
 for(const [t,w] of [[-.17,.001],[-.156,.039],[-.127,.066],[-.083,.085],[-.034,.093],[.012,.096],[.07,.095],[.138,.089],[.188,.086],[.282,.084]])row(t,w*holgura,tela)
 if(manga==='corta'){
  row(.306,.085,borde);row(.348,.085,borde);row(.351,.069,borde,.69)
  row(.354,.066,c.skin,.7);row(.396,.062,c.skin);row(.5,.061,c.skin)
 }else{
  row(.367,.077*holgura,tela);row(.425,.082*holgura,tela);row(.463,.074,tela,.86)
  if(manga==='vuelta'){
   row(.469,.081,borde);row(.493,.082,borde);row(.496,.082,tela)
   row(.535,.08,tela);row(.54,.067,tela,.76);row(.544,.066,c.skin,.72)
  }
 }
 if(manga==='larga'){
  row(.503,.073,tela,.94);row(.56,.078,tela);row(.596,.075,tela)
  row(.636,.079,tela);row(.715,.077,tela);row(.795,.073,tela);row(.837,.077,tela)
  row(.856,.068,borde,.84)
 }else{
  row(.596,.066,c.skin);row(.66,.064,c.skin);row(.77,.053,c.skin);row(.856,.047,c.skin)
 }
 row(.859,.056,guante,.79);row(.878,.058,guante);row(.891,.057,guante)
 row(.893,.057,miel);row(.904,.056,miel);row(.908,.056,guante)
 row(.961,.05,guante);row(.991,.045,guante);row(1.012,.038,guante,.83)
}

export function tejidoExtremidad(obj,p,brazo,rows,n){
 const {tejido,manga,tipo}=patronVivero(p)
 const limite={corta:.351,vuelta:.54,larga:.856}[manga]
 obj.userData.filas=rows.map(r=>r.t)
 const eje=brazo?.53:.70
 tejer(obj,brazo?(tipo==='chaleco'?'lona':tejido):'mezclilla',(x,y,z,i)=>{
  const t=rows[Math.floor(i/n)].t
  if(brazo&&t>limite)return [.02,.02]
  return [x*.124,t*eje]
 })
}
