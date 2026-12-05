# Escribir y preparar un write-up

Cada entrada del portafolio se escribe en español en un archivo `index.md`. Esta guía permite preparar un borrador a partir de notas y capturas, comprobar que el sitio lo presenta bien y publicarlo cuando Jorge lo solicite.

## Qué recibir y qué entregar

Pide el nombre de la máquina, la plataforma, el sistema operativo, la dificultad y el enlace oficial cuando Jorge disponga de ellos. Para redactar, usa sus notas en orden, los resultados que observó y las capturas que aporta. Si hay varias versiones de una captura, identifica cuál debe usarse. Pregunta por el dato concreto que falta si este cambia la conclusión del artículo.

Entrega el `index.md` en la carpeta de la máquina y guarda las imágenes asociadas en `images/`. Indica en el resumen de entrega qué metadatos, secciones o capturas siguen pendientes. Si solo te solicitan el texto, devuelve el Markdown completo y enumera aparte los nombres de archivo que utiliza.

## Crear la carpeta

Ejecuta los comandos desde la raíz del repositorio, donde está su `package.json`. La versión de Node usada por el proyecto está en [`.node-version`](../.node-version). En un checkout nuevo, instala las dependencias con `npm ci`.

```powershell
git status --short
npm run new:machine -- nombre-maquina "Nombre de la máquina"
```

Si la carpeta ya existe, abre su `index.md` y conserva las capturas que contiene. El generador copia [la plantilla del repositorio](../templates/maquina/index.md) y se niega a sobrescribir una entrada. El nombre de carpeta es el slug. Usa minúsculas, dígitos y guiones, sin espacios ni tildes. Por ejemplo, para `DoubleTake` usa `doubletake`.

```text
src/content/writeups/nombre-maquina/
  index.md
  images/
    icon.webp
    cover.webp
    resumen-servicios.webp
```

## Escribir el encabezado YAML

El archivo empieza con `---` en la primera línea. Escribe los campos YAML entre ese separador y otro `---`. Después deja una línea en blanco y continúa con el cuerpo. Guarda el archivo en UTF-8. Usa comillas en valores que contengan signos como `: ` o `#` para que YAML los lea como texto. Escribe `true` y `false` sin comillas.

| Campo | Cómo usarlo |
| --- | --- |
| `title` | Nombre visible de la máquina, con la grafía oficial. El sitio lo usa como título principal. |
| `slug` | Identificador que coincide exactamente con la carpeta. Es parte de la URL `/writeups/<slug>/`. |
| `platform` | Nombre de la plataforma o del laboratorio. |
| `os` | Sistema operativo comprobado, por ejemplo `Linux` o `Windows`. |
| `difficulty` | Uno de `Fácil`, `Media` o `Difícil`. Usa la dificultad de la plataforma o la indicada por Jorge. |
| `tags` | Lista YAML de temas relevantes, como `[Web, Linux]`. Usa nombres que ayuden a buscar. |
| `summary` | Una frase concreta que resuma el caso. Aparece en la ficha, el catálogo, la cabecera y los metadatos de la página. |
| `draft` | `true` durante la redacción. Solo `false` explícito habilita la ruta pública. |
| `status` | `en-progreso` o `resuelta`. Una entrada publicada y resuelta aparece también en el carrusel. |
| `demo` | Normalmente `false`. Usa `true` para marcar contenido ilustrativo. |
| `icon` | Opcional. Logo local, por ejemplo `images/icon.webp`. Se usa en el catálogo, el carrusel y la cabecera. |
| `cover` | Opcional. Portada local, por ejemplo `images/cover.webp`. Se usa como imagen al compartir. El sitio usa el icono si falta la portada. |
| `machineUrl` | Opcional. Enlace HTTP(S) real a la máquina, sin usuario ni contraseña en la URL. |
| `publishedAt` y `updatedAt` | Opcionales. Fechas conocidas en formato `YYYY-MM-DD`. La fecha de actualización debe ser igual o posterior a la de publicación. |

Omite los campos opcionales sin datos confirmados. Si hay un valor provisional en el borrador porque el esquema lo requiere, indícalo en un comentario YAML y sustitúyelo durante la revisión. `draft` controla la ruta pública, el catálogo, el carrusel y el sitemap. `status` y `demo` cumplen funciones distintas y no sustituyen a `draft`.

## Escribir el cuerpo en Markdown

- Empieza por una frase que sitúe el laboratorio y lo que se documenta. Escribe en primera persona si las notas son el relato de Jorge.
- Usa `##` para las secciones principales. El sitio las convierte en enlaces del índice. Usa `###` para agrupar detalles dentro de una sección y deja que el tema de cada sección determine su nombre. El encabezado YAML ya proporciona el título `#`.
- En cada sección, explica qué observaste, qué decisión tomaste y qué evidencia la respalda. Distingue las hipótesis de los hallazgos confirmados y menciona los intentos descartados cuando ayuden a entender el recorrido.
- Coloca la imagen o salida cerca del párrafo que la interpreta. Cierra con los aprendizajes y, si se desprenden del caso, los controles defensivos pertinentes.
- Usa acentos graves para nombres de archivos o valores en línea. Para un comando local, un fragmento de código o una salida, usa un bloque con lenguaje explícito: `bash`, `powershell`, `python`, `json` o `text`. Usa `text` para resultados sin sintaxis propia. El sitio presenta el bloque en una terminal con un botón de copia.
- Para destacar líneas, añade la selección tras el lenguaje, por ejemplo `text {2,4-6}`. Cuenta desde 1 dentro del bloque. Usa un bloque distinto para el comando y para su salida cuando la separación ayude a evitar confusiones.

### Ejemplo completo

Este ejemplo muestra cómo se enlazan el encabezado, el texto y una captura. Antes de usarlo, adapta todos sus datos y guarda en `images/` solo archivos que existan.

````markdown
---
title: Máquina de ejemplo
slug: maquina-de-ejemplo
platform: Laboratorio propio
os: Linux
difficulty: Media
tags: [Web, Configuración]
summary: "La revisión comparó la configuración prevista con la observada en el laboratorio."
draft: true
status: en-progreso
demo: false
---

## Contexto

Quería comprobar si la configuración observada coincidía con lo que esperaba del laboratorio.

## Evidencia

Guardé una captura del resultado y calculé su huella para poder identificar el archivo revisado.

```powershell {1}
Get-FileHash -LiteralPath './images/resumen-servicios.webp' -Algorithm SHA256
```

![Vista del resumen de servicios del laboratorio](./images/resumen-servicios.webp)

## Aprendizajes

Separar el resultado de mi interpretación me permitió explicar qué había comprobado y qué seguía pendiente.
````

## Preparar las imágenes

1. Guarda los originales directamente en `images/` dentro de la máquina. El validador acepta `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.svg` y `.gif`.
2. Usa nombres descriptivos en minúsculas con guiones, sin espacios, subcarpetas, tildes ni guiones bajos. Por ejemplo, conserva la extensión real al cambiar `Resumen_Servicios.WEBP` a `resumen-servicios.webp`. Cambiar la extensión del nombre no convierte la imagen.
3. En el cuerpo usa `![Qué muestra la captura](./images/resumen-servicios.webp)`. El texto alternativo se usa también como pie. Describe lo que se ve con una frase breve.
4. Una imagen normal abre el visor. Si la imagen necesita enlazar a una página, usa `[![Descripción](./images/captura.webp)](https://example.org/)` y sustituye el ejemplo por un destino real. El sitio mantiene ese enlace y añade un botón independiente para ampliar la captura.
5. Si muestras una portada dentro del artículo, puedes usar `![Portada de la máquina](./images/cover.webp "portada")`. El título `"portada"` aplica un tamaño especial en el lector. El campo YAML `cover` no inserta por sí solo la imagen en el cuerpo.

Revisa las capturas y salidas antes de integrarlas. Recorta o redacta credenciales, tokens, datos personales y otras partes que no corresponda publicar. `npm run check:content` rechaza referencias a imágenes inexistentes o fuera de la carpeta de la máquina. También avisa si una imagen queda sin usar. Antes de subir, revisa esos avisos y añade solo los archivos que respaldan el artículo revisado. Un borrador puede seguir dejando sus fuentes o recursos accesibles en Git o en la compilación si se suben al repositorio.

## Revisar el borrador

```powershell
npm run check:content
npm run dev
```

Usa la URL que imprime Astro y abre `/writeups/<slug>/`. El servidor de desarrollo muestra entradas con `draft: true`. En escritorio y móvil, revisa la cabecera, el índice, las referencias a imágenes, la posibilidad de ampliarlas y copiar los bloques, y el comportamiento de los fragmentos largos. Contrasta cada afirmación con las notas de Jorge. Si una imagen no abre, comprueba el nombre exacto, su extensión y la ruta relativa.

Cuando la entrada se apruebe para publicación, escribe `draft: false` y ajusta `status` según el caso. Las capturas y el texto deben estar completos. Haz las comprobaciones desde la raíz del repositorio:

```powershell
npm test
npm run build
npm run check:build
npm run test:browser
git diff --check
git status --short
```

`npm run build` comprueba tipos y contenido antes de compilar. `npm run check:build` comprueba recursos y enlaces locales en lo generado. `npm run preview` sirve esa compilación y permite comprobar que la entrada lista para publicar tiene la ruta esperada.

## Subir a GitHub Pages

Publica cuando Jorge lo solicite. Antes de preparar el commit, comprueba la rama actual y las modificaciones locales. Si empiezas desde `main` limpio, puedes sincronizar con `git pull --ff-only origin main` antes de trabajar. Conserva las modificaciones que no forman parte de la publicación.

```powershell
git add -- src/content/writeups/nombre-maquina
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "Añade write-up de Nombre de la máquina"
git push origin main
```

El ejemplo asume que trabajas en `main` y que la entrada se puede publicar directamente. Si el cambio va por una rama, sube esa rama, abre el pull request y fusiónalo una vez revisado. El despliegue se activa cuando el cambio llega a `main`. Las capturas se incluyen en el mismo commit que el Markdown. GitHub Actions genera el sitio, ejecuta las pruebas y publica el resultado. `dist/`, `node_modules/`, `.astro/` y `outputs/` se generan localmente y quedan fuera del commit.

Verifica que el workflow [Check and publish portfolio](https://github.com/Mamut-Creator/Mamut-Creator.github.io/actions/workflows/pages.yml) termine con éxito y abre la URL `https://mamut-creator.github.io/writeups/<slug>/`. Comprueba al menos el título, el enlace desde el catálogo y las imágenes. Comunica el enlace público cuando lo hayas verificado. Para detalles de ramas y despliegue, consulta [Mantenimiento](mantenimiento.md).

## Encargo breve para otro redactor

> Redacta el borrador de **[nombre]** en español, usando las notas y capturas que te doy como fuente. Sigue `docs/escribir-writeups.md` y la plantilla del repositorio. Empieza con el YAML, usa secciones `##` y enlaza solo imágenes que existan en `./images/`. Explica qué se observó, qué decisión llevó al siguiente hallazgo y qué evidencia lo confirma. Mantén `draft: true`. Indica al final, fuera del artículo, qué datos siguen pendientes de comprobar.
