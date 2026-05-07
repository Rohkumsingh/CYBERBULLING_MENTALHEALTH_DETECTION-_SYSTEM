from __future__ import annotations
import json
import re
from pathlib import Path
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from textblob import TextBlob

ROOT = Path(__file__).resolve().parent
DATASET_PATH = ROOT.parent.parent / "Cyberbullying-Detection-using-Machine-Learning" / "Dataset.json"
MODELS_DIR = ROOT / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"https?://\\S+|www\\.\\S+", " ", text)
    text = re.sub(r"[^a-z0-9\\s']", " ", text)
    text = re.sub(r"\\s+", " ", text)
    return text.strip()


def sentiment_bucket(text: str) -> str:
    polarity = TextBlob(text).sentiment.polarity
    if polarity > 0.2:
        return "Supportive"
    if polarity < -0.2:
        return "Cyberbullying"
    return "Neutral"


def mental_bucket(is_bullying: bool, text: str) -> str:
    polarity = TextBlob(text).sentiment.polarity
    critical_terms = [
        "hopeless", "worthless", "kill myself", "suicide", "end my life",
        "can't go on", "self harm", "die", "no reason to live"
    ]
    has_critical = any(t in text for t in critical_terms)
    if has_critical or (is_bullying and polarity < -0.2):
        return "High"
    if is_bullying or polarity < 0.0:
        return "Moderate"
    return "Low"


def load_training_frame() -> pd.DataFrame:
    with DATASET_PATH.open("r", encoding="utf-8") as fp:
        records = json.load(fp)

    rows = []
    for item in records:
        content = (item.get("content") or "").strip()
        labels = (((item.get("annotation") or {}).get("label")) or [])
        if not content or not labels:
            continue
        binary = 1 if str(labels[0]) == "1" else 0
        cleaned = clean_text(content)
        if not cleaned:
            continue

        cyber = "Cyberbullying" if binary == 1 else sentiment_bucket(cleaned)
        mental = mental_bucket(binary == 1, cleaned)
        rows.append({"text": cleaned, "cyber": cyber, "mental": mental})

    if not rows:
        raise RuntimeError("No valid samples found for training")

    return pd.DataFrame(rows)


def train_and_save(df: pd.DataFrame) -> None:
    x_train, x_test, y_train, y_test = train_test_split(
        df["text"],
        df["cyber"],
        test_size=0.2,
        random_state=42,
        stratify=df["cyber"],
    )

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=50000)
    x_train_vec = vectorizer.fit_transform(x_train)
    x_test_vec = vectorizer.transform(x_test)

    cyber_model = LogisticRegression(max_iter=2000, n_jobs=None)
    cyber_model.fit(x_train_vec, y_train)

    mental_model = LogisticRegression(
        max_iter=2500,
        class_weight="balanced",
        solver="lbfgs"
    )
    mental_model.fit(vectorizer.transform(df["text"]), df["mental"])

    print("Cyberbullying model report")
    print(classification_report(y_test, cyber_model.predict(x_test_vec)))
    print("Mental risk model report")
    print(classification_report(df["mental"], mental_model.predict(vectorizer.transform(df["text"]))))

    joblib.dump(vectorizer, MODELS_DIR / "vectorizer.pkl")
    joblib.dump(cyber_model, MODELS_DIR / "cyberbullying_model.pkl")
    joblib.dump(mental_model, MODELS_DIR / "mental_health_model.pkl")


if __name__ == "__main__":
    frame = load_training_frame()
    print(frame["cyber"].value_counts())
    print(frame["mental"].value_counts())
    train_and_save(frame)
    print(f"Saved model artifacts in: {MODELS_DIR}")
