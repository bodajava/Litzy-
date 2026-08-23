# Litzy 💖

Sura Al-Baqara completa (286 aleyas) con traducción comentada y explicación en español.

Sitio web ligero y optimizado para móvil, escrito en **HTML5, CSS3 y JavaScript puro** — sin librerías ni frameworks.

## Contenido

| Capa | Fuente |
|------|--------|
| Texto árabe | Mushaf uzmání (KFGQPC) |
| Traducción comentada | Sheij **Isa García** — con aclaraciones entre corchetes `[ ]` |
| Explicación | **Noor International** — con aclaraciones entre paréntesis `( )` |
| Notas explicativas | Notas exegéticas de ambas fuentes (117 aleyas) |
| Recitación | Mishary Al-Afasy |

Los datos se descargan una sola vez desde [quranenc.com](https://quranenc.com) y se guardan en `localStorage`,
por lo que la segunda visita abre al instante y funciona sin conexión.

## Funciones

- Búsqueda en español (sin distinguir tildes) y en árabe (compatible con la grafía uzmaní)
- Búsqueda por número de aleya y navegación rápida
- Explicación desplegable en cada aleya
- Copiar la aleya con su traducción y explicación
- Reproducción de audio por aleya
- Renderizado por ventana deslizante: solo 12 tarjetas en el DOM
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
app.js       datos, búsqueda, navegación e interacción
```
