# Invernadero · Launcher 1.2

Usa el archivo dist/index.html de [Invernadero](https://github.com/dbastias37/invernadero). Esta entrega incluye en el EXE el juego de la revisión e01a2a1f615d53fdb41d7ab3b33135ec878f3b99. Los archivos de arte e iconos necesarios para compilar están en esta carpeta.

## Compilación cruzada utilizada

En Linux x86-64 con Python 3, GCC y binutils con destino i386pep, desde la carpeta de las fuentes, ejecuta

    python3 empaquetar.py ../dist/index.html
    python3 compilar.py

Para identificar la revisión incluida, puedes pasar su SHA completo como segundo argumento de empaquetar.py. Debe corresponder exactamente al archivo. Omítelo para una copia modificada. La compilación usa la ABI x64 de Microsoft y las bibliotecas de importación de las funciones de Windows. El código de compilación cruzada presupone el formato de secciones de GCC y binutils de Debian 13.

## Compilación en Windows

Con Python 3 y las herramientas de Visual Studio para C, abre la consola de desarrollador x64 en esta carpeta y ejecuta

    Crear.cmd "C:\proyectos\invernadero\dist\index.html"

Esta alternativa de compilación está pendiente de prueba en Windows. El script crea Invernadero.html y lo incluye como recurso 101 en Invernadero.exe.

## Actualización pública

El programa consulta main al abrirse, al recuperar la conexión en la portada y al pulsar Actualizar y jugar. Si hay una comprobación en curso, el botón espera a que termine y abre la versión verificada. Las solicitudes omiten credenciales y no siguen redirecciones.

La API pública de GitHub devuelve la revisión y los metadatos del archivo dist/index.html. El launcher descarga el HTML desde raw.githubusercontent.com usando la revisión exacta. Comprueba el tamaño, la identidad del objeto Git y el formato. Vuelve a consultar main antes de activar el juego y conserva la versión previa si algo falla. Si solo cambió la documentación, reutiliza los bytes locales que coincidan con el objeto Git.

La ruta y la base IndexedDB se mantienen para conservar los datos del usuario. Al iniciar se elimina únicamente la entrada de autorización de la versión 1.1. No se utiliza ningún token.

## Verificación

Tras compilar, ejecuta las pruebas con Node 24. La segunda accede a GitHub en vivo y necesita internet. Si se usa un proxy de sistema, Node 24 admite la opción --use-env-proxy.

    node pruebas.mjs
    node prueba_publica.mjs
    gcc -O1 prueba_inicio.c build/inicio.elf -o build/prueba
    for m in 0 1 2 3; do build/prueba "$m" || exit 1; done

Las pruebas locales usan una interfaz simulada y dobles de las llamadas de Windows. Para verificar el EXE en Windows, comprueba que se abre en Edge o Chrome, que main coincide con GitHub y que se puede continuar una campaña tras reiniciar sin red.
