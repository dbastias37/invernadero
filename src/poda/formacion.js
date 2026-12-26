// Simulación de juego. Un día de la campaña son 24 horas de 120 s.
// No hay temporizadores del navegador ni un recorrido de las ramas por tic.
export const dia=2880
const acotar=x=>Math.max(0,Math.min(1,x))
const perfiles=new Map()
function registrar(claves,tipo,alto,dias,hoja,ancho,verde){
 for(const clave of claves)perfiles.set(clave,{tipo,alto,dias,hoja,ancho,verde})
}
registrar(['O001'],'tagete',.26,1.15,.049,.007,0x437d34)
registrar(['O021'],'lavanda',.29,1.3,.046,.004,0x719579)
registrar(['F038'],'albahaca',.38,1,.077,.028,0x599830)
for(let j=0;j<5;j++)registrar(['F05'+(j+5)],'aroma',[.285,.158,.432,.319,.377][j],1.12,
 [.032,.012,.038,.069,.053][j],[.011,.003,.002,.017,.015][j])
// Las familias 5, 6 y 11 comparten la estructura de sus respectivas mallas.
// Se excluyen gazanias, palmas y rosetas. No se corta su centro como un arbusto.
export function perfil(e){
 if(!e)return
 const base=perfiles.get(e.clave)
 if(base)return base
 if(e.familia===6&&e.clave!=='O029'){
  const [h,,,l,w]=e.porte
  return {tipo:'jardin',alto:h/1000,dias:1.22,hoja:l/1000,ancho:w/1000,verde:e.verde}
 }
 if(e.familia===5||e.familia===11&&/^O0(6[4-9]|7[123])$/.test(e.clave)){
  const fruta=e.familia===5,j=fruta?3:4,a=e.perfil
  return {tipo:fruta?'frutal':'nativa',alto:a[0]/1000,dias:1.48,hoja:a[j]/1000,ancho:a[j+1]/1000,verde:a[7]}
 }
}

export const estresPoda=p=>100*acotar(((p?.cargaPoda||0)-32)/68)
export const prever=(p,coste)=>Math.round(estresPoda({cargaPoda:(p.cargaPoda||0)+coste}))
export const estresFuerte=65
export const yemaActiva=(c,lado)=>!c.unica||lado===c.unica
export function cargar(p,coste){
 p.cargaPoda=Math.min(100,(p.cargaPoda||0)+coste)
}
export const costeHoja=n=>Math.max(2.5,Math.min(26,100/n))
export function consejoPoda(p){
 const n=Math.round(estresPoda(p))
 return n?'Estrés de poda '+n+' % · Deja que se recupere con agua y luz.':''
}

// Integral de clamp((carga-a)/b). La carga baja linealmente en tiempo
// favorable. El mismo intervalo da el mismo resultado al dormir o al jugar.
function integral(x,a,b){
 const u=Math.max(0,x-a)
 return u>b?u-b/2:u*u/(2*b)
}
export function avanzarPoda(p,paso){
 const f=p.formacion,x=p.cargaPoda||0
 if(!x&&(!f||f.reloj>=f.fin))return paso
 if(paso<=0||p.muerta||p.cuarentena)return 0
 const tasa=38/dia,y=Math.max(0,x-paso*tasa)
 const sobre=(integral(x,32,68)-integral(y,32,68))/tasa
 const trabajo=paso-.78*sobre
 if(y)p.cargaPoda=y
 else delete p.cargaPoda
 if(!f)return trabajo
 if(f.reloj<f.fin){
  const delta=Math.min(f.fin-f.reloj,trabajo/dia)
  f.reloj=Math.min(f.fin,f.reloj+delta)
  f.ensanche=Math.min(f.meta,f.ensanche+delta*.21)
 }
 const desvio=(integral(x,0,45)-integral(y,0,45))/tasa
 return Math.max(0,trabajo-.19*desvio)
}
export function progreso(f,c){
 const u=acotar((f.reloj-c.t)/c.duracion)
 return u*u*(3-2*u)
}
export function actividad(p){
 const f=p?.formacion
 if(!f)return ''
 return f.reloj<f.fin?'Rebrote en curso · '+Math.floor(100*(1-(f.fin-f.reloj)/f.ciclo))+' %':'Copa estable'
}

// Nudos en coordenadas relativas a la poligonal realmente dibujada.
// Una fila = una sola punta viva. Un corte la sustituye por dos axilas
// cuando se han desarrollado. No se pueden recortar yemas recién abiertas.
export function opciones(p,e){
 const info=perfil(e),t=p.edad
 if(!info||t<3.5||p.caso||p.lugar==='rescate'||p.lugar==='vecinal'||p.lugar?.startsWith('celda-'))return []
 const f=p.formacion,cortes=f?.cortes||{},raiz=cortes.a
 const k=+p.clave.slice(1),tipo=info.tipo
 const lista=[]
 function sumar(id,bajo,alto,insercion=0,orden=0){
  if(insercion>(raiz?.u??1)+1e-8)return
  const c=cortes[id]
  if(c){
   if(c.n&&orden<3&&f.reloj-c.t>=1-1e-9&&progreso(f,c)>=.78){
    for(const lado of ['l','r'])if(yemaActiva(c,lado))sumar(id+lado,.42,.71,0,orden+1)
   }
   return
  }
  const arbol=id==='a'
  const lugares=arbol?[1,2]:[0,1,2]
  for(const n of lugares){
   if(n&&(orden>=3||(f?.pares||0)>=14))continue
   const u=n===0?0:n===1?bajo:alto
   const coste=(arbol?(n===2?21:30):n===2?12:n?17:24)*(orden?.8:1)
   const nombre=!n?'Raleo':arbol?(n===2?'Corte apical':'Rebaje apical'):(n===2?'Despunte lateral':'Rebaje lateral')
   lista.push({id,n,u,coste,orden,nombre})
  }
 }
 if(tipo==='albahaca'){
  sumar('a',.5,.75)
  for(let i=1;i<=6;i++)if(t>=3.94+.291*i)sumar('r'+i,.5,.75,.16+.13*Math.floor((i-1)/2))
 }else if(tipo==='tagete'||tipo==='lavanda'||tipo==='aroma'){
  const lav=tipo==='lavanda',tag=tipo==='tagete'
  const count=tag?5:lav?11:k===57?12:9
  for(let i=0;i<count;i++){
   if(i&&t<(lav?2.97+i*.29:tag?3.37+i*.62:1.56+i*.26))continue
   const N=Math.floor(2+suave(t,.84,6.38)*(k===57?17:k===56?11:6))
   const z=(1-.17*suave(t,4.8,6.11))/(N+.33)
   sumar(i?'r'+i:'a',lav?.447:tag?.34:Math.ceil(.49*N)*z,lav?.804:tag?.68:Math.ceil(.79*N)*z)
  }
 }else if(tipo==='jardin'){
  const N=e.porte[2],K=[27,33,34,35,36].includes(k)?10:7
  sumar('a',Math.ceil(.5*K)/K,(K-1)/K)
  for(let i=0;i<N;i++){
   const origen=(1+Math.floor((K-1)*i/N))/K
   if(t>1.96+origen*2.1)sumar('r'+i,[33,35,38,41,43].includes(k)?.375:.5,.75,origen)
  }
 }else if(tipo==='nativa'){
  const N=e.perfil[2],T=e.perfil[3],inicio=k===65?.09:k===73?.26:k===66?.27:.33
  sumar('a',k===64||k===73?.49:.59,k===64||k===73?.74:.79)
  for(let i=0;i<N;i++)sumar('r'+i,.23+.755*Math.floor((T-1)*.44)/(T-1),.23+.755*Math.min(T-2,Math.ceil((T-1)*.68))/(T-1),inicio+(.93-inicio)*i/(N-1))
 }else{
  const N=e.perfil[2],B=e.perfil[8],arb=k===71||k===72||k===89
  // En un frutal de varios pies el primer vástago hace de guía, sin
  // descabezar el tocón ni interferir con el injerto.
  if(!arb)sumar('a',.558,.822)
  const z=[81,82,83,87].includes(k)?.49:k>=73&&k<=78?.79:.94
  const hojas=k===88?3:k===72?7:k===90?6:8
  for(let i=0;i<N;i++){
   const origen=arb?0:B+z*(1-B)*i/(N-1)
   sumar(arb&&!i?'a':'r'+i,.21+.78*Math.floor(hojas*.55)/hojas,.21+.78*Math.floor(hojas*.81)/hojas,origen)
  }
 }
 return lista
}
function suave(x,a,b){
 const u=acotar((x-a)/(b-a))
 return u*u*(3-2*u)
}

export function formar(p,e,id,n){
 const seleccion=opciones(p,e).find(z=>z.id===id&&z.n===n)
 if(!seleccion)return {error:'Elige un nudo vivo. Espera a que se desarrollen las yemas.'}
 if(p.muerta||p.cuarentena||p.recogida||p.reserva||p.plaga||p.tratada)
  return {error:'Termina los cuidados, la reserva o la cosecha antes de dar forma.'}
 const {u,coste,orden,nombre}=seleccion
 const f=p.formacion??={reloj:0,fin:0,ensanche:0,meta:0,cortes:{},pares:0,total:0}
 const duracion=perfil(e).dias*(1+.06*orden)
 const c=f.cortes[id]={n,u,t:f.reloj,duracion,edad:p.edad}
 cargar(p,coste)
 const estres=estresPoda(p)
 // Bajo estrés fuerte la planta sólo sostiene una de las dos yemas.
 // Conservar el lado impide volver a sortearlo al mover o cargar la maceta.
 if(n&&Math.round(estres)>=estresFuerte)c.unica=((p.semillaVisual||0)+id.charCodeAt(id.length-1))%2?'l':'r'
 f.total++
 if(n)f.pares++
 f.meta=Math.min(.34,f.meta+(id==='a'?.17:n?.065:.042)*(1-estres/100))
 f.fin=Math.max(f.fin,f.reloj+(n?duracion:.42))
 f.ciclo=f.fin-f.reloj
 return {mensaje:nombre+' · '+(consejoPoda(p)||(n?'Dos yemas crecerán bajo el corte.':'Las ramas restantes ganarán espacio.'))}
}
