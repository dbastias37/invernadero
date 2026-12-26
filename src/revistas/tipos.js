import Bodoni from '../../assets/revistas/Bodoni.woff2'
import Jost from '../../assets/revistas/Jost.woff2'
import Fraunces from '../../web/fuentes/Fraunces_700Bold.woff2'
import Bebas from '../../assets/revistas/Bebas.woff2'
import Lora from '../../assets/revistas/Lora.woff2'
import Caveat from '../../assets/revistas/Caveat.woff2'

// Se instalan al abrir Correo, también cuando se juega sin red.
let carga
export function prepararTipos(){
 return carga??=Promise.all(Object.entries({Bodoni,Jost,Fraunces,Bebas,Lora,Caveat}).map(async ([nombre,url])=>{
  const cara=new FontFace('Revista'+nombre,'url("'+url+'")')
  document.fonts.add(await cara.load())
 })).then(()=>true,()=>false)
}
export const tipografia=(familia,n)=>n+'px Revista'+familia+', Georgia, serif'
