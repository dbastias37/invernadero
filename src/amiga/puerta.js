import {MathUtils} from 'three'
import {muestra} from './descenso.js'
const {smoothstep:r}=MathUtils

export const inicio=8.98,fin=12.42,toques=[9.99,11.16]
export const distanciaVidrio=34.4
// Centímetros desde el punto donde se detiene a maullar, +Z hacia el vidrio.
// Primero recoge las patas bajo la cadera. Al alzarse gira el tronco entero.
const tronco=[
 // tiempo, cadera (z,y), hombros (z,y)
 [0,-12,20.3,11,20],
 [.16,-11,15.6,11,18.3],
 [.31,-5,15.4,14.9,26.9],
 [.49,5.5,16.4,18.7,35.2],
 [.64,12.8,20.6,20.9,42],
 [.82,14.9,22.65,21.1,44.8]
]
const pasos=[
 [[0,-10.6,1.55],[.13,-10.6,1.55],[.23,-3,5.3],[.30,3,1.55],[.54,3,1.55],[.61,9,4.7],[.73,14,1.55]],
 [[0,-10.6,1.55],[.31,-10.6,1.55],[.415,3.5,6.5],[.535,17,1.55]]
]
// Los dedos giran hacia arriba antes de franquear el zócalo de madera.
const manos=[
 [0,13.1,1.55,0],[.16,13.1,1.55,0],[.31,20,11,-.19],
 [.49,26,28,-.96],[.61,29.4,39,-1.44],[.79,distanciaVidrio-1.61,50,-Math.PI/2]
]

export function posturaPuerta(t){
 if(t<inicio||t>fin)return
 const u=Math.min(t-inicio,(fin-t)*.94),alza=r(u,.16,.82)
 const [ca,cy,pe,py]=muestra(tronco,u)
 // Mantener el origen y su sombra bajo el punto medio del tronco.
 const centro=(ca+pe+1)*.5
 const [primero,segundo]=toques
 const alcance=r(t,primero-.27,primero)*(1-r(t,primero+.21,primero+.66))
  +r(t,segundo-.32,segundo)*(1-r(t,segundo+.2,segundo+.54))
 const [z,y,giro]=muestra(manos,u)
 const patas=[[z-centro,y],[z-centro-alza*3.6*(1-alcance),y+alza*(5+11.75*alcance)]]
 for(const tabla of pasos){
  const [z,y]=muestra(tabla,u)
  patas.push([z-centro,y])
 }
 return {centro,alza,alcance,ca:ca-centro,cy,pe:pe-centro,py,patas,giro,
  peso:r(u,0,.16),cuello:r(u,.1,.62)}
}
