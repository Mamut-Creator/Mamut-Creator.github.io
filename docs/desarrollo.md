# Desarrollo y contenido

Guía técnica del portfolio. Consulta el [mapa de carpetas e imágenes](estructura.md) para orientarte y [mantenimiento.md](mantenimiento.md) para publicar.

Desarrollo: `npm install` y `npm run dev`. Producción: `npm run build`. Vista previa: `npm run preview`.

## Publicación y metadatos

Las nuevas entradas empiezan con `draft: true` y `status: en-progreso`. `npm run dev` permite verlas con un aviso de borrador. Solo las entradas con `draft: false` explícito generan rutas de producción y aparecen en el archivo, carrusel y sitemap. `status: resuelta` controla únicamente el carrusel; `demo` solo identifica contenido ilustrativo. Un borrador no debe contener secretos: sus fuentes e imágenes pueden quedar en Git o en los recursos de compilación aunque no tenga una página pública.

`src/lib/content-schema.mjs` es la definición compartida de metadatos para la carga de artículos y `check:content`. Rechaza booleanos escritos como cadenas, estados desconocidos, etiquetas vacías, imágenes mal ubicadas y URLs que no sean HTTP(S) o contengan credenciales. Las fechas opcionales `publishedAt` y `updatedAt` deben existir, usar `YYYY-MM-DD` y mantener el orden cronológico. No se deducen fechas del sistema ni de Git.

El layout genera URL canónica, Open Graph, tarjetas de Twitter y datos estructurados. Los artículos usan su portada como imagen social cuando está disponible. `sitemap.xml` contiene las páginas publicadas y `robots.txt` anuncia su dirección. La página 404 lleva `noindex`. `SITE_URL` define el origen público y `BASE_PATH` la subruta; la dirección predeterminada corresponde al portfolio de GitHub Pages.

## Comprobaciones

`npm run build` ejecuta `astro check`, la auditoría de contenido y la compilación. `npm run check` permite revisar tipos por separado. `npm test` ejecuta las pruebas de las reglas de publicación, metadatos, Markdown, enlaces, búsqueda y utilidades.

Después de compilar, `npm run check:build` revisa enlaces y recursos locales absolutos y relativos, candidatos de `srcset` y fragmentos HTML. No consulta destinos externos. Para revisar otra carpeta de salida: `node scripts/check-build.mjs outputs/mi-build`; conserva el mismo `BASE_PATH` utilizado al compilar.

`npm run test:publication` crea un borrador temporal, compila en `outputs/publication-check/` bajo `/portfolio-check`, comprueba que el borrador no tenga ruta ni aparezca en las listas o el sitemap y verifica los enlaces y la URL canónica. Retira siempre su carpeta temporal de contenido al terminar. Esta prueba también se ejecuta en GitHub Actions.

Las pruebas de interacción usan Playwright: instala su navegador una vez con `npx playwright install chromium` y ejecuta `npm run test:browser`. En PowerShell también puedes usar Chrome ya instalado con `$env:PLAYWRIGHT_CHANNEL='chrome'`; elimina esa variable después con `Remove-Item Env:PLAYWRIGHT_CHANNEL`. Se prueban búsqueda, filtros, teclado, copia, visor, índice, movimiento y ancho de página en escritorio y móvil emulado. Esto no sustituye pruebas en un dispositivo real. Los resultados se guardan en `outputs/playwright/` y no se versionan. GitHub Actions instala Chromium y ejecuta ambos tamaños antes de publicar.

Las fuentes tienen su propio archivo `fonts.css`. La escala tipográfica común pertenece a `typography.css`; evita añadir tamaños alternativos para esos mismos selectores en archivos anteriores, porque quedarían sobrescritos. El precargado de WindSong se limita al inicio, donde aparece en el título principal.

Para añadir una máquina, ejecuta `npm run new:machine -- nombre-maquina "Título"` o copia `templates/maquina/` a `src/content/writeups/nombre/`. Cambia el frontmatter de `index.md`. El slug debe ser único, en minúsculas y sin espacios. Las dificultades son `Fácil`, `Media` y `Difícil`. Cada carpeta genera una URL propia en `/writeups/slug`. Los títulos `##` forman el índice automáticamente.

Guarda todas las imágenes en la carpeta `images/` de la máquina. Inclúyelas con `![Descripción](./images/captura.png)`. Para una imagen con enlace: `[![Descripción](./images/captura.png)](https://destino.example)`. Astro procesa las imágenes locales. El campo `cover` indica una portada relativa a la carpeta de la máquina y `machineUrl` enlaza con su página en la plataforma. Las tarjetas y la portada dentro del Markdown abren el write-up o el visor según corresponda; el emblema junto al título y el enlace «Ir a la máquina» abren `machineUrl` cuando está definido.

Escribe bloques con tres acentos graves seguidos del lenguaje (`bash`, `python`, `powershell`, `javascript`, `json` o `text` para salida de herramientas). Todos se muestran en una terminal visual con resaltado y botón Copiar. Se representan como documentación: no ejecutan los comandos. La búsqueda filtra nombre, plataforma, sistema y etiquetas; `/` enfoca el buscador.

Usa `status: resuelta` para incluir una máquina real en el carrusel, navegable con flechas, teclado y desplazamiento táctil. No tiene avance automático. Para nuevas entradas usa `templates/maquina/`. El archivo muestra un estado vacío cuando no hay contenido real. No se muestran estadísticas inventadas.

Los logos de las tarjetas reciben un reflejo verde de 700 ms al entrar al menos un 65 % en pantalla, también al deslizar horizontalmente el carrusel en móvil. Se ejecuta una vez por tarjeta y visita, espera a que cargue la imagen y se cancela al pausar animaciones u ocultar la pestaña. Respeta el movimiento reducido. La colección tiene el enlace directo `/#coleccion`; recarga la página para volver a ver el reflejo.

## Imágenes y comandos

Las imágenes sin enlace abren el visor al pulsarlas. Si la imagen tiene un enlace, conserva ese destino y aparece un botón independiente «Ampliar captura». El visor permite recorrer imágenes con las flechas o el teclado, ajustar/ampliar y cerrar con Escape. El texto alternativo sirve como pie de imagen. Al cerrar vuelves al punto del artículo donde estabas.

Para destacar líneas, añade los números al lenguaje del bloque, por ejemplo `bash {2,4-6}`. Los números empiezan en 1. El botón Copiar conserva el código original, sin números ni etiquetas de formato. Consulta `templates/maquina/index.md` para la estructura inicial y `src/content/writeups/nexus/index.md` como referencia real.

Prueba del parser de líneas: `node --test tests/line-highlight.test.mjs` desde esta carpeta. Los archivos de `dist/` y `outputs/` se generan, no se versionan.

Spotlight es el componente oficial de Aceternity, renderizado por React en el servidor. El diseño respeta movimiento reducido. Puedes iniciar el sitio tanto desde esta carpeta como desde la carpeta principal: `npm install` y `npm run dev`. Si PowerShell bloquea `npm.ps1`, usa `npm.cmd install` y `npm.cmd run dev`.

## Tipografías y movimiento

Las fuentes se sirven localmente desde `public/fonts/`: Maple Mono para texto e interfaz, JetBrains Mono para código y WindSong para cursiva. Sus licencias están en la misma carpeta. Las declaraciones de fuentes están en `src/styles/fonts.css`; los efectos de movimiento se definen en `src/styles/motion.css`.

El título usa `Typewriter.astro` y la animación se controla en `PageMotion.astro`, junto con las apariciones al desplazarse. El contenido sigue visible sin JavaScript. Si el visitante pide movimiento reducido, se muestra el texto completo y se desactivan las animaciones.

El fondo compartido (`src/components/CodeRain.astro`) utiliza cascadas verticales independientes inspiradas en rutas y estados de ffuf. Las columnas forman grupos irregulares, con distintas longitudes, opacidades, velocidades (5–11 segundos) y desfases. La máscara concentra el contraste en los bordes y deja las columnas centrales muy tenues (13 % de máscara en escritorio y 7 % en el centro móvil). Se muestra también en los write-ups; en móvil se reduce la cantidad de columnas. Respeta el movimiento reducido, la pausa manual y la visibilidad de la pestaña.

## Móvil y Safari

`src/styles/responsive.css` concentra los ajustes para pantallas pequeñas: tipografía, áreas táctiles, comandos con desplazamiento propio y visor centrado. La luz decorativa queda recortada en su contenedor para que no ensanche la página. El efecto de escritura revela caracteres sin depender de Web Animations; las entradas de contenido usan transiciones CSS y se restablecen al volver desde la caché de navegación.

Las máscaras del fondo incluyen el prefijo de WebKit. Por defecto se respeta el movimiento reducido del sistema. El botón del pie permite activar o pausar las animaciones explícitamente y recuerda esa elección en el navegador. Las animaciones de entrada esperan a que la página esté visible y no quedan bloqueadas si la carga de las fuentes se retrasa. Las comprobaciones de tamaño en el navegador de escritorio no sustituyen la prueba en un dispositivo iOS real.

La luz se coloca en una capa del ancho de la pantalla con desvanecido vertical. Su contenedor no depende del tamaño del título ni de la caja de la cabecera, para evitar bordes rectangulares visibles.

## Lectura de artículos largos

`accents.css` define el acento verde lima compartido por enlaces, controles, índice activo y cabeceras de terminal. Las dificultades mantienen texto además de color: Fácil en verde, Media en ámbar y Difícil en coral. Los párrafos siguen alineados a la izquierda.

`ReadingProgress.astro` muestra una barra fija de 3 px solo en los artículos. Calcula el progreso desde el inicio del contenido hasta que su final alcanza la ventana, limita el resultado entre 0 y 100 y lo recalcula al cambiar el tamaño del artículo (incluidas las imágenes de carga diferida). Funciona independientemente de las animaciones decorativas.

Las animaciones están activas por defecto en escritorio y móvil, salvo movimiento reducido del sistema o una pausa guardada por el visitante. No hay bloqueo por ancho de pantalla. Las cascadas se muestran en todas las páginas, incluidos los write-ups, y cada columna tiene su propia velocidad y desfase. El botón del pie conserva su función de pausar y activar.

El campo opcional `icon: images/logo.png` permite usar el logo limpio junto al título (84 px en escritorio, 64 px en móvil), separado de `cover`. Las tarjetas muestran el icono centrado sobre un degradado metálico gris azulado con un reflejo verde tenue; el archivo muestra solo el icono circular, sin panel. Si no se define `icon`, esas vistas usan un símbolo del sistema operativo. No hace falta repetir el logo dentro del artículo. Para una portada horizontal dentro del Markdown usa `![Portada de la máquina](./images/portada.webp "portada")`: queda centrada, con un ancho máximo de 400 px, sin afectar al tamaño de las capturas.

`ArticleIndex.astro` marca la sección actual con `aria-current="location"` y actualiza el fragmento de la URL al desplazarse mediante `history.replaceState`, conservando los parámetros de consulta y sin llenar el historial. Los enlaces del índice mantienen el salto nativo a sus encabezados.

La escala compartida de texto se define en `typography.css`, cargado después de los ajustes responsive. El cuerpo general usa 17 px en escritorio y 16 px en móvil; los artículos usan 19 y 18 px respectivamente, con terminales de 16 y 15 px. Los títulos de sección generales comparten 30 y 26 px; los del artículo usan 32 y 28 px. El índice lateral permite desplazamiento propio si supera la altura de la ventana.

No apliques animaciones de aparición a `.reading-layout` ni a `.prose`: un artículo largo puede no alcanzar el porcentaje visible que espera un observador y transformar su contenedor afecta al índice sticky. `PageMotion.astro` anima elementos pequeños y encabezados de sección; el contenido ya alcanzado queda visible al restaurar la pestaña. La barra flotante de desarrollo de Astro está desactivada mediante `devToolbar.enabled` en `astro.config.mjs`.
