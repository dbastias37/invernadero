// La voz es opcional. Las respuestas y el historial funcionan también
// cuando el equipo no tiene instalada una voz local en español.
export function crearVoz(ctx){
 const motor=globalThis.speechSynthesis
 let activa=null
 function volumen(){
  let opciones=ctx.prefs
  if(!opciones)try{opciones=JSON.parse(localStorage.getItem('invernadero.preferencias.v2'))}catch{}
  return opciones?.silencio?0:Math.max(0,Math.min(1,(opciones?.efectos??60)/100))
 }
 function voz(){
  if(!motor||!globalThis.SpeechSynthesisUtterance)return null
  const lista=motor.getVoices().filter(v=>v.localService&&/^es([-_]|$)/i.test(v.lang))
  return lista.find(v=>/^es[-_]CL/i.test(v.lang))||lista[0]
 }
 function callar(){
  if(activa){activa=null;motor.cancel()}
 }
 function leer(texto){
  callar()
  const speaker=voz(),nivel=volumen()
  if(!texto||!speaker||!nivel)return false
  const frase=new SpeechSynthesisUtterance(texto)
  frase.lang=speaker.lang;frase.voice=speaker;frase.rate=1.04;frase.volume=nivel
  frase.onend=frase.onerror=()=>{if(activa===frase)activa=null}
  activa=frase;motor.speak(frase);return true
 }
 return {callar,leer,get disponible(){return !!voz()&&volumen()>0}}
}
