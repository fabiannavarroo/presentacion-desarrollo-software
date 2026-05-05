ASSETS — Placeholders
=====================

Las fotos de los demandantes usan picsum.photos como placeholder
(CDN público, no requiere descarga).

Para sustituir por imágenes reales:
  - Descarga retratos en blanco/negro 400x500
  - Renombra: silverman.jpg, grrm.jpg, grisham.jpg, picoult.jpg,
              authorsguild.jpg, nyt.jpg
  - Reemplaza las URLs `https://picsum.photos/seed/X/...` en
    index.html por `assets/X.jpg`

Audio:
  - audioGavel y audioType están como base64 silencioso.
  - Para sonido real: reemplaza el atributo `src` de los <audio>
    por archivos WAV/MP3 locales (gavel.wav, typewriter.wav).

Iconos: SVG inline en HTML — no requieren archivos externos.
