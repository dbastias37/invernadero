import {instalada} from '../obras/compostaje.js'
import {grupo,hacia,paso} from './lista.js'

const destino={x:19.76,y:.65,z:6.6,nombre:'Compostera'}

// Los identificadores de cada etapa permiten asociar la narrativa después.
// El progreso depende de los materiales y del reloj de la partida.
export function tutorialCompost(e,c){
 const v=e.vivero,lote=v.compost,practica=e.id==='ensayo-compost'
 const equipo=instalada(e.mundo?.compras)
 if(!equipo||e.id==='ensayo-feria'||lote?.tutorialCompleto&&!practica)return
 const n=lote?.paso||0,fin=!!lote?.tutorialCompleto
 const hojas=c.util==='bolsa0',listo=hojas||v.restosOrganicos>0
 const falta=n===2&&e.tiempo<lote.lista
 const gesto=c.tactil?'Desliza desde Usar':'Arrastra con el clic'
 const ayuda=practica?'Ya tienes los restos de una cosecha.':hojas?'Lleva la bolsa de hojas al fondo del invernadero.':
  c.util?'Deja lo que llevas y vuelve con las manos libres.':'Los restos están disponibles junto al basurero del fondo.'
 const pasos=[
  paso('Reúne restos vegetales',listo||n>0||fin,'Usa restos de cosecha o la bolsa de hojas del salón. También sirven los descartes de la feria. La greda va al basurero.'),
  hacia(destino,paso('Carga la compostera',n>0||fin,ayuda+' '+gesto+' hacia abajo para cargar'+(equipo.automatica?' e iniciar el ciclo automático.':'.'))),
  ...equipo.automatica?[]:[hacia(destino,paso('Gira la manivela',n===2||fin,gesto+' de lado a lado para airear la mezcla.'))],
  paso('Espera a que se llene la barra verde',n===2&&!falta||fin,'Puedes seguir trabajando. Apunta a la compostera para ver cómo avanza la mezcla.'),
  hacia(destino,paso(fin?'Recogiste 3 L de compost':'Recoge 3 L de compost',fin,gesto+' hacia abajo. El compost se suma al saco de sustrato.'))
 ]
 const g=grupo('compost','Tutorial · Compost',pasos)
 g.etapa=fin?'completo':n===2?falta?'reposo':'recogida':n===1?'aireacion':listo?'carga':'material'
 if(fin)g.titulo='Tutorial completado'
 return g
}
