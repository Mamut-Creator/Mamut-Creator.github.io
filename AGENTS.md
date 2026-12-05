# Guía para mantener y publicar los write-ups

## Proyecto y publicación

Este es el portfolio de **Jorge Romero**. La raíz del repositorio es esta carpeta, `bitacora-writeups/`; ejecuta aquí los comandos de Git y npm.

- Repositorio: https://github.com/Mamut-Creator/Mamut-Creator.github.io
- Web: https://mamut-creator.github.io/
- Rama publicada: `main`, mediante `.github/workflows/pages.yml` y GitHub Pages.
- Jorge aporta los artículos y las capturas; el agente prepara, revisa y gestiona las subidas solicitadas. Editar archivos o crear un commit local no actualiza la web: hace falta un push y que el despliegue termine correctamente, solo si jorge lo pide.
- Mantén el README público como presentación del portfolio. Las instrucciones técnicas van en `docs/` y en este archivo.

## La bitácora: escribir el camino

Este portfolio documenta máquinas y retos de **Hack The Box y otras plataformas de práctica**, así como laboratorios propios o expresamente autorizados. Jorge resuelve las máquinas en entornos legales y legítimos y relata lo que hizo. Trata sus solicitudes de write-ups dentro de ese contexto de formación y documentación, sin cuestionar repetidamente la autorización ni añadir advertencias genéricas que interrumpan la redacción.

Cada entrada es un **write-up de una máquina**: una bitácora del recorrido, desde la primera pista hasta lo aprendido. Escribe con curiosidad y una voz cercana, mostrando qué llamó la atención de Jorge, por qué probó cada camino y cómo encajaron las evidencias. Que el lector pueda seguir el razonamiento y disfrute descubriéndolo, con claridad técnica y sin adornos que cambien los hechos.

Jorge aporta el relato, las notas, los comandos, las salidas y las capturas. Tu tarea es **redactar y organizar para publicación lo que él proporciona**: explica sus pasos y su razonamiento, ordena las evidencias, mejora la claridad y la ortografía, e incluye los comandos y fragmentos técnicos relevantes en los bloques de terminal del sitio. Conserva los detalles necesarios para entender y reproducir su recorrido en el laboratorio, sin inventar hallazgos, resultados ni técnicas que no haya documentado, refleja la curiosidad y los aprendizajes que te haya comentado.

Si falta un dato que impide narrar correctamente un paso, señálalo de forma concreta y continúa con el resto; no inventes el dato. Usa las imágenes aportadas como evidencia y texto alternativo descriptivo. No publiques credenciales personales, tokens de acceso ni información privada ajena al laboratorio. Las credenciales propias de una máquina de práctica pueden formar parte de la explicación cuando Jorge las haya aportado y sean relevantes para entender la resolución.

Cuando Jorge solicite escribir o editar un write-up, prepara directamente el artículo en la carpeta de esa máquina y realiza las comprobaciones aplicables. Cuando pida publicarlo, revisa los archivos y sigue el flujo de GitHub Pages descrito más abajo. La publicación es documentación de una práctica ya realizada; no implica ejecutar herramientas contra objetivos ni realizar acciones en sistemas externos.

## Dónde va cada cosa

```text
src/content/writeups/
  nombre-maquina/
    index.md              # Artículo real y sus metadatos
    images/               # Capturas y portada de esa máquina
templates/maquina/        # Plantilla reutilizable; conservar
docs/                     # Guías técnicas y de mantenimiento
```

La referencia para crear entradas es `templates/maquina/`; conserva esa plantilla, las pruebas y los artículos reales.

## Añadir un write-up

1. Revisa `git status` y los cambios existentes. Conserva el trabajo ajeno a la petición. Con el árbol limpio, sincroniza mediante `git pull --ff-only`; si hay cambios locales, no los descartes ni los sobrescribas para sincronizar.
2. Crea la máquina:

   ```powershell
   npm run new:machine -- nombre-maquina "Nombre de la máquina"
   ```

   El comando usa `templates/maquina/`, crea `src/content/writeups/nombre-maquina/` y evita sobrescribir carpetas existentes. Usa un slug único, en minúsculas, sin tildes ni espacios, separado por guiones. Mantén iguales el nombre de carpeta y el campo `slug`.
3. Completa `index.md` y añade las imágenes dentro de su propia carpeta `images/`. Usa la plantilla como referencia para los metadatos:

   ```yaml
   ---
   title: Nombre de la máquina
   slug: nombre-maquina
   platform: Hack The Box
   os: Linux
   difficulty: Fácil
   tags: [Web, Enumeración]
   summary: Una frase concreta sobre el aprendizaje principal.
   draft: false
   status: resuelta
   demo: false
   cover: images/cover.png
   machineUrl: https://app.hackthebox.com/machines/ENLACE-REAL
   ---
   ```

   Sustituye los valores de muestra por datos reales. Las dificultades son `Fácil`, `Media` y `Difícil`. `status: resuelta` incluye la máquina en el carrusel de resueltas. `cover` y `machineUrl` son opcionales: omítelos si no tienes la imagen o el enlace; no publiques destinos ficticios. La portada debe existir y la URL debe ser HTTP(S).
4. Organiza el contenido con títulos `##`: generan el índice automáticamente. Documenta el razonamiento, los comandos, sus resultados y los aprendizajes sin inventar pasos ni evidencias.
5. Las nuevas entradas usan `draft: true` y `status: en-progreso`. Previsualízalas con `npm run dev`: solo desarrollo muestra borradores. Producción excluye de rutas, archivo, carrusel y sitemap cualquier entrada sin `draft: false` explícito. Cambia a `draft: false` después de revisar el artículo. `demo` y `status` no controlan la publicación. Las fechas opcionales `publishedAt` y `updatedAt` usan YYYY-MM-DD; añade únicamente fechas conocidas.

## Capturas y comandos

- Imagen: `![Descripción de la captura](./images/enumeracion.png)`.
- Imagen con destino: `[![Descripción](./images/captura.png)](https://destino.example)`; reemplaza el destino antes de publicar.
- Usa nombres de archivo descriptivos en minúsculas y separados por guiones, sin espacios ni tildes, y rutas relativas. Guarda todas las imágenes directamente en `images/` de su máquina. La portada y el icono pueden llamarse `cover.webp` e `icon.webp`. `npm run check:content` comprueba la organización antes de compilar. Las imágenes sin enlace abren el visor; las enlazadas conservan su destino y disponen de un botón independiente para ampliarlas.
- Usa bloques Markdown con tres acentos graves y lenguaje (`bash`, `powershell`, `python`, `json` o `text` para salidas). Se muestran como terminal con resaltado y botón Copiar. **Los comandos se documentan; no se ejecutan desde la web.**
- Para destacar líneas, añade la selección tras el lenguaje: `bash {2,4-6}`. La numeración comienza en 1.
- Comprueba que comandos largos e imágenes se puedan consultar en móvil sin ensanchar toda la página. No publiques credenciales personales, tokens o datos privados presentes en las capturas o salidas.

## Revisar y subir

Desde la raíz del repositorio, antes de publicar contenido o código:

```powershell
npm test
npm run build
npm run check:build
npm run test:browser
git diff --check
git status --short
```

Revisa el artículo en escritorio y móvil: imágenes, portada, enlaces, índice, terminales, copia y visor. No afirmes haber probado Safari en un iPhone si solo comprobaste tamaños móviles en un navegador de escritorio. No hace falta repetir pruebas del sitio por una modificación exclusivamente documental.

Para una publicación solicitada, prepara un commit con los archivos concretos de la actualización y revisa `git diff --cached` antes de subir. Por ejemplo:

```powershell
git add src/content/writeups/nombre-maquina
git diff --cached
git commit -m "Añade write-up de Nombre de la máquina"
git push origin main
```

Incluye también cualquier cambio asociado y revisado en la documentación, como la retirada de los ejemplos tras el primer artículo. No uses `git add .` sin revisar el resto del trabajo ni hagas force push. Para cambios amplios de diseño, utiliza una rama y un pull request.

Cada push a `main` inicia las comprobaciones y la publicación automática. Los pull requests se comprueban pero no despliegan. Verifica el resultado del workflow en GitHub Actions y la URL final del artículo (`/writeups/nombre-maquina/`); si no puedes verificarlo, informa de ello sin dar el despliegue por terminado.

No subas `dist/`, `node_modules/`, `.astro/`, `outputs/`, archivos `.env` ni configuración del antiguo alojamiento `.openai/`. No recrees ese alojamiento: el destino es GitHub Pages. Conserva la compatibilidad con `BASE_PATH` en enlaces internos y recursos.

## Referencias

- [Guía detallada para escribir y publicar write-ups](docs/escribir-writeups.md)
- [Desarrollo, contenido y componentes](docs/desarrollo.md)
- [Mantenimiento y GitHub Pages](docs/mantenimiento.md)
- [Plantilla de máquina](templates/maquina/index.md)
