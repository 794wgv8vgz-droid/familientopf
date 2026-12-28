# Familientopf

Essensplaner für die Familie: Jede Person hat ein Profil, daraus entsteht ein Wochenmenü mit gemeinsamer Basis (zum Beispiel Reis) und verschiedenen Einlagen. Mit Einkaufsliste für mehrere Schweizer Geschäfte, Preise in CHF.

- Seite: `index.html` (reines HTML/JavaScript, läuft über GitHub Pages)
- Gemeinsame Daten: Supabase, Tabellen in `supabase/schema.sql`, Adresse in `config.js`
- Zugang der Familie: Link mit `#f=<Familienschlüssel>`. Wer den Link hat, kann alles sehen und ändern. **Den Schlüssel nie in dieses Repository schreiben.**
- Preise: Aldi Suisse jede Woche automatisch (`aktualisieren.mjs`), Coop und Migros von Hand mit Quelle
- Nach Änderungen: `node test.js && node bauen.mjs`

## Preise und Kochbuch
- `aktualisieren.mjs` liest jede Woche Aldi, Lidl und Denner neu. Bei Aktionen zählt der Normalpreis. Coop und Migros sperren automatische Zugriffe, dort stammen die Preise aus Suchergebnissen (ohne Datum) oder von euren Kassenbons.
- `kochbuch.js`: 446 Rezepte aus [Public Domain Recipes](https://publicdomainrecipes.com) (Unlicense), auf Deutsch übersetzt und auf Schweizer Masse umgerechnet. Änderungen direkt in der Datei machen.
- Reste: `HALT` in `logic.js` enthält vorsichtige Richtwerte, wie lange Zutaten nach dem Öffnen halten.
- `recipes4.js`, `recipes5.js`: alle Gerichte im Wochenplan. Jedes geht auf ein Rezept im Kochbuch zurück und hat eine geprüfte Basis und passende Einlagen.
- `bilder/`: Fotos zu den Rezepten, ebenfalls gemeinfrei. `kochbuch-bilder.js` listet auf, welche es gibt.
