# One-time setup. Needs Python 3.10-3.13, Node 22+ and Chrome or Edge.
# Run: powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot)
if (-not (Test-Path .venv)) { py -3.13 -m venv .venv; if ($LASTEXITCODE -ne 0) { throw "Python 3.13 not found: https://www.python.org/downloads/" } }
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw "pip install failed" }
New-Item -ItemType Directory -Force models | Out-Null
$base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
foreach ($f in "kokoro-v1.0.onnx", "voices-v1.0.bin") {
  if (-not (Test-Path "models\$f")) { curl.exe -fL -o "models\$f.part" "$base$f"; if ($LASTEXITCODE -ne 0) { throw "Download failed: $f" }; Move-Item "models\$f.part" "models\$f" }
}
Write-Host "Setup complete."
