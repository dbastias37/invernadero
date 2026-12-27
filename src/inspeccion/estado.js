import {malezaDe} from '../cuidados/malezas.js'
import {estresPoda,consejoPoda,actividad} from '../poda/formacion.js'
// Solo lecturas de la campaña. La lupa no realiza controles de la sonda.
import {fase,broteActivo} from '../cuidados/motor.js'
import {problemas} from '../cultivo/sanidad.js'
import {porClave,etapa} from '../vivero/catalogo.js'
import {humedad} from '../bancales/rosetas.js'

export function lectura(p,titular=p){
 const e=porClave.get(p.clave),c=titular.cuidados||{},f=fase(e,p)
 const [min,max]=humedad(titular),agua=titular.agua
 const seco=agua<min,mojado=agua>max
 const {foco=null,intensidad=0}=broteActivo(titular)||{}
 const faltas=[],exceso=[]
 if(!e.aerea)for(const [k,n] of Object.entries({N:'nitrógeno',P:'fósforo',K:'potasio',micro:'micronutrientes'})){
  if(c[k]<f[k][1])faltas.push(n)
  if(c[k]>f[k][2])exceso.push(n)
 }
 const suelo=[]
 if(c.aire<f.aire[1])suelo.push('Poca aireación')
 if(c.ph<f.ph[1]||c.ph>f.ph[2])suelo.push('pH fuera de rango')
 if(c.sales>0)suelo.push('Acumulación de sales')
 if(c.maleza)suelo.push('Maleza · '+malezaDe(titular).nombre+'. Al salir, tira hacia arriba con la mano libre.')
 const consejo=seco?(e.aerea?'Pulveriza las hojas.':'Necesita riego.'):mojado?'Deja que escurra.':'Humedad adecuada.'
 const datos=agua==null?'Sin medición de humedad.':consejo+' Rango '+min+'–'+max+' %.'
 const alerta=faltas.length?'Falta de '+faltas.join(', ')+'.':exceso.length?'Exceso de '+exceso.join(', ')+'.':''
 const estres=Math.max(c.estres??0,estresPoda(p))
 const aviso=alerta||titular.avisoLuz||(!e.aerea&&suelo.length?suelo.join(' · '):'')||
  (seco||mojado?consejo:consejoPoda(p)||actividad(p)||(estres>=25?'En recuperación. Revisa el sustrato y la luz.':c.cicatriz?'Quedan marcas de un foco anterior.':'Sin señales de estrés activo.'))
 const plaga=foco?problemas[foco]:null
 const sanidad=plaga?(c.confirmado?plaga.nombre+' · '+(c.barrera?'Aplica el tratamiento.':'Instala el aro de aislamiento.'):
  plaga.senal+'. '+(titular.cuarentena?'Confirma con la sonda.':'Al salir, arrastra sobre las hojas para limpiar.')):
  titular.tratada?'Tratamiento aplicado. Controles limpios '+(c.revisiones||0)+'/2.':'Sin focos visibles.'
 const base=e.aerea?'Corcho': 'Tierra'
 const medio=e.aerea?'Soporte de corcho. '+datos:[datos,...suelo,alerta].filter(Boolean).join(' ')
 const nombre=p.edad<1?e.inicio:p.edad<2?'Brote':'Planta'
 const textos={
  planta:[etapa(e,p),foco||titular.tratada?sanidad:aviso],
  tejido:[nombre==='Planta'?'Tejido vegetal':nombre,aviso],
  hoja:['Haz de la hoja',aviso],enves:['Envés de la hoja',foco?sanidad:aviso],
  foco:[c.confirmado&&plaga?plaga.nombre:'Indicios',sanidad],suelo:[base,medio],
  flor:['Flor o fruto',aviso]
 }
 return {e,c,p,titular,agua,foco,intensidad,estres,seco,mojado,alerta,faltas,base,nombre,textos,datos,aviso}
}
