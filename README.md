# Weihnachts-Quizshow

Quizshow für die Weihnachtsfeier, als statische Seite auf Vercel.

- `index.html`: die Show (Moderator-Bildschirm). Nur mit Zugangscode.
- `team.html` (`/team`): Seite für die Team-Handys. Jedes Team meldet sich mit seinem eigenen 4-stelligen Team-Code an.
- `middleware.js`: Zugangscode-Seite. Liest den Code aus der Umgebungsvariable `QUIZ_CODE` und den Moderator-Schlüssel aus `QUIZ_HOST_KEY` (beides nur in den Vercel-Einstellungen, nicht im Repo).
- Songs und Bilder liegen nicht im Repo, sondern im Supabase-Speicher; `/media/*` wird dorthin umgeleitet.
- Gespielte Fragen und der Handy-Modus laufen über Supabase (Tabellen `weihnachtsquiz_*`, Funktionen `wq_*`).
