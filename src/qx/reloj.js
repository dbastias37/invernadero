const simulationHz=60;
// Cero deja que el navegador siga la frecuencia de la pantalla.
const limitesFPS=[30,45,60,75,90,120,144,165,240,0]
const limiteFPS=fps=>limitesFPS.includes(fps)?fps:60
function createFrameLimiter(){
 let lastFrame=null,lastCheck=null,limit;
 return function frameDue(time,fps){
  if(!Number.isFinite(time)||lastCheck!==null&&time<=lastCheck)return false;
  const gap=lastCheck===null?0:time-lastCheck;
  lastCheck=time;
  if(lastFrame===null||limit!==fps||gap>150){
   limit=fps;lastFrame=time;return true;
  }
  if(fps===0)return true;
  // Presentar en el refresco más próximo sin acumular deuda tras un tirón.
  const period=1000/limiteFPS(fps);
  if(time-lastFrame+Math.min(gap,period)/2+1e-7<period)return false;
  lastFrame=Math.max(lastFrame+period,time-period/2);
  return true;
 };
}

export {simulationHz,createFrameLimiter,limitesFPS,limiteFPS}
