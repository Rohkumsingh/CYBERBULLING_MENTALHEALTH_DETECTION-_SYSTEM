# AI Cyberbullying and Mental Health ML Service

## Artifacts
- `models/cyberbullying_model.pkl`
- `models/mental_health_model.pkl`
- `models/vectorizer.pkl`

## Train real models
```powershell
./train.ps1
```

## Run API
```powershell
./run.ps1
```

## Endpoint
- `POST /predict`
- payload: `{ "text": "..." }`
