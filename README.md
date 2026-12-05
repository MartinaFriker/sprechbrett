# Sprechbrett

Ein digitales Kommunikationsbrett mit Bildkarten für das iPad, nach dem Vorbild
eines analogen Bildkarten-Kommunikationsbuchs.

- **Oben (gelb, Farbe wählbar):** schmale senkrechte Klettstreifen (weiss oder schwarz, wie der Satzstreifen unten) mit Bildkarten: 2 bis 4 Streifen mit grossen Karten untereinander (2 oder 3 Streifen: 2 Karten je Streifen, 4 Streifen: 3 Karten). Rechts am Rand
  sind Register-Reiter, über die man zwischen den Seiten blättert.
- **Unten (blau, Farbe wählbar):** der Satzstreifen mit Platz für bis zu 4 grosse Karten. Das Kind zieht Karten hierher oder
  tippt sie an. Die Taste links (Mund mit Sprechblase) liest den Satz von
  links nach rechts vor. Die Taste rechts mit den drei Kärtchen legt alle
  Karten zurück.
- **Eltern-Bereich:** über das kleine Zahnrad oben links, geschützt mit einer
  Rechenaufgabe. Dort legt man Karten an (Plus-Felder), verschiebt sie per
  Ziehen auf einen anderen Platz (ist er besetzt, tauschen die Karten), bearbeitet Seiten und
  Reiter, ändert Hintergrundfarbe, Streifenzahl und Streifenfarbe und macht Sicherungen.

## Online stellen (HTTPS)

Das iPad braucht die App unter einer **https://**-Adresse. Nur dann
funktionieren Offline-Betrieb, Installation und Sicherung. Eine einfache und
kostenlose Möglichkeit ist **GitHub Pages**: Den Ordner als Repository auf
GitHub hochladen, dann unter *Settings → Pages* den Branch `main` als Quelle
wählen. Die App ist danach unter `https://<name>.github.io/<repo>/` erreichbar.
Eine Adresse wie `http://192.168.…:8642` vom Mac reicht nicht.

## Auf dem iPad installieren

1. Die https-Adresse der App in **Safari** öffnen.
2. **Teilen** → **Zum Home-Bildschirm**.
3. Die App über das neue Symbol starten. Sie läuft dann im Vollbild und auch
   ohne Internet. Nur die Bildsuche braucht Internet.

Tipp: Mit **Geführter Zugriff** (Einstellungen → Bedienungshilfen) bleibt das
Kind in der App.

## Eigene Bilder

Im Karten-Fenster und im Seiten-Fenster gibt es den Knopf **„Eigenes Bild …“**.
Auf dem iPad wählt man ein Foto aus der Fotomediathek, macht eines mit der
Kamera oder holt eines aus „Dateien“; am Mac öffnet sich der Finder. Danach
wählt man den quadratischen Ausschnitt: mit einem Finger verschieben, mit zwei
Fingern (oder dem Regler) vergrössern oder verkleinern. Der Regler startet in der
Mitte; ganz links passt das ganze Foto mit weissem Rand auf die Karte.
Das Wort tippt man selbst ein.

Eigene Bilder liegen nur auf dem Gerät und in der Sicherungsdatei. Anders als
die Piktogramme lassen sie sich nicht aus dem Internet nachladen.
HEIC-Fotos öffnen am Mac nur in Safari; sonst JPG oder PNG verwenden.

## Stimme

Unter **Einstellungen → Stimme** wählt man eine der deutschen Stimmen, die auf
dem iPad installiert sind (oder „Automatisch“), und stellt Tonlage und Tempo
ein. Eine höhere Tonlage klingt kindlicher. „Probehören“ spricht einen
Beispielsatz. Weitere und bessere Stimmen lädt man gratis unter
*Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch*.
Danach die App einmal ganz schliessen und neu öffnen.

## Eigene Tonaufnahmen

iOS gibt Web-Apps für Deutsch nur die Stimme „Anna“. Für andere Stimmen
(Mama, Papa, Geschwister, Schweizerdeutsch) nimmt man das Wort einer Karte
selbst auf: Im Karten-Fenster **„Wort aufnehmen“**, sprechen, **„Stopp“**
(nach 10 Sekunden stoppt die Aufnahme selbst), mit **„Anhören“** prüfen und
die Karte speichern. Beim ersten Mal fragt das iPad, ob die App das Mikrofon
benutzen darf.

Die Sprechen-Taste spielt dann für jede Karte die Aufnahme ab; Karten ohne
Aufnahme spricht die iPad-Stimme. Aufnahmen liegen nur auf dem Gerät und
kommen mit in die Sicherungsdatei.

## Sicherung

Alle Karten und Bilder sind nur auf diesem iPad gespeichert. Im Eltern-Bereich
unter **Einstellungen → Sicherung speichern** entsteht eine Datei
(`sprechbrett-JJJJ-MM-TT.json`), die man z. B. in „Dateien“ ablegt. Mit
**Sicherung laden** holt man sie zurück oder überträgt das Buch auf ein anderes
Gerät. Nach 30 Tagen ohne Sicherung erinnert die App daran.

## Piktogramme

Die Piktogramme stammen von [ARASAAC](https://arasaac.org).
Autor: Sergio Palao. Herkunft: ARASAAC (http://www.arasaac.org).
Lizenz: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de).
Eigentum: Regierung von Aragón (Spanien).
Die App darf deshalb nicht kommerziell genutzt werden.

## Entwicklung

Reines HTML/CSS/JavaScript ohne Build-Schritt.

- Tests (Node 20 oder neuer): `node --test`
- Lokal starten: `python3 -m http.server 8642`, dann http://localhost:8642 öffnen.
- Nach jeder Änderung an App-Dateien `VERSION` in `sw.js` erhöhen, damit
  installierte Geräte die neue Version laden.

## iPad-App (App-Store-Version)

Die App-Version verpackt denselben Code mit [Capacitor](https://capacitorjs.com)
als native iPad-App. Dort kann das Sprechbrett alle auf dem iPad geladenen
Stimmen nutzen (Safari erlaubt Web-Apps nur „Anna“).

- Voraussetzung: Xcode (Mac App Store), einmal geöffnet.
- `npm install`, dann `npm run ios:sync` (baut `www/` und kopiert es in das
  Xcode-Projekt unter `ios/`).
- `npm run ios:open` öffnet das Projekt in Xcode; dort ein iPad (Simulator oder
  per Kabel) wählen und starten.
- Nach jeder Änderung am Web-Code wieder `npm run ios:sync`.
- Daten der App und der Web-Version sind getrennt; übertragen mit
  „Sicherung speichern“ / „Sicherung laden“.

