import casos from '../../prompts/casos.json' with {type:'json'}
export const sintomas=casos.sintomas
export const nombres=['Pulgón','Ácaros','Oídio','Hipoxia radicular','Nitrógeno bajo','Hierro inaccesible','Quemadura solar','Luz insuficiente','Maleza']
export const etapas=['Semilla','Radícula','Cotiledones','Cepellón','Establecimiento','Venta viva','Producción','Madurez','Después']
const referencias=[
 'https://www.nzflora.info/factsheet/taxon/Lactuca-sativa.html',
 'https://www.nzflora.info/factsheet/Taxon/Tagetes-patula.html',
 'https://inspection.canada.ca/en/plant-health/plant-varieties/novel-traits/applicants/directive-94-08/biology-documents/solanum-tuberosum',
 'https://idtools.org/seedimages/index.cfm?entityID=62859&packageID=2289',
 'https://www.rhs.org.uk/plants/6226/echeveria-elegans/details',
 'https://idtools.org/seedimages/index.cfm?entityID=61700&packageID=2289',
 'https://plants.ces.ncsu.edu/plants/helianthus-annuus/'
]
export const fichas=[
 ['Lechuga de hoja','Lactuca sativa',0x87ac38,[.88,3.4,.42],.31,'Aquenio fino con costillas longitudinales. Los dos cotiledones ovales preceden al limbo ondulado.','La nervadura se ensancha hacia la base. Sigue el centro de la roseta al retirar el anillo exterior.','Corte de hojas','Rebrote central','luz suave · superficial'],
 ['Tagete francés','Tagetes patula',0xe68c27,[.73,9,.55],.32,'Cipsela oscura y estrecha con corona pajiza. Cotiledones oblongos, primeras hojas dentadas en pares.','El raquis se divide en foliolos. En el extremo de cada rama se despliegan las lígulas en tres coronas.','Botón y cabezuela','Flor pasada','sol · cubierta fina'],
 ['Papa TPS','Solanum tuberosum',0xad7850,[1.65,2.1,.61],.48,'Semilla botánica comprimida y clara. La plántula empieza con dos cotiledones, sin papa madre.','En corte se ven los estolones y el engrose de sus extremos. Compara la cosecha con el tubérculo brotado de siembra.','Aporca y engorde','Extracción','sol · cobertura ligera'],
 ['Tomate cherry compacto','Solanum lycopersicum',0xc94930,[2.5,3.3,.82],.51,'Semilla plana con pelos cortos. Cotiledones lanceolados y primera lámina lobulada.','Busca el vello del tallo junto al tutor. Cada pedicelo mantiene el cáliz al cambiar de verde a rojo.','Flor y racimo','Recolección','sol · cubierta fina'],
 ['Echeveria elegans','Echeveria elegans',0x71a49b,[.22,.49,.17],.135,'Grano diminuto, pardo y reticulado. Dos lóbulos carnosos al emerger. Amplía para ver la superficie.','Hojas espatuladas de punta breve con pruina azulada. El hijuelo nace unido a la base, fuera de la espiral.','Roseta e hijuelo','Separación','claridad · superficie'],
 ['Lavanda inglesa','Lavandula angustifolia',0x8163be,[.92,2.18,.75],.39,'Núcula lustrosa con cicatriz basal. Cotiledones redondos, seguidos de pares estrechos y cruzados.','El tallo se vuelve leñoso desde abajo. Las flores se reúnen en pisos separados a lo largo de cada espiga.','Ramificación y espiga','Corte de espigas','sol · cubierta leve'],
 ['Girasol','Helianthus annuus',0xe9a322,[6,12,3.7],.78,'Aquenio oscuro con estrías marfil. La cubierta se abre al salir la raíz y los cotiledones se separan.','Observa el cambio de hojas opuestas a alternas y la apertura del disco desde el margen hacia el centro.','Capítulo en flor','Maduración de aquenios','sol · suelo profundo']
].map(([nombre,latin,color,mm,porte,semilla,adulta,madurez,salida,siembra],i)=>({
 ...(casos.especies[i]??{id:'helianthus_annuus',semillasPorSobre:12}),i,nombre,latin,color,mm,porte,semilla,adulta,madurez,salida,siembra,
 referencia:referencias[i],fuente:'https://plants.ces.ncsu.edu/plants/'+latin.toLowerCase().replace(' ','-')+'/'
}))
export function edad(f){
 const u=Math.max(0,Math.min(1,f.progreso01??0))
 const fases={
  'radícula':u,'cepellón':2+u,apta_venta:5,sin_germinar:0,lista_cosecha:7,
  'hojas de corte':4+3*u,'botón':4+1.84*u,'flor abierta':5.84+1.16*u,
  'tuberización':4+1.55*u,engorde:5.55+.79*u,'tubérculos':6.34+.66*u,
  flor:4+1.49*u,'fruto verde':5.49+.67*u,'fruto maduro':6.16+.84*u,
  roseta:4+2*u,hijuelo:6+u,'ramificación':4+1.49*u,espiga:5.49+1.51*u,
  semilla:0,raiz:u,germinacion:u,emergencia:1+u,cotiledones:2,plantula:2+u,cepellon:2+u,lista_para_cajon:3,establecimiento:3+u,lista_para_enmacetar:4,arraigo:4+u,venta:5,venta_viva:5,apta_para_venta:5,produccion:5+2*u,madura:7,madurez:7,cosecha:7+u,cosechada:8}
 return Math.min(8,Math.max(0,f.pose??fases[f.fase]??5))
}
