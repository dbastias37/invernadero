import {etapa} from '../vivero/catalogo.js'
import {celda} from '../vivero/motor.js'
import {limiteCosecha,faseCosecha} from '../cosechas/motor.js'
import {ritmoCultivo} from '../aereas/ramas.js'
import {factorRaiz} from '../jardineras/catalogo.js'
import {humedad} from '../bancales/rosetas.js'
import {lectura} from '../inspeccion/estado.js'
import {fase,nombresNPK} from '../cuidados/motor.js'
import {fresco} from '../cuidados/ficha.js'

export const nombres={vida:'Vida',estres:'Estrés',agua:'Agua',...nombresNPK,micro:'Micronutrientes'}
export const nutrientes=['N','P','K','micro']
const pct=n=>Math.max(0,Math.min(100,Math.round(n)))
const inicial=fresco()

// El primer impacto visible ya resolvió la oclusión. Ni la pared de la
// maceta ni un cartel son suelo aunque pertenezcan al mismo recipiente.
export function zonaVisible(objeto){
 for(let n=objeto;n;n=n.parent){
  if(n.userData.ejemplarId!=null)return 'planta'
  if(n.userData.sustrato)return 'tierra'
 }
 return null
}

function suelo(d){
 const {c,e,seco,mojado,agua,titular}=d,f=fase(e,titular)
 if(seco||agua===humedad(titular)[0])return {titulo:'Falta de agua',texto:'Riega poco a poco hasta alcanzar el rango ideal.',producto:'agua'}
 if(mojado||c.aire<f.aire[1])return {titulo:mojado?'Exceso de agua':'Poca aireación',texto:'Deja escurrir y airea la tierra con la horquilla.',producto:mojado?'agua':null}
 if(c.sales>0||nutrientes.some(k=>c[k]>f[k][2]))return {titulo:'Exceso de sales',texto:'Airea la tierra antes de volver a fertilizar.'}
 for(const k of nutrientes)if(c[k]<f[k][1])return {titulo:'Falta de '+nombres[k].toLowerCase(),texto:'Aplica una dosis del frasco '+(k==='micro'?'de micronutrientes':k)+' del carro de cuidados.',producto:k}
}
function planta(d){
 const {titular:p,e,foco,textos,estres,datos}=d
 if(p.muerta)return {titulo:'Sin vida',texto:'Retira la planta.'}
 if(foco||p.tratada)return {titulo:foco?'Revisa las hojas':'En observación',texto:textos.planta[1]}
 if(e.aerea)return {titulo:'Soporte de corcho',texto:datos}
 if(p.avisoLuz)return {titulo:'Iluminación',texto:p.avisoLuz}
 if(p.cargaPoda>32)return {titulo:'Estrés por poda',texto:'Evita nuevos cortes y mantén estables el riego y la luz.'}
 if(estres>=25)return {titulo:'En recuperación',texto:'Revisa el sustrato y la luz antes de podar.'}
}

// Estimación de la próxima etapa al ritmo actual, sin avanzar la partida.
export function datosFicha(s,p,titular,zona){
 const d=lectura(p,titular),{e,c,agua,estres}=d,rango=humedad(titular)
 const valores={vida:pct(p.salud??titular.salud??100),estres:pct(estres),agua:pct(agua)}
 for(const k of nutrientes)valores[k]=pct(c[k]??inicial[k])
 const nombre=e.nombre
 if(zona==='tierra')return {nombre,valores,humedad:rango,consejo:suelo(d),
  riego:agua<=rango[0]?'Necesita riego':d.mojado?'No riegues más':'Riego al día'}
 const i=Math.floor(p.edad),fin=celda(titular.lugar)?3:p.manual?limiteCosecha(p):7
 const completa=p.edad>=fin,base=e.segundos/5
 const duracion=p.manual&&i>=5?faseCosecha(p,i)||base:e.fasesSeg?.[i]||base
 const factor=titular.manual?Math.min(titular.factorLuz??1,titular.factorCuidados??1):1
 const ritmo=factor*factorRaiz(s,titular.lugar)*(titular.plaga?.32:1)*ritmoCultivo(p)
 const estado=titular.muerta?'espera':completa?'completa':agua<=rango[0]||d.mojado?'detenida':ritmo>0?'activa':'espera'
 return {nombre,valores,estado,actual:etapa(e,p),siguiente:completa?null:etapa(e,{edad:i+1}),
  segundos:estado==='activa'?Math.ceil((i+1-p.edad)*duracion/ritmo):null,
  limite:completa&&fin<7?(fin===3?'Lista para trasplantar':'Revisa el espacio de cultivo'):null,
  aerea:e.aerea,consejo:planta(d)}
}
