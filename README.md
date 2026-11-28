# DealerReview — Car Dealership Review Application

A student capstone project with a React + Vite frontend and a Django REST Framework backend. The backend uses SQLite and Django session authentication.

Full Stack Car Dealership Review Application developed as part of the IBM Full Stack Software Developer Capstone Project.

## Requirements

- Python 3.12 or newer and the project's `.venv`
- Node.js and npm

The backend packages are listed in `backend/requirements.txt`. The frontend dependencies are managed by `frontend/package.json`.

## Start the backend

Open PowerShell and run:

```powershell
cd C:\Users\sanik\Downloads\car-dealership-review-app\car-dealership-review-app\backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py seed_dealers
..\.venv\Scripts\python.exe manage.py runserver localhost:8000
```

`seed_dealers` is safe to run again; it updates the same sample records. Django creates the SQLite database at `backend/db.sqlite3`.

## Start the frontend

In a second PowerShell window:

```powershell
cd C:\Users\sanik\Downloads\car-dealership-review-app\car-dealership-review-app\frontend
npm.cmd install
npm.cmd run dev
```

Open the frontend at **http://localhost:5173**. The API is at **http://localhost:8000/api/** and the Django admin is at **http://localhost:8000/admin/**.

To run the frontend production build, use `npm.cmd run build` in `frontend`. To run backend checks and tests, use `..\.venv\Scripts\python.exe manage.py check` and `..\.venv\Scripts\python.exe manage.py test` in `backend`.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/dealers/` | List dealerships |
| GET | `/api/dealers/?state=Kansas` | Filter dealerships by state |
| GET | `/api/dealers/<id>/` | Dealership details and its reviews |
| GET | `/api/reviews/` | List reviews; optionally use `?dealer=<id>` |
| POST | `/api/reviews/` | Add a review while logged in |
| POST | `/api/reviews/sentiment/` | Analyze `{"text":"..."}` and return a simple word-list sentiment |
| GET | `/api/auth/csrf/` | Set the CSRF cookie required for browser requests |
| GET | `/api/auth/me/` | Check the current login session |
| POST | `/api/auth/register/` | Register and sign in a user |
| POST | `/api/auth/login/` | Sign in |
| POST | `/api/auth/logout/` | Sign out |

The frontend calls these APIs using the Axios service in `frontend/src/services/api.js`. Browser sessions use Django cookies and CSRF tokens; review creation requires an authenticated user. Reviewers' usernames are taken from the authenticated account, rather than trusted from submitted form data.

## Features and demonstration notes

- Dealer listings and details come from SQLite-backed API responses, not frontend fixtures.
- Search by dealer name or city and filter by state.
- Registration, login, logout, and review submission use Django authentication.
- Review ratings and dealer average ratings are validated/calculated by the backend.
- Sentiment analysis is intentionally a small rule-based word list for demonstration; it is not a machine-learning model.
- The seed command creates clearly illustrative sample dealers. Replace these with verified information before presenting them as real businesses.
- Contact Us is an informational page; a contact inbox or message-submission backend is not configured.
- The development `SECRET_KEY` is generated when Django starts unless `DJANGO_SECRET_KEY` is set in the environment. Configure a persistent secret and production security settings before deployment. This project has not been deployed.

## Project layout

```text
backend/
  config/                 Django settings and project URLs
  dealership/             Models, API, serializers, tests, and seed command
frontend/
  src/services/api.js     Axios client and API error helper
  src/auth.jsx            Shared session-authentication state
  src/App.jsx             React routes and pages
```
