# Chanchi para Android (Capacitor)

Empaqueta `../maqueta` como app Android. El APK se compila en GitHub Actions (`.github/workflows/android.yml`),
no hace falta instalar Java ni Android Studio.

## Obtener el APK
1. En GitHub: pestaña **Actions** → **APK Android** → última ejecución verde.
2. Abajo, en **Artifacts**, descarga `chanchi-apk` (zip con `app-debug.apk`).
3. Pásalo al teléfono e instálalo (hay que permitir "instalar apps de orígenes desconocidos").

## Actualizar
Cada cambio en `maqueta/` o `android-app/` dispara una compilación nueva. Para instalar encima de la versión
anterior, el APK tiene que estar firmado con la misma clave: guarda una clave estable en el secreto
`DEBUG_KEYSTORE_BASE64` del repositorio. Sin ese secreto, cada APK trae una clave nueva y Android pide
desinstalar la app antes (se pierden los datos guardados).

## Local (opcional)
Requiere Node 24, JDK 21 y Android SDK.
```
cd android-app
npm install
npm run sync
cd android && ./gradlew assembleDebug
```
