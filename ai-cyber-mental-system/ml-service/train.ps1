$ErrorActionPreference = "Stop"
$deps = Join-Path $env:LOCALAPPDATA "ai_ml_deps"
if (-not (Test-Path $deps)) {
  python -m pip install --target $deps -r requirements.txt
}
$env:PYTHONPATH = $deps
python train_models.py
