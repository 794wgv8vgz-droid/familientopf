# Familientopf

Essensplaner für die Familie: Jede Person hat ein Profil, daraus entsteht ein Wochenmenü mit gemeinsamer Basis (zum Beispiel Reis) und verschiedenen Einlagen. Mit Einkaufsliste für mehrere Schweizer Geschäfte, Preise in CHF.

- Seite: `index.html` (reines HTML/JavaScript, läuft über GitHub Pages)
- Gemeinsame Daten: Supabase, Tabellen in `supabase/schema.sql`, Adresse in `config.js`
- Zugang der Familie: Link mit `#f=<Familienschlüssel>`. Wer den Link hat, kann alles sehen und ändern. **Den Schlüssel nie in dieses Repository schreiben.**
- Preise: Aldi Suisse jede Woche automatisch (`aktualisieren.mjs`), Coop und Migros von Hand mit Quelle
- Nach Änderungen: `node test.js && node bauen.mjs`
