# Amigos y correo de Invernadero

## Beta compartida por invitación

Esta edición separada del juego local funciona con Google y PostgreSQL. El launcher sigue usando la versión local. Las campañas se guardan en el navegador de cada jugador. La fecha de cierre aparece en la invitación y en Amigos, en hora de Santiago. Se calcula al iniciar el servidor por primera vez y se conserva entre reinicios. Los buzones, las amistades, los perfiles y las entregas pendientes son temporales. Usa solo mensajes y plantas de prueba.

1. Abre tu invitación individual. Consérvala para volver a entrar. La primera cuenta de Google que entra queda asociada a esa invitación.
2. Pulsa **Crear cuenta**, elige un apodo y un retrato, y pulsa el botón de Google. En las siguientes visitas usa **Iniciar sesión** con esa cuenta.
3. En **Amigos**, copia tu enlace de perfil y pásalo a otra persona que ya tenga su propia invitación. También sirve el código de amigo. Abre el perfil, envía la solicitud y espera a que la otra persona elija **Actualizar → Aceptar**.
4. Elige **Abrir florería de prueba**. La primera vez ocupa un espacio libre. Incluye dos lechugas listas para regalar. Durante la partida puedes volver con **Esc → Amigos**.
5. Con la tienda cerrada, pulsa **Escribir**, selecciona una planta y confirma el envío. La otra persona debe estar en su florería de prueba para abrir **Cartas → Recibir**. Q-Express lleva el regalo en el siguiente reparto. Deja una maceta vacía sin apilar. Abre las cajas y termina las entregas antes del cierre.
6. Desde **Pausa → Amigos → Guardar una copia**, descarga el JSON de la campaña. También puedes usar **Archivo → Guardar una copia** en el notebook del juego. Guarda el archivo en el PC o súbelo a tu propio Google Drive. El juego no pide acceso a Drive. El JSON incluye las plantas que ya recibiste y sus pasaportes. Las cartas se quedan en la base del servidor.
7. Para recuperar la campaña en la edición local, entra en una partida nueva y usa **Archivo → Abrir una copia**. Elige el archivo y confirma la carga. Esto reemplaza el espacio que elegiste. Los intercambios de la beta se limitan a la florería de prueba original.

### Operación

El archivo `render.yaml` especifica planes gratuitos, red privada para la base y despliegue manual. El servidor usa `RENDER_EXTERNAL_URL` como único origen HTTPS y `PORT` como puerto. En Google Cloud registra el origen exacto, sin rutas ni fragmentos, en el cliente web. La beta se genera con `node build.js --beta` y se inicia con `node servidor/index.js --beta`. Si falta la configuración, falla al arrancar para evitar crear buzones efímeros en disco.

Con `CIERRE_BETA=automatico` la beta dura como máximo 28 días desde el primer arranque. La base gratuita de Render dura 30 días desde su creación. Al desplegar, compara el vencimiento real de la base con el cierre que muestra la invitación. Si el despliegue se demoró, adelanta `CIERRE_BETA` con una fecha ISO 8601 con zona horaria anterior al vencimiento de la base. El plazo guardado en la base solo se puede acortar.

El operador configura `GOOGLE_CLIENT_ID` y `PASES_SHA256` fuera del repositorio. Cada pase usa 24 bytes aleatorios en base64url. El valor de configuración contiene únicamente las huellas SHA-256 hexadecimales de esos códigos, separadas por comas. El enlace se compone del origen y `/entrar#` seguido del código. Entrega un solo enlace por persona en privado. Para anular un pase, retira su huella, conserva las otras y reinicia el servicio.

La entrada se valida antes de servir el juego. La cookie del pase no inicia sesión. El servidor valida audiencia y desafío de Google, exige el pase correspondiente a la cuenta y aplica un máximo de 60 cartas por cuenta en 24 horas. Los mensajes se conservan en texto legible para la administración del servidor. Evita datos personales. El despliegue de prueba no tiene copias automáticas de la base. No uses esta edición para intercambios de valor real.

Para comprobar la beta con el proveedor de identidad simulado, ejecuta `node build.js --test --beta` y `node tests/amigos/beta-navegador.js`. Las pruebas de beta usan SQLite en memoria salvo que se defina `PRUEBA_PG` con una base vacía y descartable de PostgreSQL.

## Prueba en un PC

Con Node.js 24, desde la raíz del proyecto, ejecuta `npm run amigos`. Sirve el HTML de producción ya incluido en `dist/index.html`. Para esta prueba no hay que instalar paquetes ni activar Google.

1. Abre [Amigos](http://127.0.0.1:8787/#amigos) en dos perfiles de navegador distintos. Por ejemplo, uno en Edge y el otro en Chrome. Cada perfil utiliza sus propios espacios de campaña.
2. Crea una cuenta en cada uno. Elige apodo, retrato y presentación. Guarda cada clave privada. El servidor solo conserva su huella. Si cierras la sesión, la necesitas para volver a entrar.
3. En **Amigos**, copia el enlace bajo la lista. En el segundo navegador, pégalo en **Agregar amigo**, mira la tarjeta y envía la invitación. En el primero, pulsa **Actualizar** y acepta. Compartir el enlace muestra la ficha sin aceptar automáticamente a nadie.
4. Pulsa **Escribir** en la fila de tu amigo. Una carta se queda en **Recibidas** hasta abrirla. Se puede contestar con otra carta. El buzón se consulta al abrirlo y no interrumpe el juego.
5. Para los regalos, abre una campaña en cada perfil. El atajo para probar con plantas adultas es entrar en una campaña de prueba, cerrar el primer correo y abrir el notebook con **E**. Elige **Archivo → Probar el día 4 → Confirmar carga**. Vuelve a abrir ese espacio. Usa solo una campaña de prueba para este ensayo.
6. Con la tienda cerrada, entra en **Pausa → Amigos**. Elige **Escribir**, adjunta una planta individual sana que haya brotado y confirma la entrega. La maceta se queda en tu vivero. Los ejemplares de bancal, almácigo, colgante o composición deben pasar primero a una maceta individual de pie. Una reserva, cosecha en curso o cuarentena impide el envío.
7. Con la segunda cuenta, abre **Cartas** desde la campaña de destino y elige **Recibir**. Se requiere haber recibido el kit de Cata. Despausa y espera el reparto de Q-Express. Si el camión ya salió, pasará en la próxima jornada. Al terminar de abrir la caja busca una maceta individual libre. Si todas tienen tierra o están apiladas, la caja conserva el ejemplar hasta que hagas espacio.
8. En **Mis plantas** compara el identificador, la semilla visual, el origen y los dueños. Si se interrumpe la conexión, reabre la misma campaña y usa **Continuar entrega** con la cuenta que la inició en la sucursal de origen. Detén el servidor con Ctrl+C cuando termines.

## Alcance y persistencia

El servicio escucha exclusivamente en `127.0.0.1:8787`. Los enlaces de esta prueba funcionan en ese computador con el servidor activo. El launcher puede solicitar la conexión al crear una cuenta o al iniciar sesión. El perfil sin conexión guarda el nombre, presentación y retrato en el dispositivo. Las cuentas, amistades y cartas se guardan en `jardineros.sqlite`, en la carpeta desde la cual se inicia el servidor. El archivo y sus auxiliares están excluidos de Git. Se debe conservar el archivo al actualizar el servidor. Las sesiones vencen en siete días y se guardan por pestaña. El juego sigue funcionando sin servidor.

La firma del perfil se usa al plantar. Los pasaportes guardan el día del juego, fecha real, método, medio, recipiente, variedad, semilla visual, cambios de etapa, cuidados y procedencia. Los hijos llevan otro ID. Los esquejes e hijuelos heredan la semilla visual de la madre. Las semillas producen variación. Se usa primero el material de propagación guardado en el vivero para esa variedad. Esta es herencia visual del juego. Los cultivos anteriores a esta función no reciben fechas inventadas.

La bitácora conserva 64 entradas detalladas y agrupa las anteriores por tipo. El origen y la cadena de titularidad se guardan aparte. Los intervalos de luz se compactan durante el envío. La partida conserva el ID numérico interno y la versión de guardado original. Los envíos omiten ubicación, precio, saldo, fotos, otras plantas y datos de acceso. Las cartas no se incluyen en las copias de campaña. La simulación de destinatario vuelve a evaluar el entorno al llegar.

## Cuenta opcional de Google

En la versión de código fuente, instala `npm ci --prefix servidor`, configura un cliente web de [Google Identity Services](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) con el origen local autorizado y define `GOOGLE_CLIENT_ID` en el entorno antes de iniciar el proceso. El botón se ofrece en la página servida por el propio servidor. La clave privada de jardinero y Google son cuentas independientes. No hay fusión automática por nombre. La versión portátil usa la clave de jardinero.

El servidor comprueba el token con la biblioteca de Google, la audiencia configurada y un desafío de un solo uso. Una huella del identificador de Google permite reconocer la cuenta sin publicar ni conservar su correo, nombre real o foto.

## Límites de la versión de escritorio

El servidor que se inicia con npm run amigos es para ensayos locales. Una instalación pública necesitaría un origen HTTPS autorizado, almacenamiento persistente con copias de seguridad, controles de abuso por cuenta, herramientas de moderación, políticas de privacidad y recuperación de cuentas. Las cartas se almacenan en texto legible para quien administra la base. El registro del servidor comprueba titular y último envío. La simulación inicial y su historia se originan en la campaña local, que se puede editar o restaurar. Por tanto, no sirve como prueba de autenticidad ante clientes modificados.

## Verificación

```sh
npm ci
npm run build
npm test
node build.js --test
node tests/amigos/navegador.js
```

La prueba del navegador usa Chromium de Playwright o el ejecutable indicado en `BROWSER`. Las pruebas HTTP usan SQLite en memoria, puertos efímeros y cuentas ficticias. Con Node anterior a 24 se omiten las pruebas HTTP, pero no las de cultivo.
