# Fynora Play
Developer: Foysal
Extracted web build from KuroStream debug APK (Capacitor). www/ is the built web app; capacitor.config.json appId com.fynoraplay.app.
Note: original TypeScript source was not in the APK; JS is minified build output. Firebase/google-services config still references the old project — new Firebase project needed before release.

## APK build
GitHub Actions workflow `.github/workflows/build-apk.yml` builds a debug APK on every push to main (and manually via workflow_dispatch): npm ci → cap add android → capacitor-assets (icon/splash from assets/) → cap sync → gradlew assembleDebug. APK is uploaded as the `fynora-play-debug-apk` artifact. The android/ folder is generated in CI, not committed. Release/signed build needs a keystore + new Firebase project (google-services.json) before Play Store/sale.
