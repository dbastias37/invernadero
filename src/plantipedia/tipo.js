import woff2 from '../../assets/plantipedia/roboto.js'

// Un único archivo variable dentro del HTML, también al jugar sin conexión.
async function instalar(){
 if(typeof FontFace==='undefined'||!document.fonts)return false
 const bytes=Uint8Array.from(atob(woff2),c=>c.charCodeAt(0))
 const cara=new FontFace('RobotoPlantipedia',bytes,{weight:'100 900'})
 await cara.load()
 document.fonts.add(cara)
 return true
}
export const robotoLista=instalar().catch(()=>false)
export const fuente=(n,peso=400)=>(peso||400)+' '+n+'px RobotoPlantipedia, FlorSC, Roboto, "Segoe UI", Arial, sans-serif'
export {escalaY} from '../prologo/ventana.js'
