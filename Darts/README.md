# 🎯 Darts Arena

Darts-Scorer, Trainings-App und Gegner in einem – mit Caller, CPU in 10 Stufen, Statistik und Motivationssystem.
Eine Oberfläche (`web/`) für beide Varianten: **PWA** im Browser und **Android-APK** (WebView-Hülle mit nativer
Sprachausgabe und Selbst-Update).

## Installation

➡️ Schritt-für-Schritt-Anleitung zum Weitergeben (inkl. iPhone): [`ANLEITUNG.md`](ANLEITUNG.md)

| Gerät | So geht's |
|---|---|
| 📱 Android | Unter [Releases](https://github.com/Schnielz87/Apps---APK---PWA/releases) `Darts-Arena.apk` laden und installieren („Unbekannte Quellen“ erlauben). |
| 🌐 iPhone, PC, jedes Handy | https://schnielz87.github.io/Apps---APK---PWA/darts/ öffnen → „Zum Startbildschirm“ / „App installieren“. Läuft danach offline. |
| 🛒 Google Play | `Darts-Arena-PlayStore.aab` in der Play Console hochladen (Variante ohne eigene Update-Funktion). |

## Funktionen

- **14 Spielmodi** – Match: X01 (101–1001, Double/Master/Single-Out, Double-/Master-In, Legs & Sets), Cricket, Elimination, Copycat (Leben, Vorlage nachwerfen, Innen/Außen-Felder)
  (Standard, Cut-Throat, ohne Punkte), Shanghai, Halve-It, Killer, Baseball. Training: Around the Clock, Bob's 27,
  Checkout-Training, Scoring 99, Doppel-Training, 121-Checkout-Leiter.
- **🌐 Online-Modus:** gegen Freunde per Raum-Code/Einladungslink oder „gegen alle“ (automatische Gegnersuche je Spielart).
  Spiel direkt von Gerät zu Gerät (WebRTC, `web/js/online.js`, PeerJS – MIT, liegt in `web/js/vendor/`), inkl. Revanche,
  Wiederverbinden und Abgleich nach Verbindungsabbruch. Kein Konto, kein eigener Server.
- **⭐ Freundesliste:** Freundes-Code/-Link, Online-Status (online/spielt/offline) und Spielanfragen mit Annehmen/Ablehnen (`web/js/friends.js`).
- **CPU-Gegner in 10 Stufen** (Ø ca. 25 bis 115, Doppelquote ~4 % bis ~64 %) – realistisches Wurfmodell: Streuung nach
  oben/unten größer, Doppel-Nervosität bei schwächeren Stufen, gelegentliche Ausreißer, eigenes Wurf-Tempo je Stufe;
  kalibriert per Simulation (`tools/kalibrieren.mjs`), spielt Checkout-Wege wie ein Profi.
- **Caller:** The Showman (englisch, im Stil der TV-Referees), Der Kommentator, Die Schiedsrichterin, Lady Oche,
  Kneipen-Kalle, Robo-Caller 3000. The Showman und Lady Oche sprechen im TV-Stil („Ladies and gentlemen …“, Pausen, Betonung).
- **Eigene Stimmen einsprechen:** Assistent sagt jede Ansage vor, nimmt automatisch auf (stoppt bei Stille), schneidet zu und
  geht weiter. Zahlen werden aus ~40 Bausteinen zusammengesetzt (`web/js/voice.js`) – beliebig viele Stimmen, Deutsch oder Englisch.
- **Sound-Paket aus Dateien** (z. B. lizenzierte Caller-Dateien `180.mp3`, `noscore.mp3`, `gameshot.mp3` …).
- **Eingabe:** Summe per Tastenfeld (schnell), Feld für Feld (S/D/T), oder direkt auf der Scheibe. Rückgängig jederzeit.
- **Checkout-Hilfe** für jeden Rest, inklusive Bogey-Warnung.
- **Motivation:** XP & Level mit Rängen, 29 Erfolge, Tages-Challenge, Tages-Serie, persönliche Rekorde.
- **🎯 Wurfanalyse je Spieler** (`web/js/throwlog.js`, `web/js/analysis.js`): jeder eingegebene Dart wird mit Trefferpunkt und Ziel gespeichert –
  Streuungsbild aufs Board, Gruppierung ums Ziel (Tendenz + Streukreis), Entwicklung pro Woche, Triple-/Doppelquote,
  T20-Umfeld, Doppel-Übersicht und Trainingstipps mit Direktstart. Zeitraum 7/30/90 Tage oder gesamt.
- **🏅 Aufnahmen-Statistik** (`web/js/visits.js`): zählt je Spieler jede geworfene Aufnahme-Punktzahl (X01/Scoring) je Monat –
  höchste Aufnahme mit Anzahl/Datum, alle Werte ab 100, Verteilung, häufigste Aufnahmen, Vergleich mit dem Vormonat.
- **Statistik:** Ø 3-Dart, First 9, Checkout-Quote, 180er/140+/100+, bestes Leg, Verlauf-Diagramm, Trefferbild (Heatmap).
- **📷 Kamera-Autoscore (Beta, zuschaltbar):** Handy auf Stativ, Scheibe wird automatisch erkannt
  (rot-grüne Ringe → Oval, `web/js/boarddetect.js`) und kalibriert, erkennt neue Darts per Bildvergleich
  und trägt sie ein (Korrektur jederzeit). Alles läuft auf dem Gerät (`web/js/cam.js`).
- **Menü-Musik** (eingebauter Loop oder eigener Song vom Gerät), Animationen, Soundeffekte, Vibration.
- Einstellungen als Registerkarten (Profil · Caller · Sound · Spiel · System).
- Profile für mehrere Spieler, Spiel fortsetzen nach Neustart, Sicherung/Wiederherstellung, komplett offline.

## Updates (wie bei allen anderen Apps)

- Jeder Push auf `Darts/**` erzeugt Version **`1.0.<Laufnummer>`** von `.github/workflows/darts.yml`
  → Release `darts-v1.0.<Lauf>` mit `Darts-Arena.apk` (fester Name), versionierter APK, `Darts-Arena-PlayStore.aab`, `Darts-Arena-PWA.zip`.
- **APK:** prüft alle 24 h (abschaltbar, *Mehr → Updates*), zeigt „⬆ Update“, lädt die APK und öffnet den Installer.
  Nur Releases mit Präfix `darts-v` zählen – weitere Apps im Repo stören nicht.
- **PWA:** Service Worker mit Versions-Cache; neue Version → Hinweis → Antippen → aktualisiert.
- Daten (Profile, Statistik, Einstellungen) bleiben bei Updates erhalten – sofern die APK immer mit **demselben
  Schlüssel** signiert ist (Secrets `SIGNING_KEYSTORE_BASE64`, `SIGNING_STORE_PASSWORD`, `SIGNING_KEY_ALIAS`, `SIGNING_KEY_PASSWORD`).

## Entwicklung

```bash
node Darts/test/games.test.mjs                      # alle Spiele simulieren, Checkouts 2–170 prüfen
cd Darts/web && python3 -m http.server 8080         # PWA lokal testen
cd Darts/android && ./gradlew assembleGithubRelease # APK (braucht Android SDK)
NODE_PATH=$(npm root -g) node Darts/tools/logo.mjs  # Logo + alle Icons neu erzeugen
```
