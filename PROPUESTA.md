# Chanchito — app de vida sana para Chile (propuesta v0.1)

Estado (14-dic-2026): ya hay una app funcionando (PWA en GitHub Pages y APK Android con Capacitor). Este documento es la propuesta e investigación original; las secciones 5 y 7 quedaron superadas por la sección 0. Lo vigente está en `CLAUDE.md` y en la skill `chanchito`.

## 0. Decisiones tomadas (entrevista, dic-2026)
- Uso privado con amigos, sin tiendas: se aloja en un repositorio y se actualiza solo.
- Dispositivos: mezcla de Android e iPhone → **PWA** (web instalable) en GitHub Pages en vez de Expo/tiendas. Nota: los avisos con la app cerrada requieren Web Push (en iPhone solo si la app se agrega a la pantalla de inicio, iOS 16.4+) y un pequeño servidor que los envíe; ese servidor no existe todavía.
- Android: además hay un APK propio (Capacitor) que carga la web publicada y programa avisos locales nativos 7 días hacia adelante; se actualiza solo al abrir la app.
- Funciones sociales: se planeaban retos y racha del grupo (requiere un backend pequeño), pero el 14-dic-2026 el usuario decidió dejarlo **individual por ahora**; no está construido.
- Datos del usuario: solo en el teléfono (`localStorage`), sin servidor.
- Tono del chanchito: bromista y chileno.
- Primero funcionando: rutinas y animación del chanchito.
- Maqueta en `maqueta/index.html`.

## 1. Concepto en una línea
Un chanchito entrenador que te conoce, te arma un plan simple (ejercicio en casa + comida chilena real) y te acompaña durante el día con avisos cortos, cercanos y sin culpa.

## 2. Mascota: ojo con la imagen de referencia
La foto es un personaje 3D con aspecto de producto con derechos (probablemente de una serie/stickers). **No lo copiaría**: una app en tiendas con un personaje calcado arriesga rechazo o reclamo. Propuesta: personaje original con la misma "vibra" (regordete, cachetes rosados, expresivo, gorrito), con diseño propio (otro gorro, otra ropa, otra paleta). Se puede generar un set de poses/expresiones propio (saltando la cuerda, bebiendo agua, cocinando, durmiendo, celebrando).

Nombre elegido: **Chanchi**. Alternativas que se barajaron (hay que revisar disponibilidad y registro INAPI si algún día se publica): *Don Chancho*, *Chanchito Fit*, *Pachanchi*, *Cochinito Sano*. Tono: chileno cercano pero no caricaturesco ("¡Vamos po!", "una aguita ahora"), sin garabatos ni sobre-uso de modismos.

## 3. Funciones (de menos a más)

Implementado a la fecha: onboarding (nombre, metas, tiempo, equipo, restricciones, edad, salud, meta de agua y frecuencia de avisos; no pide sexo, estatura ni peso), plan semanal con rutinas en casa y racha con día de gracia, recetas con lo que hay en casa, menú semanal con lista de compras, avisos, seguimiento de agua, logros y la versión express para días sin ganas. Sin implementar: evolución del chanchito, retos, foto del plato, sellos "ALTO EN", clima y contexto local.

**MVP (lo que haría primero)**
1. Onboarding conversacional (el chanchito pregunta): edad, sexo, estatura, peso, objetivo (bajar peso / más energía / mantenerse), nivel de actividad, tiempo disponible, espacio y equipo en casa, alergias/intolerancias, condiciones (hipertensión, diabetes, embarazo, lesiones), presupuesto, horarios.
2. Plan semanal: 3–5 rutinas en casa de 10–25 min (sin equipo, con progresión), más una meta diaria de pasos/movimiento y pausas activas.
3. "Tengo X en el refrigerador": escribes o eliges ingredientes → 2–3 ideas de comidas con ingredientes comunes en Chile (porotos, lentejas, huevos, pan, palta, zapallo, atún en lata, etc.), pasos cortos y porciones razonables.
4. Notificaciones del chanchito: agua, pausa activa, consejo, dato curioso, recordatorio de comida. Frecuencia y horas configurables.
5. Seguimiento simple: agua, ejercicios hechos, racha. Sin contar calorías obligatorio.

**Segunda etapa**
- El chanchito evoluciona (más ágil, ropa nueva, ambientes) según constancia, no según peso.
- Retos semanales ("5 días de caminata de 20 min"), logros, mini-videos/animaciones de cada ejercicio.
- Lista de compras de feria/supermercado según el plan.
- Foto del plato → comentario amable (requiere IA con visión; hay que tratarla con cautela).
- Modo "día difícil": versión de 5 minutos del plan.

**Ideas diferenciadoras**
- Menú "a la chilena": cazuela, porotos con riendas, charquicán, ensalada chilena, pan amasado con porciones realistas, versiones más livianas de platos típicos, en vez de dietas genéricas gringas.
- Interpretación de sellos "ALTO EN" (Ley 20.606) por texto/foto de etiqueta.
- Contexto local: clima (rutina bajo techo en invierno), feria de la semana, once, almuerzo de oficina/colegio, fiestas patrias y Navidad ("plan anti-18").
- Tono sin culpa: el chanchito nunca reta ni muestra el peso como puntaje.

## 4. Lo que dice la investigación (verificado por búsqueda, con matices)

- **Guías Alimentarias para Chile:** Norma Técnica N° 230, aprobada por Res. Exenta 1810 (26-dic-2022), publicada en el Diario Oficial el 30-dic-2022; reemplaza la de 2013. Son 10 mensajes (comprar en ferias, más verduras y fruta, legumbres, lácteos, pescado, cocinar en casa, comer en compañía sin pantallas, reducir desperdicio). La página del MINSAL muestra además material de 2026: hay que revisar la versión vigente antes de fijar el contenido.
- **Actividad física (OMS 2020):** 150–300 min/semana de actividad aeróbica moderada (o 75–150 vigorosa) para adultos; "algo de actividad es mejor que nada". El dato de fuerza ≥2 días/semana lo vi solo en prensa: confirmar en el documento original de la OMS.
- **Contexto Chile:** ENS 2016-2017 reporta exceso de peso ~74% y sedentarismo alto (cifra de 86,7% con una definición estricta); las fuentes que encontré eran prensa y no el informe original, y dan cifras de obesidad algo distintas (31,2% vs 34,4%). Citar solo desde el informe del MINSAL. Hay también un dato reciente de "4 de cada 10 adultos activos" sin año claro.
- **Adherencia:** un estudio citado indica que solo 5,6% de adolescentes cumplía 3 o más recomendaciones de las guías: hay mercado y necesidad reales, pero también muestra que dar información no basta; hace falta hábito y motivación.
- **Notificaciones:** iOS permite como máximo 64 notificaciones locales pendientes por app (el orden en que se descartan no está claro en las fuentes). Android 12+ exige el permiso `SCHEDULE_EXACT_ALARM` para horas exactas. Para el chanchito no necesitamos hora exacta: bastan ventanas aproximadas.

## 5. Decisiones técnicas propuestas (superadas: se usó web + Capacitor, ver sección 0; solo siguen vigentes el banco propio de consejos y que los datos queden en el dispositivo)

| Tema | Propuesta | Por qué |
|---|---|---|
| Android + iOS | **Expo (React Native) + TypeScript** | Un solo código, builds en la nube (EAS) sin necesitar Mac para desarrollar; Windows-friendly |
| Notificaciones | Locales programadas, ~4–5 diarias, ventana rodante de 7 días, se reprograma al abrir la app | 7×5=35 < 64 de iOS; sin servidor ni cuentas para el MVP |
| Contenido de consejos | Banco propio curado (150–300 mensajes en español de Chile), con variantes y rotación sin repetir | Gratis, offline, controlable en calidad médica |
| "Tengo X, ¿qué cocino?" | Llamada a un modelo de Claude desde un **backend proxy** pequeño (nunca la clave dentro de la app) con prompt que fija contexto chileno, alergias y límites | Recetas flexibles; versión offline mínima con recetas fijas como respaldo |
| Datos del usuario | Solo en el dispositivo en el MVP | Son datos de salud (sensibles); menos riesgo y menos trabajo legal |
| Animación del chanchito | Lottie/Rive con 6–8 estados | Ligera y expresiva |

## 6. Riesgos y límites que no hay que olvidar
- **Salud:** la app no es un médico. Debe filtrar casos de riesgo (embarazo, diabetes, hipertensión, lesiones, menores, trastornos alimentarios) y derivar a profesional; evitar dietas muy bajas en calorías o promesas de bajar X kilos. Disclaimer claro.
- **Datos personales:** la ley chilena de protección de datos personales fue reformada recientemente; sin verificar los plazos de entrada en vigencia, **hay que confirmarlo antes de lanzar** si se guardan datos de salud en servidores. Tiendas piden además política de privacidad.
- **Fatiga de notificaciones:** demasiados avisos = desinstalación. Empezar con 3/día, ajustable, con "silencio" nocturno.
- **IA:** puede inventar recetas poco seguras (alérgenos, cocción). Validar contra las alergias declaradas y avisar.
- **Marca/personaje:** ver sección 2.

## 7. Siguiente paso sugerido (histórico: ya se hicieron los pasos 1 a 3, con web en vez de Expo)
1. Aprobar concepto y nombre de trabajo.
2. Prototipo clickeable (onboarding + pantalla del chanchito + "tengo X") para validar el tono.
3. MVP en Expo con notificaciones locales y banco de consejos.
4. Probar con 5–10 personas reales antes de pensar en tiendas.

## 8. Cuaderno de NotebookLM
La investigación profunda con NotebookLM ya se hizo (sección 9). Fuentes identificadas:
- https://www.minsal.cl/guias-alimentarias/
- https://www.minsal.cl/ministerio-de-salud-presenta-actualizacion-de-las-guias-alimentarias-para-chile/
- https://www.paho.org/es/noticias/26-11-2020-cada-movimiento-cuenta-para-mejorar-salud-dice-oms
- Informe ENS 2016-2017 (MINSAL) — por ubicar

## 9. Hallazgos de la investigación profunda (NotebookLM, dic-2026)
Esto actualiza las secciones 3 a 5: **la propuesta de Expo y de notificaciones locales quedó descartada** (ver sección 0).

**Diseño del hábito**
- Gamificación: una racha que se reinicia a cero o castigos como perder nivel generan frustración. Mejor puntaje adaptativo, días de descanso y "perdón" ante faltas. Un experimento de 40 días con puntos adaptativos mejoró la frecuencia del hábito, pero con muestra pequeña, solo midió agua y el efecto no se mantuvo al terminar: es una pista, no una garantía.
- El chanchito evoluciona por constancia, nunca por peso. Personalizarlo (accesorios, nombre) refuerza la autonomía.
- Entre amigos: preferir retos cooperativos y racha grupal antes que rankings individuales (los rankings pueden dañar la motivación). Esto respalda la elección de "retos y racha del grupo".
- "Día difícil" de 5 minutos: cuando la gente no cumple el plan ideal tiende a no hacer nada.
- Contenido: comida casera y de feria, legumbres, agua en vez de bebidas, evitar sellos "ALTO EN", comer sin pantallas y cocinar entre varios.

**Avisos en una PWA (lo más delicado)**
- iPhone: iOS 16.4 o superior, la app debe estar agregada a la pantalla de inicio y abrirse desde ese ícono; el permiso se pide solo tras un toque del usuario.
- iOS no admite push silencioso: cada aviso debe mostrar una notificación visible o Safari puede revocar el permiso. Límite de 4 KB por mensaje, sin botones de acción ni imágenes grandes.
- Hace falta un servidor que envíe los avisos (claves VAPID, o un servicio como FCM). Las notificaciones locales programadas no existen en una PWA, y el límite de 64 de iOS aplica a apps nativas, no a este caso.
- Android: se puede suscribir desde el navegador, pero los enlaces abiertos dentro de WhatsApp (WebView) no soportan push. Desde oct-2025 Chrome revoca permisos a sitios no instalados con poca interacción: conviene que instalen la app.
- Probar todo en un iPhone y un Android reales antes de invitar al grupo.

**Pendiente de verificar en fuentes originales**
- Cifras epidemiológicas de Chile (ENS 2016-2017), que hoy vienen de prensa.
- Ley chilena de protección de datos personales (antes de guardar datos de salud en servidores).

Ya verificado (ver `FRASES.md`, fuentes): fuerza muscular ≥2 días/semana (OMS 2020, BJSM) y los mensajes de las Guías Alimentarias, leídos en el rotafolio del MINSAL de 2026 (no menciona el número de la norma técnica).
