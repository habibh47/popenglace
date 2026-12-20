# Deploiement du site Popenglace sur le serveur Hestia (via le VPN)
# 1. Connecte le VPN.  2. Lance : powershell -ExecutionPolicy Bypass -File deploy.ps1
param(
  [string]$Server = "10.10.100.13",
  [int]$Port = 22,
  [string]$User = "popengla",
  [string]$Key = "$HOME\.ssh\popenglace_deploy",
  [string]$Remote = "/home/popengla/web/popenglace.sn/public_html"
)
$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$archive = Join-Path $dir "popenglace-site.tar.gz"

if (-not (Test-Path $archive)) { Write-Host "Archive introuvable : $archive" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $Key)) { Write-Host "Cle SSH introuvable : $Key" -ForegroundColor Red; exit 1 }

Write-Host "Test de la connexion a $Server (le VPN doit etre actif)..."
if (-not (Test-NetConnection $Server -Port $Port -InformationLevel Quiet)) {
  Write-Host "Serveur injoignable sur le port $Port. Verifie que le VPN est connecte." -ForegroundColor Red; exit 1
}

Write-Host "Envoi de l'archive..."
ssh -i $Key -p $Port -o StrictHostKeyChecking=accept-new "$User@$Server" "mkdir -p ~/tmp"
scp -i $Key -P $Port $archive "${User}@${Server}:tmp/popenglace-site.tar.gz"
if ($LASTEXITCODE -ne 0) { Write-Host "Echec de l'envoi." -ForegroundColor Red; exit 1 }

Write-Host "Mise en ligne dans $Remote ..."
ssh -i $Key -p $Port "$User@$Server" "set -e; test -d '$Remote'; find '$Remote' -mindepth 1 -delete; tar -xzf ~/tmp/popenglace-site.tar.gz -C '$Remote'; rm -f ~/tmp/popenglace-site.tar.gz; ls '$Remote' | head"
if ($LASTEXITCODE -ne 0) { Write-Host "Echec de la mise en ligne." -ForegroundColor Red; exit 1 }

Write-Host "Site en ligne : https://popenglace.sn/" -ForegroundColor Green
