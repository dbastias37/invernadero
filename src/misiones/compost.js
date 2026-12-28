import {grupo,hacia,paso} from './lista.js'

const destino={x:19.76,y:.65,z:6.6,nombre:'Compostera'}
const reloj=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')

// Los identificadores de cada etapa permiten asociar la narrativa después.
// El progreso depende de los materiales y del reloj de la partida.
export function tutorialCompost(e,c){
 const v=e.vivero,lote=v.compost,practica=e.id==='ensayo-compost'
 if(!e.mundo?.compras?.compostera||e.id==='ensayo-feria'||lote?.tutorialCompleto&&!practica)return
 const n=lote?.paso||0,fin=!!lote?.tutorialCompleto
 const hojas=c.util==='bolsa0',listo=hojas||v.restosOrganicos>0
 const falta=n===2?Math.max(0,Math.ceil(lote.lista-e.tiempo)):0
 const gesto=c.tactil?'Desliza desde Usar':'Arrastra con el clic'
 const ayuda=practica?'Ya tienes los restos de una cosecha.':hojas?'Lleva la bolsa de hojas al fondo del invernadero.':
  c.util?'Deja lo que llevas y vuelve con las manos libres.':'Los restos están disponibles junto al basurero del fondo.'
 const pasos=[
  paso('Reúne restos vegetales',listo||n>0||fin,'Usa restos de cosecha o la bolsa de hojas del salón. También sirven los descartes de la feria. La greda va al basurero.'),
  hacia(destino,paso('Carga la compostera',n>0||fin,ayuda+' '+gesto+' hacia abajo sobre la compostera.')),
  hacia(destino,paso('Gira la manivela',n===2||fin,gesto+' de lado a lado para airear la mezcla.')),
  paso('Deja reposar la mezcla'+(falta?' · '+reloj(falta):''),n===2&&!falta||fin,practica?'En la práctica son 8 segundos. En campaña son 3 minutos.':'Puedes seguir trabajando durante los 3 minutos de reposo.'),
  hacia(destino,paso(fin?'Recogiste 3 L de compost':'Recoge 3 L de compost',fin,gesto+' hacia abajo. El compost se suma al saco de sustrato.'))
 ]
 const g=grupo('compost','Tutorial · Compost',pasos)
 g.etapa=['material','carga','aireacion','reposo','recogida'][g.actual]||'completo'
 if(fin)g.titulo='Tutorial completado'
 return g
}
