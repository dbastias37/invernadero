import {limiteFPS} from '../qx/reloj.js'

export const filtros=[
 ['grano','Grano de película'],
 ['bloom','Bloom de luces'],
 ['colorido','Realce de color'],
 ['nitidez','Nitidez'],
 ['vineta','Viñeta suave']
]
export const cine={grano:18,bloom:42,colorido:36,nitidez:30,vineta:32}
export const escala3D=(porcentaje,densidad)=>Math.min(densidad,1.5)*porcentaje/100
// Las flechas llegan exactamente a 720p, 900p, etc. en vez de quedarse en
// el porcentaje entero más cercano. En vertical se usa el lado más corto.
export function resolucionVecina(porcentaje,sentido,ancho,alto,densidad){
 const maximo=Math.min(ancho,alto)*escala3D(100,densidad)
 const escalas=[360,480,540,600,720,768,900,1080,1200,1440,1600,1800,2160]
  .filter(px=>px>maximo/2&&px<maximo)
  .map(px=>Math.ceil(px*1e8/maximo)/1e6)
 if(sentido>0)return escalas.find(v=>v>porcentaje)??100
 return escalas.reverse().find(v=>v<porcentaje)??50
}
const entero=(v,min,defecto)=>Number.isFinite(v)?Math.min(100,Math.max(min,Math.round(v))):defecto
export function validarPantalla(prefs){
 prefs.calidad=Number.isFinite(prefs.calidad)?Math.min(100,Math.max(50,prefs.calidad)):100
 prefs.fps=limiteFPS(prefs.fps)
 prefs.mostrarFPS=prefs.mostrarFPS===true
 prefs.protegerFPS=prefs.protegerFPS!==false
 for(const [id] of filtros)prefs[id]=entero(prefs[id],0,0)
}

// Solo se cuentan cuadros presentados durante el recorrido. No penalizar
// la carga, los menús ni los visores que redibujan únicamente al interactuar.
export function medirFluidez(){
 let inicio=null,cuadros=0,lentos=0,estables=0,pausados=false,reintento=5,referencia=60
 function cortar(){inicio=null;cuadros=lentos=estables=0}
 function reiniciar(){cortar();pausados=false;reintento=5;referencia=60}
 function cuadro(ahora,limite,proteger){
  if(inicio===null){inicio=ahora;return}
  cuadros++
  const ms=ahora-inicio
  if(ms<1000)return
  const fps=cuadros*1000/ms
  inicio=ahora;cuadros=0
  if(proteger){
   // Proteger también los refrescos altos que el equipo realmente alcanza.
   referencia=Math.max(referencia,fps)
   const objetivo=Math.min(limite||referencia,referencia)
   lentos=fps<objetivo*.87?lentos+1:0
   estables=fps>=objetivo*.96?estables+1:0
   if(!pausados&&lentos>=2){pausados=true;estables=0}
   else if(pausados&&estables>=reintento){
    pausados=false;lentos=estables=0
    reintento=Math.min(60,reintento*3)
   }
  }
  return Math.round(fps)
 }
 return {cuadro,cortar,reiniciar,get pausados(){return pausados}}
}
