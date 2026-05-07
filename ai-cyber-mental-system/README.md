# AI-Powered Cyberbullying and Mental Health Detection System

Production-ready full-stack system:
- React frontend
- Spring Boot backend
- FastAPI ML inference service
- MySQL persistence

## Folder Structure
- `ml-service/` FastAPI + real model training/inference
- `backend/` Spring Boot API and MySQL persistence
- `frontend/` React app with analyze flow and dashboard charts
- `sql/schema.sql` DB schema

## 1) Start ML service
```powershell
cd ml-service
./train.ps1
./run.ps1
```

## 2) Start backend
```powershell
cd backend
mvn spring-boot:run
```
Environment variables:
- `DB_URL` (default `jdbc:mysql://localhost:3306/cyber_mental_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true`)
- `DB_USERNAME` (default `root`)
- `DB_PASSWORD` (default `root`)
- `ML_SERVICE_URL` (default `http://127.0.0.1:8000`)

## 3) Start frontend
```powershell
cd frontend
npm install
npm run dev
```

Default frontend URL: `http://localhost:5173`

## API Contract
- Frontend -> `POST /api/analyze`
- Backend -> FastAPI `POST /predict`
- Backend dashboard -> `GET /api/dashboard`
