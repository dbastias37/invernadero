// Las pistas llegan como texto plano, igual que en el escritorio. El HUD
// se encarga del escape de HTML después de adaptar las indicaciones.
export function pistaMovil(s){
 return s.replace(/Clic para inspeccionar/gi,'Toca la planta para inspeccionar')
  .replace(/(?:mantén (?:el )?clic(?: izquierdo)?|mantener (?:el )?clic)/gi,'Mantén Usar')
  .replace(/clic (?:y|\+) arrastre/gi,'Desliza desde Usar')
  .replace(/con (?:el )?clic/gi,'desde Usar')
  .replace(/clic (?:central|medio)/gi,'Útiles')
  .replace(/\bclic\b/gi,'Usar')
  .replace(/\bWASD\b/g,'Palanca')
  .replace(/\bE\s*\/\s*Q\s*·\s*Soltar/g,'Soltar')
  .replace(/\bQ\s*·\s*No, gracias/g,'Rechazar')
  .replace(/\bE\s*\/\s*Q\b/g,'Soltar')
  .replace(/\b(?:con|pulsa) E\b/g,m=>m.startsWith('con')?'con el botón dorado':'toca el botón dorado')
  .replace(/\bE[ ·]+(?=\w)/g,'')
  .replace(/\bQ\s*·\s*(?:Devolver|Guardar)(?: herramienta)?/gi,'Guardar')
  .replace(/\bQ para guardar/g,'Guardar')
  .replace(/\bQ\b(?![-‑])/g,'Guardar')
  .replace(/\bR\s*·?\s*(?:girar|rotar)/gi,'Más → Girar')
  .replace(/\b[RTX]\s*·?\s+(?=[A-Za-zÁÉÍÓÚ])/g,'Más → ')
  .replace(/\bF Cámara/g,'Más → Foto')
  .replace(/\bRueda · Escalera/g,'Útiles · Escalera')
  .replace(/\bRueda\b/g,'− / +')
  .replace(/\s{2,}/g,' ').trim()
}
export const guiaMovil=`
 <button type="button" data-tecla="cerrarGuia">Cerrar</button>
 <h3>Jugar con las manos</h3>
 <p><b>Caminar y mirar.</b> Mueve la palanca izquierda. En el borde corres. Arrastra un dedo por la escena para mirar sin tocar nada.</p>
 <p><b>Tomar y dejar.</b> Apunta con el punto blanco y toca el botón dorado. Su nombre cambia según lo que mires. Mantenlo pulsado para mover un mueble. Para girarlo, abre Más (•••), toca Girar y arrastra. Toca Fijar y luego Dejar.</p>
 <p><b>Útiles.</b> Toca o desliza hacia arriba desde Útiles. Desliza verticalmente para cambiar de sección y de lado para recorrer objetos. Toca el que necesitas. Para salir sin elegir, mantén el dedo quieto un instante y baja, o toca la cruz.</p>
 <p><b>Usar.</b> Apunta y mantén Usar para llenar o regar. Para barrer, pintar o tirar de la boleta, empieza el arrastre en Usar. Los botones − y + ajustan la tarea actual. Guardar o Devolver libera las manos.</p>
 <p><b>Sembrar.</b> Toca la caja de turba para quitar la cinta y abrir las solapas. Toma los discos y toca una celda vacía por disco. Humedécelos antes de sembrar. Si usas sustrato, toca la tierra llena para aplanarla. Toca un sobre y después el lugar preparado. Con las manos libres toca una planta para inspeccionarla.</p>
 <p><b>Tu día.</b> Toca la misión para ver la lista completa. En Más encontrarás las acciones secundarias. Para responder a un cliente, toca su respuesta. Para pausar, usa el botón de la esquina superior derecha.</p>`
