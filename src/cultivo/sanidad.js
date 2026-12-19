import {especies,limitar,azar,centro} from './especies.js'
import {validar,clave} from './medio.js'

const regla=(nombre,organo,senal,revision,manejo,accion,riesgo,desde=1,huespedes='*',transmite=false)=>
  ({nombre,organo,senal,revision,manejo,accion,riesgo,desde,huespedes,transmite})
export const problemas={
  pulgon:regla('Pulgón','brote','Brotes pegajosos y curvos','Revisar envés','retirar','Retirar el grupo','Revisa los brotes nuevos',1,['manojo','flor','papas','racimo','espiga'],true),
  acaros:regla('Ácaros','envés','Punteado pálido y hebras finas','Ampliar el envés','limpiar','Limpiar el envés','Pueden volver en aire seco',2,'*',true),
  oidio:regla('Oídio','haz','Parches de polvo blanco','Comparar ambas caras','ventilar','Separar y ventilar','Vigila la circulación',2,['manojo','flor','papas','racimo','espiga'],true),
  hipoxia:regla('Hipoxia','raíz','Está húmeda, pero le falta aire','Mirar plato y raíces','drenar','Vaciar plato y airear','Revisar el drenaje antes de regar',0),
  nitrogeno_bajo:regla('Nitrógeno bajo','hoja vieja','Hojas viejas pálidas','Revisar el historial de N','nutrir','Reponer nitrógeno','No repetir si ya hay reservas'),
  hierro_inaccesible:regla('Hierro inaccesible','hoja nueva','Amarillo entre nervaduras nuevas','Revisar pH y raíces','corregir','Ajustar el medio','Comprueba los micronutrientes',2),
  exceso_luz:regla('Exceso de luz','haz','Bordes secos del lado expuesto','Medir pico y dosis','sombrear','Desplegar sombra','Las manchas antiguas persisten'),
  falta_luz:regla('Falta de luz','tallo','Tallo largo e inclinado','Medir dosis diaria','despejar','Buscar una zona clara','El porte anterior se conserva'),
  maleza:regla('Maleza','suelo','Un brote ajeno junto a la base','Seguir el tallo hasta el suelo','desmalezar','Sacar con raíz','Revisar el sector por rebrotes',0)
}
const admite=(p,r)=>p.indice>=r.desde&&(r.huespedes==='*'||r.huespedes.includes(especies[p.especie].producto))
const transmisibles=Object.keys(problemas).filter(k=>problemas[k].transmite)
export function detectar(p,tipo,severidad,t,emitir,latencia=0){
  const r=problemas[tipo]
  if(!r||!admite(p,r)||p.problemas[tipo])return
  p.problemas[tipo]={severidad,detectado:t,latenteHasta:t+latencia,revisiones:0}
  if(r.transmite){
    p.cuarentena=true;p.venta='retirada'
  }
  emitir('riesgo_detectado',{id:p.id,tipo,organo:r.organo,retirar:r.transmite},t)
}
export function inspeccion(p){
  const tipo=Object.keys(p.problemas).sort((a,b)=>p.problemas[b].severidad-p.problemas[a].severidad)[0]
  if(tipo)return {...problemas[tipo],tipo,...p.problemas[tipo]}
  return null
}
export function fichaVisual(p){
  const sintomas=Object.entries(p.problemas).map(([tipo,s])=>({tipo,severidad01:s.severidad/100,
    organo:problemas[tipo].organo,semilla:Math.floor(azar(p.semillaVisual+tipo)*1e6)}))
  const organos=p.organos.map(o=>({...o,apertura01:limitar((p.desarrolloSeg-o.nace)/o.duracion)}))
  return {id:p.id,sku:p.sku,variante:p.variante,especie:p.especie,semillaVisual:p.semillaVisual,
    fase:p.fase,progreso01:p.progreso01,salud:p.salud,humedad01:p.humedad01,sintomas,organos}
}
// Nunca se propagan los cambios que se acaban de aplicar.
export function sanidad(c,sede,emitir){
  const t=c.seg
  const plantas=Object.values(c.plantas).filter(p=>p.ubicacion.sede===sede&&!p.enMano&&p.viable&&!p.final)
  const vecinos=new Map(plantas.map(p=>[clave(p.ubicacion),p]))
  const altas=[]
  for(const p of plantas){
    const m=c.medios[clave(p.ubicacion)],f=especies[p.especie].fases[p.indice]
    const causas={hipoxia:m.aire<f.aire[1],nitrogeno_bajo:m.N<f.N[1],
      hierro_inaccesible:m.ph>f.ph[2]+.3||m.micro<f.micro[1],
      exceso_luz:f.luz&&(p.dli>f.luz[2]||p.ppfd>f.pico||p.oscuridadH<f.oscuridadH),
      falta_luz:f.luz&&p.dli<f.luz[1],maleza:m.maleza}
    for(const [k,activa] of Object.entries(causas)){
      if(activa)altas.push([p,k,25,0])
      else if(p.problemas[k])p.problemas[k].tratado=true
    }
    // Un ejemplar del exterior puede llegar con una exposición documentada.
    // El calendario de A la proyecta en la celda. Nunca nace de la genética.
    for(const tipo of transmisibles){
      if(p.aislada||p.problemas[tipo]||!admite(p,problemas[tipo]))continue
      let puntos=m.presionExterior?.[tipo]??0
      if(m.tipo==='cajon'&&!m.barrera){
        const u=p.ubicacion
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
          if(!dx&&!dy)continue
          const key=clave({...u,columna:(u.columna??0)+dx,fila:(u.fila??0)+dy})
          const q=vecinos.get(key),s=q?.problemas[tipo]
          if(!s||q.aislada||c.medios[key].barrera||s.tratado||(s.latenteHasta??0)>=t)continue
          if(tipo==='oidio'&&q.especie!==p.especie)continue
          puntos+=.1*(dx&&dy?.35:1)*s.severidad
        }
      }
      const ambiente=tipo==='oidio'?(1-m.ventilacion)*2*(m.humedadAmbiente/55):
        tipo==='acaros'?limitar((100-m.humedadAmbiente)/45,.3,2):1
      const valor=(p.exposicion[tipo]||0)+(puntos?puntos*ambiente*(p.susceptibilidad??1)*(p.prevencion ? .5 : 1):-3)
      p.exposicion[tipo]=Math.max(0,Math.round(valor*1e6)/1e6)
      if(valor>=30)altas.push([p,tipo,15,300])
    }
  }
  for(const [p,k,s,latencia] of altas)detectar(p,k,s,t,emitir,latencia)
  for(const p of plantas){
    for(const [tipo,s] of Object.entries(p.problemas)){
      if(!s.tratado)continue
      if(!problemas[tipo].transmite&&altas.some(([q,k])=>q===p&&tipo===k)){s.tratado=false;s.revisiones=0;continue}
      s.severidad=Math.max(0,s.severidad-35)
      if(!s.severidad&&++s.revisiones>=2){
        p.cicatrices.push({tipo,organo:problemas[tipo].organo,seg:t})
        p.historial.push({seg:t,texto:'Recuperación · '+problemas[tipo].nombre})
        delete p.problemas[tipo];p.exposicion[tipo]=0
      }
    }
    p.cuarentena=!!p.aislada||transmisibles.some(k=>p.problemas[k])
  }
}
export function tratar(c,p,x,consumos){
  const m=c.medios[clave(p.ubicacion)],f=especies[p.especie]
  validar(!p.enMano,'OCUPADO')
  if(x.accion==='aislar'||x.accion==='reintegrar'){
    p.aislada=x.accion==='aislar'
    p.cuarentena=p.aislada||transmisibles.some(k=>p.problemas[k])
    if(p.cuarentena)p.venta='retirada'
  }else if(x.accion==='prevenir')p.prevencion=true
  else{
    const s=p.problemas[x.tipo],r=problemas[x.tipo]
    validar(s&&r)
    if(x.accion==='revisar'){s.confirmado=true;return}
    validar(s.confirmado&&x.accion===r.manejo&&!s.tratado)
    switch(x.accion){
      case 'ventilar':m.ventilacion=.95;break
      case 'drenar':c.balance.drenado+=m.plato;m.plato=0;m.drenaje=true;break
      case 'corregir':m.ph=centro(f.ph);if(m.micro<25)abonar(m,'micro',x,consumos);break
      case 'nutrir':abonar(m,'N',x,consumos);break
      case 'desmalezar':m.maleza=false;break
      case 'despejar':case 'sombrear':m.sol=centro(f.luz);m.oclusion=0;m.transmision=1;m.muestras=[1];break
    }
    s.tratado=true
  }
  p.historial.push({seg:c.seg,texto:problemas[x.tipo]?.accion??x.accion})
}
export function abonar(m,k,x,consumos){
  validar(['N','P','K','micro'].includes(k)&&x.insumo)
  m[k]=Math.min(100,m[k]+35)
  consumos.push({id:x.insumo,cantidad:1,unidad:'u'})
}
