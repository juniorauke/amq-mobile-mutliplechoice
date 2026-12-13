# AMQ Mobile – aplikacja z WebView (wersja startowa, nieprzetestowana)

Kompletny projekt Gradle. Nie wymaga Android Studio, jeśli budujesz w chmurze (GitHub Actions).

## Sposób 1: bez instalowania czegokolwiek (GitHub Actions)
1. Załóż konto na github.com i utwórz nowe repozytorium (może być prywatne).
2. Wgraj do niego całą zawartość tego folderu (Add file → Upload files, przeciągnij pliki i foldery).
   Jeśli folder `.github` się nie wgra (ukryty przez system), utwórz plik ręcznie:
   Add file → Create new file, nazwa `.github/workflows/build.yml`, i wklej zawartość z tej paczki.
3. Zakładka **Actions** → workflow "Build APK" → poczekaj kilka minut aż zrobi się zielony
   (przy pierwszym uruchomieniu może trwać dłużej).
4. Wejdź w ten przebieg, na dole w sekcji **Artifacts** pobierz `amq-mobile-apk`. W środku jest `app-debug.apk`.
5. Przerzuć APK na telefon i zainstaluj (Android zapyta o zgodę na instalację z nieznanych źródeł).

Po zmianie skryptu wystarczy podmienić `app/src/main/assets/amq-mobile.js` w repozytorium
i poczekać na nowy przebieg.

## Sposób 2: Android Studio
File → Open → wskaż ten folder, poczekaj na Sync, potem Run albo Build → Build APK(s).

Jeśli coś nie przejdzie, skopiuj komunikat błędu (z logu Actions albo z Gradle) i wklej go Claude.
