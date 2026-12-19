import {readFile,writeFile} from 'node:fs/promises'
import {manifiesto,equivalencias} from '../../src/estudio/manifiesto.js'
import {fichas,etapas} from '../../src/estudio/fichas.js'
import {clips} from '../../src/estudio/gestos.js'

const m=JSON.parse(await readFile('assets/estudio/medidas.json','utf8'))
const filas=manifiesto.map(o=>({
 ...o,skuComercial:o.skuComercial??o.sku,
 medicion:m[o.sku]??null,
 visor:m[o.sku]?'Estudio_02B.html#'+o.sku:null,
 foto:m[o.sku]?'fotos.json#'+o.sku:null
}))
const archivo={base:'e9cd4d04853fdbd521a316201f45347113e7e000',
 unidades:{medidas:'m · X Y Z',anclajes:'m · X Y Z',memoria:'bytes',profundidad:'m',diametroInterior:'m',apilado:'m'},
 criterio:'Medida de diseño y caja envolvente de la pose de revisión por separado. El SKU visual sirve como clave si aún no tiene una equivalencia diferenciada. La oferta la define 02A.',
 equivalencias,etapas,clips,filas}
await writeFile('assets/estudio/Manifiesto_02B.json',JSON.stringify(archivo,null,2)+'\n')
const faltan=filas.filter(o=>!o.medicion)
let inventario=['# Pendientes por pieza','',
 'Las '+filas.length+' filas siguen abiertas. Hay '+(filas.length-faltan.length)+' mallas para revisar y '+faltan.length+' propuestas de la segunda colección sin malla. Ninguna revisión equivale a aprobación comercial o botánica.','',
 'En el HTML compilado, buscar cualquiera de los códigos en Catálogo. También se puede agregar # y el SKU visual a la URL del archivo. Los códigos propios de B identifican componentes aunque no se vendan por separado.','',
 'La columna de triángulos corresponde a la pose registrada en [el manifiesto](../../assets/estudio/Manifiesto_02B.json). El diámetro de Trenza identifica la funda. Los mililitros de su clave interna designan una referencia de encaje.','']
for(const familia of ['Próxima colección',...new Set(filas.filter(o=>o.medicion).map(o=>o.familia))]){
 inventario.push('## '+familia,'','| SKU visual | Alias en A | Artículo | Triángulos | Revisión pendiente |','| --- | --- | --- | ---: | --- |')
 for(let o of filas.filter(o=>o.familia===familia)){
  const alias=o.sku===o.skuComercial?'—':o.skuComercial
  const pendiente=o.sku==='regadera.4000ml'?'Separar la roseta integrada de T1 y validar el origen del chorro':
   o.sku==='aspersor.agua'?'Validar escala del envase de 500 mL sobre la forma de T1':
   o.familia==='Expansión'?'Validar maqueta y medidas con la obra definitiva':
   o.familia==='Semillas'?'Contrastar tamaño y relieve de la semilla con macrofotografía calibrada':
   o.familia==='Sobres'?'Revisar impresión, sellado y desgaste de la línea '+o.linea:o.pendiente
  inventario.push('| '+[o.sku,alias,o.nombre,o.medicion?.triangulos??'Sin modelo',pendiente].join(' | ')+' |')
 }
 inventario.push('')
}
await writeFile('src/estudio/PENDIENTES.md',inventario.join('\n'))
let texto=['# Cuaderno botánico de Segunda Hoja','',
 'Cada ficha abre una vista propia en Botánica. En Vistas por etapa se pueden elegir las nueve poses desde los cuatro costados, arriba y abajo. Las dimensiones del grano son objetivos de modelado en milímetros. Las fuentes orientan la forma y el porte, sin certificar medidas de un cultivar ni la microestructura del tegumento.','']
const rasgos=[
 'Dos cotiledones ovales. La lámina juvenil se ensancha y ondula sobre el nervio central. En venta queda la roseta abierta. Después del corte exterior quedan pecíolos y hojas nuevas en el centro.',
 'La radícula sale del extremo oscuro. Los primeros pares evolucionan hacia hojas divididas. En venta se ve el porte ramificado. Al abrirse el botón se separan las brácteas y aparecen tres capas. Después caen las lígulas marchitas.',
 'El primer brote nace del grano TPS. Las hojas juveniles dan paso al raquis compuesto. La planta se muestra en su recipiente profundo. Revisar las seis puntas de los estolones en corte, la aporca, los ojos y la tierra adherida tras levantar los tubérculos. Comparar con tuberculo.siembra.',
 'Del par de cotiledones estrechos sale la hoja lobulada. El plantín con tutor desarrolla hojas compuestas y racimos en tres nudos. Seguir la flor y el cáliz hasta la recolección escalonada.',
 'La radícula y el par inicial se examinan con la escala en milímetros. La planta vendible se reconoce por sus láminas carnosas en espiral. Revisar la separación del hijuelo y comparar con la pose de poca luz.',
 'Tras la emergencia se alternan pares opuestos. En venta se ve el arbusto ramificado. La base del tallo se oscurece y las flores se distribuyen por niveles en las espigas. La última pose representa el corte.'
]
for(const e of fichas)texto.push('## '+e.nombre+' · '+e.latin,'',
 'Abrir Estudio_02B.html#planta.'+e.id+' y elegir Semilla. Grano de referencia de '+e.mm.join(' × ')+' mm.','',
 e.semilla+' '+e.adulta,'',rasgos[e.i],'',
 '[NC State Extension]('+e.fuente+') · [Referencia complementaria]('+e.referencia+')','',
 'Revisión abierta para planta.'+e.id+' y grano.'+e.id+'.','')
await writeFile('src/estudio/FICHAS.md',texto.join('\n'))
