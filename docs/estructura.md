# Dónde guardar cada cosa

## Una carpeta por máquina

Edita siempre los originales en `src/content/writeups/`. Cada máquina reúne su artículo y todas sus imágenes:

```text
src/content/writeups/
  nexus/
    index.md
    images/
      cover.webp
      icon.webp
      escaneo-rapido-tcp.jpg
      escaneo-profundo-tcp.webp
      ...
  otra-maquina/
    index.md
    images/
      ...
```

Usa nombres descriptivos en minúsculas, sin espacios ni tildes, separados por guiones. `cover` e `icon` son opcionales. No mezcles capturas de distintas máquinas ni guardes copias en `public/images/`.

```markdown
![Enumeración de servicios](./images/escaneo-rapido-tcp.jpg)
```

En los metadatos del artículo:

```yaml
cover: images/cover.webp
icon: images/icon.webp
```

`npm run new:machine -- otra-maquina "Otra máquina"` crea el artículo y su carpeta `images/`. Mantén el `slug` igual al nombre de la carpeta. La plantilla nace con `draft: true`: se puede previsualizar en desarrollo y se excluye de producción. Completa y revisa la entrada antes de cambiar a `draft: false`.

## Mapa del repositorio

| Carpeta | Contenido |
| --- | --- |
| `src/content/writeups/` | Artículos reales e imágenes, agrupados por máquina. |
| `src/pages/` | Rutas del sitio: portada, acerca y artículos. |
| `src/components/` | Interfaz reutilizable: archivo, carrusel, índice, visor y controles. |
| `src/layouts/` | Estructura compartida y carga ordenada de estilos. |
| `src/lib/` | Carga de artículos, búsqueda y utilidades. |
| `src/styles/` | Estilos legibles por tema; se conserva su orden de carga. |
| `src/plugins/` | Transformaciones de bloques de código Markdown. |
| `public/fonts/` | Fuentes utilizadas y sus licencias. |
| `templates/maquina/` | Plantilla para crear nuevas entradas. |
| `scripts/` | Creación de máquinas y comprobaciones de contenido y compilación. |
| `tests/` | Pruebas de comportamiento. |
| `docs/` | Instrucciones de desarrollo y mantenimiento. |

## Carpetas generadas

`dist/`, `.astro/`, `node_modules/` y `outputs/` contienen compilaciones, cachés, dependencias o resultados de herramientas. No edites artículos ni imágenes allí y no subas esas carpetas a Git. Astro puede generar variantes de imágenes con nombres automáticos en `dist/_astro/`; los originales siguen agrupados por máquina en `src/content/writeups/`.

## Revisar la organización

`npm run check:content` verifica carpetas y nombres de imágenes, las imágenes Markdown en línea y por referencia, imágenes HTML y los campos `cover` e `icon`. Avisa si una imagen no está referenciada. También se ejecuta antes de cada compilación. El mismo esquema valida los metadatos y la correspondencia entre slug y carpeta tanto aquí como al cargar los artículos.

Antes de dar una actualización por terminada:

```powershell
npm test
npm run build
npm run check:build
npm run test:browser
```

Estos comandos funcionan desde el repositorio y desde la carpeta contenedora del portfolio.
