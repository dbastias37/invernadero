// Medidas en metros. La caja se toma por los dos calados de los costados.
export const capacidad=12,maxCajas=12,maxPila=5
export const ancho=.774,fondo=.59,alto=.18,piso=.021,inclinacion=.215
export const repisas=[{y:.48,z:.314},{y:.91,z:-.314}]
export const tonos={
 carbon:['Carbón',0x292f36],bosque:['Verde hoja',0x1e715b],azul:['Azul',0x215aa6],
 coral:['Rojo coral',0xcb4132],miel:['Amarilla',0xefa92d],uva:['Ciruela',0x794d86]
}
export const tipos={
 inclinado:{nombre:'Mesón inclinado',w:.95,d:1.33,precio:54990,detalle:'Dos niveles inclinados para encajar y retirar bandejas completas. Bandejas por separado.'},
 baldes:{nombre:'Puesto de baldes',w:1.29,d:1.04,precio:99990,detalle:'Cuatro baldes de madera. Atrae más visitas. Solo producto suelto, sin bandejas.'}
}
export const etapas=['Une los caballetes','Clava los travesaños','Fija los soportes','Coloca los letreros y el papel']
export const idBandeja=i=>'cosechera-'+i
export const idPuesto=tipo=>'feria-'+tipo
export const esExterior=id=>/^feria-(inclinado|baldes)$|^cosechera-\d+$/.test(id)
export const celda=i=>({x:(i%4-1.5)*.182,z:(Math.floor(i/4)-1)*.182})
export const balde=i=>({x:i%2?.301:-.301,y:i>1?1.017:.488,z:i>1?-.18:.213})
export const anguloBalde=.81
export function ofertasFeria(e){
 const n=e.vivero?.feria?.bandejas.length||0
 return [
  ...Object.entries(tonos).map(([k,[color]])=>({id:'cosechera.'+k,nombre:'Bandeja · '+color,precio:9990,maximo:Math.min(8,maxCajas-n),
   detalle:'Caja ventilada · 12 productos o macetas pequeñas. Apila y lleva hasta 5 bandejas.',
   donde:'En el salón, junto al taller',categoria:'Cosecha',bloqueada:n>=maxCajas,razon:n>=maxCajas?'Ya tienes doce bandejas en este local.':''})),
  ...Object.entries(tipos).map(([k,p])=>({id:'feria.'+k,nombre:p.nombre,precio:p.precio,
   detalle:p.detalle+' Incluye martillo.',donde:'Maderas afuera junto a las jardineras',categoria:'Cosecha',unico:true}))
 ]
}
export const nombre=k=>({F001:'Lechuga',F019:'Papa',F030:'Tomate cherry',F061:'Frutilla',F068:'Grosella roja',F073:'Limón',F075:'Naranja',
 F076:'Mandarina',F079:'Manzana',F080:'Pera',F081:'Membrillo',F082:'Durazno',F083:'Damasco',F084:'Cereza',F085:'Guinda',F086:'Ciruela',
 F087:'Almendra',F088:'Nuez',F089:'Avellana',F090:'Castaña',F092:'Higo',F093:'Granada',F094:'Aceituna',F095:'Uva',
 F096:'Palta',F097:'Chirimoya',F098:'Níspero'})[k]
