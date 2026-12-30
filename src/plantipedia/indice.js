import {fichas} from '../album/progreso.js'
import {traducir,variantes,idioma} from '../idioma/texto.js'
import {filtrar} from '../idioma/busqueda.js'
import {apta} from '../campana/caja.js'
import {catalogo,comercial} from '../vivero/catalogo.js'
import {rasgos} from '../barrio/catalogo.js'
import {compatible,requisitos} from '../barrio/jornada.js'
import {porId,coincide} from '../campana/catalogo.js'
import {colgantes} from '../aereas/catalogo.js'
import {taxonomia} from './taxonomia.js'
import {cuidados} from './cultivo.js'
import {propagacion} from './propagacion.js'

const nombres={
 O101:'pasionaria flor de la pasion maracuya ornamental',O060:'enredadera de campana roja',O044:'copa roja bulbo',
 O085:'venas rojas pliega hojas noche',O084:'bandas plateadas levanta hojas noche',X029:'hojas vellosas patitas de oso',
 O045:'trompeta amarilla',O061:'arbol corteza canela',X041:'trazos blancos',O035:'pergola racimos lilas',
 O054:'flor naranja dura un dia',O082:'poto potus pothos',X050:'rosario senecio rowleyanus',
 X020:'sedum cola de burrito',X043:'sansevieria trifasciata',F096:'aguacate palto',F003:'remolacha',
 F024:'batata boniato',F019:'patata',F061:'fresa',F057:'rosmarinus officinalis',O001:'clavel chino'
}
export const normalizar=s=>filtrar(s).replace(/[^a-z0-9\p{Script=Han}\p{Script=Hiragana}ー]+/gu,' ').trim()
const vocabulario=Object.entries(rasgos).map(([k,r])=>[k,normalizar(r.nombre),normalizar(r.frase)])

export function crearIndice(){
 const collator=new Intl.Collator(idioma(),{sensitivity:'base'})
 return catalogo.map(f=>{
  const venta=comercial(f),taxon=taxonomia(f),guia=propagacion(f),ciclo=cuidados(f)
  const nombre=normalizar(traducir(f.nombre))
  const identidad=normalizar([...variantes([f.nombre,...f.formas]),f.clave,f.latin,nombres[f.clave],taxon.familia,taxon.orden].join(' '))
  const rasgosVenta=vocabulario.filter(([k])=>venta.rasgos.includes(k)).flat().join(' ')
  const campos=[venta.grupo,f.inicio,f.rasgo,f.tipo,f.semilla,f.flor,f.producto,
   f.origen==='Sin marca de origen'?'':f.origen,f.suelo,f.riesgo,guia.uso,guia.propiedades,guia.metodo,...guia.etiquetas,
   colgantes.includes(f.clave)?'maceta aérea':'',...venta.rasgos.map(k=>rasgos[k]?.nombre)]
  const texto=normalizar([identidad,rasgosVenta,...variantes(campos)].join(' '))
  return {f,venta,taxon,guia,ciclo,nombre,identidad,texto,nivel:fichas.get(f.clave).nivel}
 }).sort((a,b)=>collator.compare(a.nombre,b.nombre))
}

// Una consulta del barrio usa exactamente la misma regla que la caja.
// Las partidas antiguas pueden traer solo especie, grupo, luz o riego.
export function consulta(e){
 const c=e?.cliente,q=e?.mercado?.actual
 if(!c||c.feria||c.rescate)return null
 if(q&&(q.id||q.rasgos?.length))return {
  nombre:c.nombre,detalle:requisitos(q),cantidad:q.n,tope:q.tope,salud:q.salud,
  acepta:r=>compatible(r.venta,q)
 }
 if(!e.mercado&&(c.especie||c.grupo||c.luz||c.riego))return {
  nombre:c.nombre,detalle:c.texto,cantidad:1,acepta:r=>coincide(porId.get(r.f.id),c)
 }
 return null
}

export function listasParaVender(e){
 const conteo=new Map()
 for(const p of Object.values(e.vivero.plantas)){
  if(apta(p))conteo.set(p.clave,1+(conteo.get(p.clave)||0))
 }
 return conteo
}

const palabrasVacias=new Set('une des le les du plante plantes je cherche pour an the and for i want with some plant plants that is una un unos las los de el la en y o con del para tengo que quiera quiero busco planta plantas algo necesita sea por a'.split(' '))
function interpretar(s){
 let frase=' '+normalizar(s).replace(/\besquejar\b/g,'esqueje').replace(/\besquejes\b/g,'esqueje')+' '
 const claves=[]
 function reconocer(k,expresion){
  if(expresion.test(frase)){frase=frase.replace(expresion,' ');claves.push(k)}
 }
 reconocer('poco',/乾燥に強い|水やり少なめ|耐乾性| peu d eau | resiste a la secheresse /)
 reconocer('facil',/育てやすい|初心者向け| facile (?:a cultiver |d entretien )?| debutant /)
 reconocer('indirecta',/間接光|明るい日陰| lumiere indirecte /)
 reconocer('sol',/日なた|日向|直射日光| plein soleil /)
 reconocer('suave',/朝日| soleil du matin /)
 reconocer('poco',/耐旱|少浇水|需水少/)
 reconocer('facil',/好养活?|容易养护|适合新手/)
 reconocer('indirecta',/散射光|间接光/)
 reconocer('sol',/全日照|直射光/)
 reconocer('suave',/晨光|柔和阳光/)
 reconocer('poco',/ (?:low water(?:ing)?|little water|low moisture|drought tolerant) /)
 reconocer('facil',/ (?:easy(?: care| to grow)?|beginners?|low maintenance) /)
 reconocer('indirecta',/ (?:indirect|filtered)(?: light)? /)
 reconocer('sol',/ (?:full sun|direct sunlight) /)
 reconocer('suave',/ morning sun /)
 reconocer('poco',/ (?:poc[ao] (?:riego|agua)|regar (?:muy )?poco|riego (?:escaso|bajo)|regar de vez en cuando) /)
 reconocer('facil',/ (?:facil(?: de cuidar)?|principiantes?|para empezar) /)
 reconocer('indirecta',/ (?:luz )?(?:indirect[ao]|filtrada) /)
 reconocer('sol',/ (?:pleno sol|sol directo) /)
 reconocer('suave',/ (?:sol suave|sol de la manana) /)
 for(const [k,n,f] of vocabulario){
  for(const t of [f,f.replace(/^que /,''),n]){
   if(!frase.includes(' '+t+' '))continue
   claves.push(k);frase=frase.replace(' '+t+' ',' ');break
  }
 }
 return {claves,palabras:frase.split(' ').filter(p=>p&&!palabrasVacias.has(p))}
}
export function buscar(indice,{texto='',filtros=[],taxon,pedido}={}){
 const s=normalizar(texto),{palabras,claves}=interpretar(s)
 const puntaje=r=>r.nombre===s?0:r.nombre.startsWith(s)?1:r.identidad.includes(s)?2:3
 const lista=indice.filter(r=>{
  if(pedido&&!pedido.acepta(r)||taxon&&r.taxon[taxon.campo]!==taxon.valor)return false
  if(!filtros.every(k=>r.venta.rasgos.includes(k)))return false
  if(!s||r.nombre===s||(!claves.length&&r.identidad.includes(s)))return true
  return claves.every(k=>r.venta.rasgos.includes(k))&&palabras.every(t=>r.texto.includes(t))
 })
 return s?lista.sort((a,b)=>puntaje(a)-puntaje(b)):lista
}

export function parientes(indice,r){
 const afinidad=p=>['especie','genero','familia','orden'].findIndex(k=>p.taxon[k]===r.taxon[k])
 return indice.filter(p=>p!==r&&p.taxon.orden===r.taxon.orden).sort((a,b)=>afinidad(a)-afinidad(b))
}
