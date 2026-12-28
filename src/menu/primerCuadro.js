// La devolución de render() sólo indica que se enviaron los comandos. Esperar
// sin bloquear la animación ni pedir una lectura síncrona de los píxeles.
export async function esperarCuadro(gl){
 if(gl.isContextLost())throw Error('Se perdió el contexto 3D')
 const fin=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(!fin)return
 try{
  gl.flush()
  const limite=performance.now()+5000
  while(performance.now()<limite&&gl.clientWaitSync(fin,0,0)===gl.TIMEOUT_EXPIRED)
   await new Promise(resolve=>requestAnimationFrame(resolve))
  if(gl.isContextLost())throw Error('Se perdió el contexto 3D')
 }finally{gl.deleteSync(fin)}
}
