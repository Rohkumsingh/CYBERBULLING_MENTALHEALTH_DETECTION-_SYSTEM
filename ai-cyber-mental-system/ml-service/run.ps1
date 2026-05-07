$ErrorActionPreference = "Stop"
$deps = Join-Path $env:LOCALAPPDATA "ai_ml_deps"
$env:PYTHONPATH = $deps
python -m uvicorn app:app --host 127.0.0.1 --port 8000
