JuliSoduko – installierbare Progressive Web App (PWA)
====================================================

Die App läuft vollständig im Browser, ohne externe Abhängigkeiten oder Serverlogik.
Design, neun Bildmotive, Spiellogik und Spielstand-Speicherung sind übernommen.

ONLINE STELLEN
1. ZIP entpacken.
2. Alle entpackten Dateien und den Ordner bilder/ unverändert auf einen statischen
   Webhost hochladen. index.html muss im gewählten Webverzeichnis liegen.
3. Die HTTPS-Adresse der App im Browser aufrufen.
4. App installieren und die Seite einmal online laden, damit der Offline-Cache
   fertig eingerichtet werden kann. Danach funktioniert das Spiel auch offline.

INSTALLIEREN
Android (Chrome): „App installieren“ oder im Browsermenü „Zum Startbildschirm“.
iPhone/iPad (Safari): Teilen > Zum Home-Bildschirm > Hinzufügen.
Windows/macOS (Chrome/Edge): Installationssymbol in der Adressleiste oder im Menü.
Die genaue Anzeige hängt von der Browser-Version ab.

LOKAL TESTEN
Im entpackten Ordner ein Terminal öffnen und eingeben:
    python3 -m http.server 8000
Unter Windows ggf. python statt python3 verwenden.
Dann http://localhost:8000/ in Chrome oder Edge öffnen.
Das direkte Öffnen von index.html ermöglicht nur den Browserbetrieb, nicht die
vollständige PWA-Installation. Eine normale HTTP-Adresse im WLAN reicht dafür
ebenfalls nicht aus; für andere Geräte wird HTTPS benötigt.

SPIELSTÄNDE
Die Spielstände werden auf dem jeweiligen Gerät und in der jeweiligen
Browser-Umgebung gespeichert. Keine geräteübergreifende Synchronisierung.
Bei Wechsel der Webadresse oder Löschen von Browserdaten können sie fehlen.

DATEIEN
index.html             Benutzeroberfläche
style.css              Design und responsives Layout
app.js                 Spiellogik, Hinweise, LocalStorage, Installation
manifest.webmanifest   Installationsdaten und App-Name
sw.js                  Offline-Cache (bei Änderungen CACHE-Version erhöhen)
bilder/                Neun PNG-Motive
icon-192.png           App-Icon
icon-512.png           App-Icon
LIZENZ-*.txt           Lizenzinformationen zu den gelieferten Bildmotiven

Der QR-Code aus dem Originalpaket wurde nicht übernommen, weil er auf eine
frühere Webadresse verweist. Ein QR-Code für diese Fassung kann erstellt
werden, sobald sie unter einer endgültigen HTTPS-Adresse veröffentlicht ist.

Die Bildmotive sind aus dem Noto Color Emoji Font gerenderte PNG-Grafiken.
Die beiliegenden Lizenzinformationen beziehen sich auf Noto Emoji.
