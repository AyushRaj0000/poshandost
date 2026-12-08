# पोषण सेतु · PoshanSetu

Offline-first early-warning app for Anganwadi workers, built from the PoshanSetu deck.
**Backend:** Python / Django + DRF · **App:** installable PWA (vanilla JS, no build step) ·
**Languages:** हिन्दी, English, मराठी, বাংলা.

## Run it
```bash
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo --reset                    # demo data from the deck
python manage.py runserver 0.0.0.0:8000
```
Open http://localhost:8000 (on a phone: http://<your-pc-ip>:8000, then Chrome menu → *Add to Home screen*).

Demo logins (password `demo1234`): `aww1` (Anganwadi worker) · `supervisor1` · `cdpo1`. Admin: `python manage.py createsuperuser` → /admin/.

## What's inside
| Deck pillar | Where |
|---|---|
| Risk engine (WHO + velocity + explainable reasons) | `core/risk.py` |
| One-Child-One-Action "top 3 visits" | `GET /api/bootstrap`, Today screen |
| 3-question home visit + closed loop (Flagged→Visited→Referred→Recovered, 14/21/28-day escalation to ASHA/Supervisor/CDPO) | `core/services.py`, Visit screen |
| Offline queue, idempotent sync | `static/app/js/store.js`, `POST /api/sync` |
| Poshan Tracker CSV + fuzzy Mother-ID matching | `core/importer.py`, `docs/sample_poshan_tracker.csv` |
| Multilingual UI + spoken Hindi advice | `static/app/js/i18n.js`, browser speech synthesis |
| Role views (AWW / Supervisor / CDPO) with data scoping | `core/services.py: scope_centers` |

Add a language: add one dictionary to `i18n.js` and one entry to `LANGS`. Tune thresholds in `core/risk.py: CONFIG`.

## Tests
`python manage.py test core` (21 tests: WHO thresholds, stagnation, scoping, idempotent sync, CSV import, case escalation).

## Known limits (honest list)
- On-device scoring covers only WHO MUAC and danger signs; velocity/ration/absence rules are confirmed by the server after sync.
- Weight-for-height z-score is used only if supplied (CSV `wfh_z`); WHO LMS tables are not bundled.
- Marathi/Bengali strings should be reviewed by native speakers. Bhashini/Whisper voice input is not wired; voice notes use the browser's speech recognition where available.
- This is a PWA, not an APK. To ship an APK: host over HTTPS and wrap with Bubblewrap (TWA) or Capacitor.
- Real-data use needs: HTTPS, `DJANGO_DEBUG=0`, a real `DJANGO_SECRET_KEY`, PostgreSQL, parental-consent flow and encryption at rest (DPDP Act 2023).

## Production (sketch)
```bash
export DJANGO_DEBUG=0 DJANGO_SECRET_KEY=... DJANGO_ALLOWED_HOSTS=your.domain
python manage.py collectstatic --noinput && gunicorn poshansetu.wsgi
```
