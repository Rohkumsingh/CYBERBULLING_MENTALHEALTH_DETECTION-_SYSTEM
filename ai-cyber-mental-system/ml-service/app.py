from __future__ import annotations
import re
from pathlib import Path
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from textblob import TextBlob
BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
vectorizer = joblib.load(MODELS_DIR / "vectorizer.pkl")
cyberbullying_model = joblib.load(MODELS_DIR / "cyberbullying_model.pkl")
mental_health_model = joblib.load(MODELS_DIR / "mental_health_model.pkl")

app = FastAPI(title="Cyberbullying and Mental Health ML Service", version="1.0.0")

class PredictRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)

class PredictResponse(BaseModel):
    cyberbullying: str
    sentiment: str
    mental_health_risk: str
    alert: str
    confidence_score: float

def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"https?://\\S+|www\\.\\S+", " ", text)
    text = re.sub(r"[^a-z0-9\\s']", " ", text)
    text = re.sub(r"\\s+", " ", text)
    return text.strip()

def sentiment_label(text: str) -> str:
    polarity = TextBlob(text).sentiment.polarity
    if polarity > 0.2:
        return "Positive"
    if polarity < -0.2:
        return "Negative"
    return "Neutral"

def calibrate_mental_risk(cleaned_text: str, model_pred: str, proba_map: dict[str, float], cyber_pred: str) -> str:
    polarity = TextBlob(cleaned_text).sentiment.polarity
    strong_distress_terms = [
        "kill myself", "suicide", "end my life", "self harm", "no reason to live",
        "can't go on", "want to die", "worthless", "hopeless"
    ]
    medium_distress_terms = [
        "depressed", "anxious", "panic", "empty", "overwhelmed", "exhausted",
        "lonely", "helpless", "numb", "hate myself"
    ]
    has_strong = any(t in cleaned_text for t in strong_distress_terms)
    has_medium = any(t in cleaned_text for t in medium_distress_terms)

    p_high = proba_map.get("High", 0.0)
    p_mod = proba_map.get("Moderate", 0.0)

    if has_strong or p_high >= 0.40:
        return "High"
    if has_medium or p_mod >= 0.38 or (cyber_pred == "Cyberbullying" and polarity < -0.15):
        return "Moderate"
    if model_pred == "High" and p_high >= 0.30:
        return "High"
    if model_pred == "Moderate" and p_mod >= 0.30:
        return "Moderate"
    return "Low"


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest) -> PredictResponse:
    cleaned = clean_text(payload.text)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Text becomes empty after preprocessing")

    vectorized_text = vectorizer.transform([cleaned])

    cyber_pred = cyberbullying_model.predict(vectorized_text)[0]
    mental_model_pred = mental_health_model.predict(vectorized_text)[0]

    cyber_proba = float(np.max(cyberbullying_model.predict_proba(vectorized_text)))
    mental_proba_values = mental_health_model.predict_proba(vectorized_text)[0]
    mental_classes = list(mental_health_model.classes_)
    mental_proba_map = {label: float(mental_proba_values[idx]) for idx, label in enumerate(mental_classes)}
    mental_pred = calibrate_mental_risk(cleaned, mental_model_pred, mental_proba_map, cyber_pred)
    mental_proba = max(mental_proba_map.get(mental_pred, 0.0), float(np.max(mental_proba_values)))
    confidence = round((cyber_proba + mental_proba) / 2.0, 4)

    sentiment = sentiment_label(cleaned)
    alert = (
        "⚠️ Harmful or critical content detected"
        if cyber_pred == "Cyberbullying" or mental_pred == "High"
        else "✅ Content appears safe"
    )

    return PredictResponse(
        cyberbullying=cyber_pred,
        sentiment=sentiment,
        mental_health_risk=mental_pred,
        alert=alert,
        confidence_score=confidence,
    )
