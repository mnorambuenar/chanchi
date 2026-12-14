# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Chanchi: app de vida sana con un chanchito entrenador (rutinas en casa, comida chilena, avisos). Uso privado entre amigos, no se publica en tiendas. Todo el texto de cara al usuario va en español de Chile, tono bromista. Decisiones de producto en `PROPUESTA.md` (sección 0); frases de Chanchi en `FRASES.md` (copia legible de las constantes de frases del `index.html`; si cambias una, cambia ambas).

## Piezas y cómo se relacionan

- **`maqueta/`** es la app. Un solo `index.html` con un `<script type="module">` en línea (~800 líneas muy densas), más `chanchi.glb`, `vendor/` (three.js r0.187 copiado, sin bundler ni npm), `sw.js`, `manifest.webmanifest` e íconos. Se publica tal cual en GitHub Pages: https://mnorambuenar.github.io/chanchi/maqueta/ (el `index.html` de la raíz solo redirige).
- **`android-app/`** es un contenedor Capacitor que **no empaqueta la web: carga la URL publicada** (`server.url` en `capacitor.config.json`). Por eso cambiar `maqueta/` actualiza la app Android al abrirla, sin reinstalar. Solo los cambios nativos (ícono, permisos, plugins, `android/`) requieren un APK nuevo.
- **`blender/build_chanchi.py`** genera `maqueta/chanchi.glb`.
- **`.github/workflows/android.yml`** compila el APK en la nube (el equipo no tiene Java ni Android SDK).

## Comandos

Servidor de vista previa: se lanza con `preview_start` (nombre `chanchi-maqueta`, puerto 8765); la configuración está en `C:\Users\Manu\Claude\Projects\.claude\launch.json`, una carpeta más arriba que este repo. No hay linter ni pruebas automáticas.

Regenerar el modelo (Blender 5.3 instalado):
```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python blender/build_chanchi.py -- maqueta/chanchi.glb
```

APK (se dispara solo al subir cambios en `maqueta/`, `android-app/` o el workflow; también con `gh workflow run android.yml`):
```
gh run list --workflow android.yml --limit 1
gh run download <id> -n chanchi-apk -D apk      # apk/ está en .gitignore
```
El APK debe firmarse siempre con la misma clave para poder instalarse encima sin borrar datos. La clave sale del secreto `DEBUG_KEYSTORE_BASE64` (copia local en `keystore/`, fuera de Git; no la borres ni la subas). El workflow imprime la huella SHA-256 de la firma: debe ser `b3d63ad0…`. Si cambia, algo rompió la firma.

## Arquitectura de `maqueta/index.html`

El archivo se lee de arriba abajo en este orden:

1. **Escena 3D y chanchito.** Un único canvas three.js que se mueve entre pantallas (`mountPig`). Carga `chanchi.glb` con GLTFLoader (`pigFromGLB`); si falla, o con `?v=code`, usa el chancho procedural `buildPig`. Las articulaciones del GLB son `Empty` con los nombres que la animación espera.
2. **Animación procedural.** `MOODS` son funciones `(t, g)` que escriben valores objetivo en `T`; el bucle `frame` los lleva a `cur` con un resorte (`DEF`: se amortigua; `FLAG`: no). El chanchito es autónomo: un director elige gestos al azar de `GEST` (con `DUR`/`NEXT`) y **no reacciona a clics ni al cursor** (decisión explícita del usuario). Los accesorios (vaso, sartén, manzana, etc.) cuelgan del antebrazo y se contrarrotan con `inv2`. Al cambiar el rig en Blender hay que mantener esa convención: ver el docstring de `build_chanchi.py`.
3. **Estado y contenido.** `S` es el estado único (se persiste en `localStorage`, clave `chanchi.v1`, lista `SAVE`). Contenido en constantes: `OB` (onboarding), `ROUTINES`/`EXS`/`HOW`, `CAT` (alimentos), `REC` (recetas), `TIPS`/`FACTS`, `ACH` (logros).
4. **Lógica.** Plan semanal (`genPlan`/`syncWeek`, fechas reales por lunes), racha con un día de gracia (`recompute`), filtro de dieta de recetas (`DR`, `dietInfo`, `recipesFor`), avisos (`dayNotifs`, `fireNotif`, `scheduleNative`).
5. **Pantallas.** Objeto `V` con una función por pantalla (`V.home`, `V.train`, `V.work`, `V.cook`, `V.prog`, `V.alerts`...) que devuelve HTML; `render()` reemplaza `#app` y `afterRender()` engancha los eventos. Se hace `save()` en cada `render`.

## Cosas no obvias

- `window.__chanchi = {S, go, setMood, render, ...}` está expuesto para pruebas desde el navegador. Para probar flujos largos, fija `S.demo = true` (ejercicios de 1/5 de duración) o abre con `?demo=1`.
- El `pagehide`/intervalo de 3 s vuelve a guardar `S`: si editas `localStorage` a mano con la página abierta, se sobrescribe. Cambia `S` directamente y recarga.
- Avisos: en el navegador solo salen con la app abierta (`tickNotifs`, usa el service worker); en la app Android se programan 7 días con `@capacitor/local-notifications` (`NATIVE` detecta Capacitor). Con la app cerrada en PWA/iPhone haría falta un servidor de push, que no existe.
- `sw.js` es red-primero con `cache: 'no-cache'` para que las actualizaciones lleguen de inmediato; sube `CACHE` si cambias la lista de precarga.
- Cocina tiene dos pestañas (`S.ctab`): **Mi semana** (`genMenu`/`syncMenu`/`drawWeek`: 7 días x desayuno, almuerzo, colación y cena (`DES`/`COL` son listas de nombres de receta), se regenera cada lunes o al cambiar la dieta; cuotas de 2 legumbres y 2 pescados, máx. 2 carnes rojas/embutidos; `swapMeal` cambia una comida; `shopMap`/`drawShop` arman la lista de compras) y **Con lo que tengo** (`recipesFor`/`showRecipes`).
- Restricciones de salud (`impactSens`) quitan de `eligible()` las rutinas con saltos; hay avisos de "no reemplaza a un médico" que deben mantenerse.
- Commits: identidad local del repo, y terminan con `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. El repo `mnorambuenar/chanchi` es público.
