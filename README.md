# Futterrechner für Hunde

Web-App (PWA) für iPad, iPhone, Mac und andere Geräte. Kein Konto, kein Tracking. Deine Eingaben bleiben im Browser und werden nicht übertragen. Beim Aufruf verarbeitet GitHub Verbindungsdaten, siehe Datenschutzerklärung. Hunde, Futter und Rationen liegen im Browser des jeweiligen Nutzers und lassen sich als CSV sichern und laden.

## Auf GitHub Pages veröffentlichen

1. Neues Repository anlegen, zum Beispiel `futterrechner`. Mit GitHub Free muss es öffentlich sein.
2. Alle Dateien direkt in die oberste Ebene hochladen, nicht den umgebenden Ordner.
3. Settings > Pages > Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)`, speichern.
4. Nach kurzer Zeit ist die App unter `https://<name>.github.io/futterrechner/` erreichbar.

## Installieren

- iPad und iPhone: Adresse in Safari öffnen, Teilen > Zum Home-Bildschirm.
- Mac: in Safari Ablage > Zum Dock hinzufügen, oder in Chrome das Installieren-Symbol in der Adresszeile.

Die App speichert automatisch auf dem Gerät, auch ohne Export. Die installierte App hat unter Umständen einen anderen Speicher als der Browser. Vorhandene Daten vorher als CSV exportieren und in der App laden.

## Neue Version

Dateien ersetzen und in `sw.js` die `VERSION` erhöhen. Nutzer sehen dann „Eine neue Version ist da“. Ihre Daten bleiben erhalten.

## Dateien

- `index.html`: Oberfläche
- `rechenkern.js`: Formeln und Bedarfswerte
- `app.js`: Bedienung
- `druck.js`: Tagesplan mit PDF, Reiter, Anzeige des 3D-Hundes
- `speichern.js`: Speichern, CSV, Start
- `usda-daten.js`: 42 Zutaten aus USDA SR28
- `pudel-logo-hell.svg`, `pudel-logo-dunkel.svg`: Logo für helle und dunkle Flächen
- `IMG-20261226-WA0003.jpg`, `IMG-20261226-WA0004.jpg`: Favicon hell und dunkel
- `impressum.html`, `datenschutz.html`, `recht.css`: Rechtliches. Bei Änderungen an Speicherung, Hosting oder Kontakt die Datenschutzerklärung anpassen
- `pwa.js`, `sw.js`, `manifest.webmanifest`: Installation, Offline-Betrieb, Updates
- `hund3d.js`, `hund3d-daten.js`: 3D-Modelle der Pudel und ihre Anzeige
- `hund3d-andere.js`: 3D-Modell „Andere“ nach einem eigenen Gemälde, als Formeln
- `bls-daten.js`: Auszug aus dem Bundeslebensmittelschlüssel
- `cormorant-garamond.woff2`, `manrope.woff2`: Schriften, SIL Open Font License 1.1
- `aminos.js`: Aminosäuren aus USDA FoodData Central für Lücken im BLS
- `selen.js`: Selen für den BLS, aus deutschen Messwerten (Max Rubner-Institut) und USDA FoodData Central
- `bls-zusatz.js`: Biotin und Vitamin C dazu, gleiche Reihenfolge

## Quellen

- Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0. Karlsruhe. Auszug, Einheiten teilweise umgerechnet.
- USDA National Nutrient Database for Standard Reference, Release 28.
- U.S. Department of Agriculture, Agricultural Research Service: FoodData Central, SR Legacy (April 2018) und Foundation Foods (Oktober 2026), CC0. Daraus Aminosäuren, die im BLS fehlen, umgerechnet auf den Proteingehalt.
- Selen: First review on the selenium status in Germany covering the last 50 years and on the selenium content of selected food items. European Journal of Nutrition 62 (2023), doi 10.1007/s00394-022-02990-0, CC BY 4.0. Dazu USDA SR Legacy, CC0. Werte auf den Proteingehalt umgerechnet und ähnlichen Lebensmitteln zugeordnet.
- Bedarfswerte: FEDIAF Nutritional Guidelines 2024, NRC 2006.

Die Ergebnisse sind Startwerte und ersetzen keine tierärztliche Beratung. Kein Angebot von dr.ueke.de.
