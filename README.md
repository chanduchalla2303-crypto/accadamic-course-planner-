# PS-01 Academic Course Planning System

Full-stack project:
- Frontend: React + Vite JSX
- Core backend: Spring Boot Java REST API
- Node backend: Express + MongoDB content/audit CRUD API
- Semantic gateway: FastAPI integration proxy
- SQL database: PostgreSQL / pgAdmin 4

## Run order

### 1. PostgreSQL
Create database:
```sql
CREATE DATABASE academic_course_db;
```
Then run `db/schema.sql` in pgAdmin Query Tool.

### 2. Spring Boot Backend
Open `backend` in Spring Tool Suite.
Update `backend/src/main/resources/application.properties` if your PostgreSQL password is different.
Run:
```bash
mvn spring-boot:run
```
Backend runs on: `http://localhost:8002`

### 3. Node.js MongoDB Backend
Make sure MongoDB is running locally, then:
```bash
mongosh < db/mongo-seed.js
cd node-backend
npm install
npm run dev
```
Node API runs on: `http://localhost:8010`

### 4. FastAPI Gateway
```bash
cd frontend\fastapi-gateway
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8005
```
FastAPI runs on: `http://localhost:8005`

### 5. React Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5174`

Login:
- Email: `mahi@student.com`
- Password: `student123`
- Admin Email: `admin@klu.edu`
- Admin Password: `admin123`

If your tables already exist in pgAdmin, run `db/seed-safe.sql` once so Spring Boot has the demo login, courses and prerequisites without dropping existing rows.

## Quick start (Windows)

Use the bundled PowerShell helper to open each service in its own window (recommended):

```powershell
.\scripts\start-all.ps1
```

To print the commands instead of opening new windows, run:

```powershell
.\scripts\start-all.ps1 -NoNewWindows
```

## Main output
Open React app, explore courses, add courses semester-wise, validate prerequisites/credits, and search semantic course content.
