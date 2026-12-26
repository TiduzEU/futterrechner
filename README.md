# Futterrechner für Hunde

Web-App, die den Energie- und Nährstoffbedarf eines Hundes berechnet und zeigt, wie gut eine Ration ihn deckt. Sie läuft im Browser, lässt sich installieren und funktioniert danach auch offline.

**App öffnen: [tiduzeu.github.io/futterrechner](https://tiduzeu.github.io/futterrechner/)**

## Was die App kann

- Tagesbedarf nach Gewicht, Alter, Aktivität und Lebensphase, auch für Welpen sowie trächtige und säugende Hündinnen
- Rationen aus über 7.000 Lebensmitteln und eigenen Futtermitteln, mit 42 Nährstoffen nach FEDIAF 2024 oder NRC 2006
- Tagesplan mit Mahlzeiten als PDF
- mehrere Hunde, gespeicherte Rationen und Sicherung als CSV

Kein Konto, kein Tracking. Deine Eingaben bleiben im Browser und werden nicht übertragen. Beim Aufruf verarbeitet GitHub Verbindungsdaten, siehe [Datenschutzerklärung](https://tiduzeu.github.io/futterrechner/datenschutz.html).

> Alle Ergebnisse sind Startwerte und ersetzen keine tierärztliche Beratung.

## Über das Projekt

Der Futterrechner ist ein nicht-kommerzielles Familienprojekt von Dr. Gordon Witham: kostenlos, ohne Werbung und ohne Verkauf. Kontakt steht im [Impressum](https://tiduzeu.github.io/futterrechner/impressum.html).

Inspiriert hat ihn „Hannes sein Futterrechner“ auf [dr.ueke.de](https://dr.ueke.de/hunde-ernaehren). Diese App ist eigenständig entwickelt und kein Angebot von dr.ueke.de.

## Quellen

| Daten | Quelle |
| --- | --- |
| Lebensmittel | Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, Karlsruhe. Auszug, Einheiten teilweise umgerechnet |
| 42 weitere Zutaten | USDA National Nutrient Database for Standard Reference, Release 28 |
| Aminosäuren, die im BLS fehlen | USDA FoodData Central, SR Legacy (April 2018) und Foundation Foods (Oktober 2026), CC0 |
| Selen | [First review on the selenium status in Germany](https://doi.org/10.1007/s00394-022-02990-0), European Journal of Nutrition 62 (2023), CC BY 4.0, ergänzt aus USDA SR Legacy, CC0 |
| Bedarfswerte | FEDIAF Nutritional Guidelines 2024, NRC 2006 |
| Schriften | Cormorant Garamond und Manrope, [SIL Open Font License 1.1](assets/fonts/OFL.txt) |

Ergänzte Aminosäuren und Selenwerte sind auf den Proteingehalt umgerechnet und ähnlichen Lebensmitteln zugeordnet.

## Aufbau

HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt.

```
index.html            App
impressum.html        Impressum
datenschutz.html      Datenschutzerklärung
manifest.webmanifest  Angaben für die Installation
sw.js                 Offline-Betrieb und Updates
assets/
  css/                base.css für alles, dazu modern.css oder classic.css
  js/                 Rechenkern, Bedienung, PDF, Sicherung
  data/               Nährwerte und Ergänzungen zum BLS
  models/             3D-Modell nach einem Gemälde
  fonts/ images/      Schriftlizenz, Logo
```

Schriften, App-Symbole, BLS-Auszug (`bls-daten.js`) und Pudelmodelle (`hund3d-daten.js`) liegen noch auf der obersten Ebene.

Nach jeder Änderung `VERSION` in `sw.js` erhöhen und neue Dateien dort eintragen, sonst erhalten Nutzer das Update nicht.
