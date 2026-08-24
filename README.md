# Litzy 💖

Sura Al-Baqara completa (286 aleyas) con traducción comentada y explicación en español.

Sitio web ligero y optimizado para móvil, escrito en **HTML5, CSS3 y JavaScript puro** — sin librerías ni frameworks.

## Contenido

Todos los textos están tomados **literalmente** de [surahquran.com](https://surahquran.com),
sin ninguna modificación ni reformulación:

| Capa | Fuente |
|------|--------|
| Texto árabe | Sura Al-Baqara |
| Traducción al español | La que aparece en la página de la sura |
| Traducción · Isa García | Página de cada aleya |
| Noor International Center + notas | Página de cada aleya |
| التفسير الميسر | Página de tafsir de cada aleya |
| المختصر في التفسير | Página de tafsir de cada aleya |
| Recitación | Mishary Al-Afasy |

Los datos viven en `data.js`, así que la página abre al instante y funciona sin conexión.

## Funciones

- Búsqueda en español (sin distinguir tildes) y en árabe (sin distinguir vocalización)
- Búsqueda por número de aleya y navegación rápida
- Explicación y tafsir desplegables en cada aleya
- Copiar la aleya con su traducción y explicación
- Reproducción de audio por aleya
- Renderizado por ventana deslizante: solo 10 tarjetas en el DOM
- Diseño responsive (probado en 320 px, 375 px y 1280 px)

## Uso

Abre `index.html` en el navegador, o sirve la carpeta localmente:

```bash
python3 -m http.server 8000
```

## Archivos

```
index.html   estructura y contenido
style.css    tema visual completo
app.js       búsqueda, navegación e interacción
data.js      las 286 aleyas con su traducción y tafsir
```
