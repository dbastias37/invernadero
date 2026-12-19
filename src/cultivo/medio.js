import {centro,especies,limitar,suma} from './especies.js'
export const validar=(ok,codigo='INCOMPATIBLE')=>{if(!ok)throw new Error(codigo)}
export const clave=u=>[u.sede,u.soporte,u.columna??0,u.fila??0].join('/')
export const humedad=m=>m.agua/Math.max(.01,m.volumen*.30)
export const objetivo=(f,tipo)=>centro(tipo==='alveolo'?f.germen:f.agua)
export function recipiente(ubicacion,tipo,f,config={}){
  const volumen={alveolo:50,cajon:40000,maceta:1000}[tipo]
  validar(volumen&&f)
  const m={ubicacion,tipo,volumen,capacidad:volumen,profundidadMm:tipo==='cajon'?250:100,
    drenaje:true,medio:tipo==='alveolo'?'fino':f.mineral?'mineral':'base',
    plato:0,topePlato:tipo==='maceta'?60:0,saturacion:0,aire:95,agua:0,
    sol:centro(f.luz),temp:21,ventilacion:.7,humedadAmbiente:55,
    N:58,P:55,K:60,micro:50,ph:centro(f.ph),...config}
  validar(m.capacidad>0&&m.volumen>=0&&m.volumen<=m.capacidad&&m.sol>=0)
  if(config.agua==null)m.agua=m.volumen*.3*objetivo(f,tipo)/100
  return m
}
export function apto(m,tipo,f,vol=0){
  validar(m&&m.tipo===tipo&&m.drenaje&&!m.contaminado&&!m.plato,'DRENAJE')
  validar(m.volumen+vol===m.capacidad&&m.profundidadMm>=({alveolo:30,cajon:200,maceta:70})[tipo],'VOLUMEN')
  validar(tipo==='alveolo'?['disco','fino'].includes(m.medio):
    m.medio===(f.mineral?'mineral':'base'),'MEDIO')
  const [a,b]=tipo==='alveolo'?f.germen:f.agua
  validar(humedad(m)*100>=a-1e-6&&humedad(m)*100<=b+1e-6,'HUMEDAD')
}
export function escurrir(c,m,ml){
  const exceso=Math.max(0,m.agua+ml-.30*m.volumen)
  m.agua+=ml-exceso
  const plato=Math.min(m.topePlato-m.plato,exceso)
  m.plato+=plato;c.balance.drenado+=exceso-plato
  if(exceso)for(const k of ['N','P','K','micro'])m[k]*=Math.exp(-exceso/Math.max(1,m.volumen))
}
export function regar(c,x,consumos){
  const id=x.deposito||'regadera', ml=x.ml
  if(x.accion==='vaciar'){
    const m=c.medios[clave(x.destino)]
    validar(m);c.balance.drenado+=m.plato;m.plato=0;return
  }
  const dep=c.depositos[id]
  validar(dep&&Number.isFinite(ml)&&ml>0)
  if(x.accion==='llenar'){
    validar(dep.agua+ml<=dep.capacidad,'SIN_ESPACIO')
    dep.agua+=ml;c.balance.llave+=ml
    return
  }
  validar(dep.agua>=ml,'SIN_STOCK')
  const destinos=x.destinos??[{destino:x.destino,peso:1}]
  validar(destinos.length&&destinos.every(d=>Number.isFinite(d.peso)&&d.peso>0))
  const total=suma(destinos.map(d=>d.peso))
  let resto=ml
  destinos.forEach(({destino,peso},i)=>{
    const m=c.medios[clave(destino)]
    validar(m&&m.volumen>0,'VOLUMEN')
    const dosis=i===destinos.length-1?resto:ml*peso/total
    escurrir(c,m,dosis);resto-=dosis
  })
  dep.agua-=ml
}
export function secar(c,m,p,dt,protegida){
  const f=especies[p?.especie||m.especie]
  const [a,b]=m.tipo==='alveolo'?f.germen:f.agua
  const calor=limitar(1+(m.temp-21)*.03,.4,1.7),luz=limitar((p?.ppfd||0)/350,0,2)
  const consumo=p?.viable?(.35+.65*limitar(p.desarrolloSeg/f.elegir))*(.85+.15*luz):0
  const evap=.20+.15*m.ventilacion+.1*(1-m.humedadAmbiente/100)
  const tasa=m.volumen*.30*(b-a)/200/(60*f.aviso)*(m.tipo==='alveolo'?1.7:1)*calor
  const perdida=Math.min(tasa*(evap*.8+consumo*.72)*dt,
    Math.max(0,m.agua-(protegida?a*.003*m.volumen:0)))
  m.agua-=perdida
  const hoja=perdida*consumo*.72/(evap*.8+consumo*.72)
  c.balance.consumido+=hoja;c.balance.evaporado+=perdida-hoja
  if(protegida)return
  const anegado=m.plato>0||humedad(m)>.92||!m.drenaje
  m.saturacion=limitar(m.saturacion+(anegado?dt:-2*dt),0,300)
  m.aire=limitar(95-m.saturacion*.28,5,100)
}
// El hueco queda disponible para reposición solo después de colocar o devolver.
export function extraer(m){
  const volumen=Math.min(m.volumen,m.tipo==='alveolo'?50:300)
  const agua=m.agua*volumen/m.volumen
  const bola={...m,agua,volumen,plato:0}
  m.volumen-=volumen;m.agua-=agua
  return bola
}
export function unir(c,m,b){
  validar(m.volumen+b.volumen<=m.capacidad,'VOLUMEN')
  for(const k of ['N','P','K','micro','ph'])
    m[k]=(m[k]*m.volumen+b[k]*b.volumen)/(m.volumen+b.volumen)
  m.volumen+=b.volumen
  escurrir(c,m,b.agua)
}
export function preparar(c,x,consumos,ocupada){
  const {destino,tipo,especie,disco,insumo}=x,f=especies[especie],key=clave(destino)
  validar(f&&!ocupada(key),'OCUPADO')
  const origen=c.medios[key]
  const hueco={alveolo:0,cajon:50,maceta:300}[tipo]
  const capacidad={alveolo:50,cajon:40000,maceta:x.capacidad??1000}[tipo]
  validar(Number.isInteger(capacidad)&&capacidad>hueco&&capacidad<=64000)
  const medio=tipo==='alveolo'?disco?'disco':'fino':f.mineral?'mineral':'base'
  const m=origen??recipiente(destino,tipo,f,{agua:0,volumen:0,capacidad,especie,medio})
  validar(m.tipo===tipo&&m.capacidad===capacidad&&!m.contaminado&&m.drenaje)
  if(!m.volumen)m.medio=medio
  validar(m.medio===medio,'MEDIO')
  const n=m.capacidad-hueco-m.volumen
  validar(n>=0,'VOLUMEN')
  if(n>0){
    validar(insumo,'SIN_STOCK')
    const mineral=tipo==='alveolo'?0:Math.round(n*f.mineral)
    if(mineral){
      validar(x.mineral,'SIN_STOCK')
      consumos.push({id:x.mineral,cantidad:mineral,unidad:'mL'})
    }
    consumos.push({id:insumo,cantidad:medio==='disco'?1:n-mineral,unidad:medio==='disco'?'u':'mL'})
    unir(c,m,recipiente(destino,tipo,f,{volumen:n,capacidad,agua:0}))
  }
  m.especie=especie;c.medios[key]=m
  if(x.hidratar){
    const ml=Math.max(0,m.volumen*.003*objetivo(f,tipo)-m.agua)
    if(ml>0)regar(c,{destino,ml,deposito:x.deposito||'balde'},consumos)
  }
}
