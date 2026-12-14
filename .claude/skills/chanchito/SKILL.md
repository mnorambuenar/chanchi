---
name: chanchito
description: App de vida sana con el chanchito entrenador "Chanchi" (rutinas en casa, comida chilena, avisos), uso privado entre amigos, en C:\Users\Manu\Claude\Projects\Chanchito. PWA en GitHub Pages + app Android (Capacitor) que carga esa web. Usar SIEMPRE que se trabaje en este proyecto - animación 3D del chanchito, modelo Blender, pantallas y lógica de maqueta/index.html, rutinas, recetas, frases y avisos, publicación en Pages, APK y firma. NO leer completo - ir al §0 y leer solo la sección de la tarea.
---

# Chanchito — Fuente única de verdad

> Complementa `CLAUDE.md` del repo (comandos y arquitectura corta). Aquí van el cómo-se-hace, las decisiones y las trampas ya encontradas. Todo texto de cara al usuario: español de Chile, tono bromista, **nunca culpa**, sin calorías/kilos/"debes".

## §0 Índice de ruteo

| Tarea | Ir a |
|---|---|
| Decisiones de producto y reglas que no se rediscuten | §1 |
| Agregar/cambiar un gesto, mood o animación del chanchito | §2 |
| Cambiar el modelo 3D (Blender) | §3 |
| Agregar rutina, ejercicio, receta, logro, pregunta de onboarding | §4 |
| Frases, consejos, datos de salud, avisos | §5 |
| Probar cambios (navegador, trampas de prueba) | §6 |
| Publicar: Pages, APK, firma, actualizaciones | §7 |
| Pendientes y qué NO hacer todavía | §8 |

## §1 Decisiones fijas

- **Privado, sin tiendas.** Amigos con Android e iPhone. Web = PWA en https://mnorambuenar.github.io/chanchi/maqueta/ (repo público `mnorambuenar/chanchi`). Android = APK propio que **carga esa URL** (las actualizaciones llegan sin reinstalar). iPhone = PWA (agregar a inicio, iOS 16.4+ para avisos).
- **Individual por ahora.** Progreso grupal (racha compartida, retos) se diseñó pero el usuario dijo "de momento individual". No construir sin que lo pida.
- **Chanchi es autónomo:** hace gestos solo y **NO reacciona a clics ni al cursor**.
- **Look:** 3D suave con personaje original (no copiar referencias con derechos).
- **Salud:** no se guardan datos sensibles en memoria del asistente. La app guarda todo en `localStorage` del teléfono; no hay servidor. Antes de guardar datos de salud en un servidor hay que revisar la ley chilena de protección de datos (no revisada).
- Mantener siempre el aviso "no reemplaza a un médico ni a un nutricionista", y que `impactSens()` quite las rutinas con saltos si hay lesión, corazón/presión, embarazo o 65+.
- Naming, posicionamiento, copy de venta o lanzamiento → agente `marketing-diseno` (no tiene Bash: producir/publicar se hace en la sesión principal).

## §2 Animación del chanchito (`maqueta/index.html`)

- `MOODS[nombre]=(t,g)=>{...}` escribe en `T` (objetivos). `g = t - mstart` es el tiempo desde que empezó el mood. El bucle `frame` lleva `T` a `cur` con resorte (K=190, C=16) solo para claves de `DEF`; las de `FLAG` (booleanos, strings como `say`, `mouth`) no se amortiguan.
- Helpers: `clamp`, `eo` (ease-out), `ph(g,[límites])` → `[fase, k local]`. Para fases usa `ph`, no `if` encadenados a mano.
- Gesto nuevo = (1) función en `MOODS`, (2) nombre en `GEST`, (3) duración en `DUR`, (4) variantes de frase en `SAY[nombre]` (array; se elige con `pv`, estable mientras dura el mood), (5) `NEXT` si encadena otro mood. Si el mood ya pone `T.say` por fases, eso manda sobre `SAY`.
- **No uses `Math.random()` dentro de un mood** (parpadea cada frame): usa `pv(array)`.
- Brazos: `alx/alz/arx/arz`; codos `elbL/elbR` (doblar hacia arriba con el brazo levantado de lado) y `elfL/elfR` (doblar hacia adelante). Bíceps `bic`. Accesorios (vaso, sartén, manzana, campana...) cuelgan del antebrazo y se contrarrotan con `inv2`: si agregas uno, sigue ese patrón.
- Esfuerzo en rutina: `workEff`/`workPush`/`workSay` se aplican en `frame` solo si `S.screen==='work'` (sudor, rubor, respiración, temblor). Lo calcula `upd()` dentro de `runEx`.
- Pose de comer: la manzana va frente al pecho y sube a la boca; con el brazo al costado parecía "bíceps" (ya corregido, no volver a eso).
- La alfombra de yoga es hija de `scene`, no del chanchito (si no, camina con él). Props nuevos que deban quedarse en el piso: igual.
- Modelo procedural de respaldo: `?v=code` fuerza `buildPig` en lugar del GLB.

## §3 Modelo en Blender

- `blender/build_chanchi.py`; Blender 5.3 en `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. Comando en `CLAUDE.md`.
- Coordenadas escritas en convención three.js (Y arriba, +Z frente); `b()` convierte. Cada articulación es un `Empty` con el **mismo nombre que la animación espera** (`ForeL/ForeR`, `BicepL/BicepR`, etc.). Renombrar rompe la animación.
- `emp()` pone la posición del hijo **relativa al pivote del padre**. Si un hijo aparece desplazado, revisa eso primero.
- Tras exportar, probar en el navegador: la pose por defecto y los gestos de brazos (flex, drink, snack, punch).

## §4 Contenido: rutinas, ejercicios, recetas, logros

- **Ejercicio:** `EXS[id]=[nombre, mood]` + instrucciones en `HOW[id]=[[3 pasos],'más fácil']` + categoría en `CATX` (cardio/fuerza/estirar/respirar) para las frases durante la rutina.
- **Rutina:** `ROUTINES` `{id,n,min,lvl,needs?,tags,desc,steps:[[ejercicioId,segundos],...]}`. Etiquetas que el plan usa: `energia, cardio, fuerza, estirar, relajo, variado, silencioso`. `GTAG` mapea metas → etiquetas. Rutinas con `saltos`/`jacks` se filtran solas por salud.
- **Plan semanal:** `genPlan` (patrones de 3/4/5 días), `syncWeek` (regenera cada lunes; los días pasados solo conservan lo hecho), `recompute` (racha con **un** día de gracia). Todo con fechas reales `YYYY-MM-DD` (`fmt`, `dateOf`).
- **Receta:** `REC` `{n,e,k:'plato'|'bebida',time,need:G([alternativas],...),opt:G(...),steps,tip}`. Cada grupo de `need` son alternativas; el filtro de dieta (`DR`, `dietInfo`) mira los **nombres de ingredientes con regex**, así que escribe "pollo", "queso", "pan", "marraqueta", etc. de forma reconocible. Si una receta sirve a un vegetariano, que ningún grupo `need` tenga solo carnes.
- **Menú semanal:** `genMenu` elige 14 platos para almuerzo y cena (todo `k:'plato'` fuera de `DES` y `COL`) más un desayuno (`DES`) y una colación (`COL`) por día (`S.menu.d[día]=[almuerzo,cena,desayuno,colación]`; para que una receta sea desayuno o colación, súmala por nombre a esas listas) respetando dieta (`dietInfo`), con cuotas `LEG`/`FISH` (2 c/u) y tope `RED` (2); `S.menu={wk,dk,d,chk,hist}` en `SAVE`; `hist` hace que no se repitan las últimas ~20 comidas (rotación mensual). Una receta nueva `k:'plato'` entra sola como almuerzo/cena. Los ingredientes que cuentan como legumbre, pescado o carne roja están en `LEG`/`FISH`/`RED`: si agregas uno, súmalo ahí.
- **Logro:** `ACH` `{id,e,n,d,v:()=>valor,m:()=>meta}`; `checkAch` dispara el toast.
- **Onboarding:** `OB` (multi con `excl` para "Ninguna"). Si agregas una clave nueva a `S`, agrégala a `SAVE` o no se guarda.

## §5 Frases, consejos y avisos

- Las frases viven como constantes JSON en `index.html` (bloque tras `SAY`: `TIPS`, `FACTS`, `GREET`, `WORK_*`, `NT`, etc.). `FRASES.md` es la copia legible para revisar con el usuario: **si cambias una, cambia ambas**.
- Datos de salud: solo afirmaciones verificadas. Verificadas (14-dic-2026): OMS 2020 (150–300 min/semana, fuerza 2+ días), Guías Alimentarias MINSAL (legumbres y pescado ≥2/semana, 5 porciones fruta/verdura, 6–8 vasos de agua, sin pantallas, legumbres + cereales) y sueño 7+ horas (AASM/SRS 2015). Los datos 13–18 y el 11 de FRASES.md **no** están respaldados: no conectarlos sin verificar.
- Avisos: `dayNotifs(off)` arma el día (rota categorías según frecuencia 2/3/5 y los interruptores). En web: `tickNotifs` cada 20 s + service worker, solo con la app abierta. En Android (`NATIVE`): `scheduleNative` programa 7 días con `@capacitor/local-notifications`, canal `avisos` (importancia 4). Con la app cerrada en PWA/iPhone haría falta un servidor de push (no existe).
- Pantalla de inicio: `moodLine()` da la primera frase según estado/hora; después `nextSay()` rota cada 10 s un mazo mezclado sin repetir hasta agotarlo.

## §6 Cómo probar

- Servidor: `preview_start` nombre `chanchi-maqueta` (puerto 8765; la config está en `C:\Users\Manu\Claude\Projects\.claude\launch.json`, un nivel sobre el repo). Detenerlo con `preview_stop` al terminar. Después de editar, recargar con `location.reload()`.
- Ayudas: `window.__chanchi = {S, go, setMood, render, ...}`. `S.demo=true` o `?demo=1` acorta los ejercicios a 1/5. Para vistas grandes del chanchito, inyectar `.stage{height:430px!important}`.
- **Trampa:** el intervalo de 3 s y `pagehide` re-guardan `S`. Si editas `localStorage` con la página abierta, se pisa. Cambia `S` en memoria y recarga.
- **Trampa:** el panel del navegador va lento y el usuario a veces hace clic en él; si una prueba por temporizadores falla raro, repetir con esperas más largas y re-navegar.
- Revisión de sintaxis rápida: extraer el `<script type="module">` y pasarlo por `node --check`.
- Verificado solo en el navegador de la app. **No** verificado en teléfono real: actualización de la web dentro del APK, avisos con la app cerrada, que salgan como ventana flotante.

## §7 Publicar

- `git push origin main` → GitHub Pages publica en ~1 min → la web y el APK ya muestran el cambio. Commits con identidad local del repo y cierre `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **APK:** el workflow `.github/workflows/android.yml` se dispara con cambios en `maqueta/`, `android-app/` o el workflow; también `gh workflow run android.yml`. Bajarlo: `gh run list --workflow android.yml --limit 1` y `gh run download <id> -n chanchi-apk -D apk`. Solo hace falta APK nuevo para cambios **nativos** (ícono, permisos, plugins, `android-app/android/`).
- **Firma estable:** secreto `DEBUG_KEYSTORE_BASE64`; copia local en `keystore/` (gitignored). El workflow imprime la huella SHA-256 y debe ser `b3d63ad0…`. Si cambia, Android pedirá desinstalar y se pierden los datos. El `build.gradle` usa `CHANCHI_KEYSTORE` explícito (Gradle ignoraba el archivo en `~/.android`).
- `sw.js` es red-primero con `cache:'no-cache'`; sube `CACHE` si cambias la precarga.
- En Android, `server.url` apunta a la web publicada: si Pages cae en la primera apertura, queda en blanco.
- No hay Release público del APK (el usuario dijo "ahora no"). Descargar el artifact exige cuenta de GitHub.

## §8 Pendientes y límites

- Probar en teléfono real: actualización encima del APK, avisos programados, ventana flotante (depende del canal de Android, no del código).
- La notificación extra de Chrome "Presiona para copiar la URL para esta app" apareció con la PWA instalada; se atribuye a Android/Samsung (fuente: artículo de Progressier), no a nuestro código. Con el APK nativo debería no aparecer (sin confirmar).
- Instrucciones de ejercicio (`HOW`) y avisos de salud escritos por el asistente: **sin validar por un profesional**.
- Recetas con IA real (hoy son 26 fijas) requieren un backend proxy; avisos con la app cerrada en iPhone requieren servidor de push; progreso grupal requiere backend. Ninguno existe; no iniciar sin pedido.
- Aún no se decidió pasar a una app "real" (TypeScript/React) con rutinas y recetas; la maqueta de un archivo es lo vigente.
- Deuda menor: planes en pantallas angostas parten los nombres en 2–3 líneas; sin pausa entre ejercicios; frase "se pasó de 8 vasos" sin usar (meta con tope).
