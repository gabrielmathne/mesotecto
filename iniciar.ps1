# Sobe o Mesotecto completo: banco (Docker), API (NestJS) e site (Vite).
# Uso, a partir de qualquer pasta:
#   powershell -ExecutionPolicy Bypass -File ".\sismowatch\iniciar.ps1"

$ErrorActionPreference = 'Stop'
$raiz = $PSScriptRoot

# 1. Recarrega o PATH: terminais abertos antes de instalar Node/Docker nao enxergam os comandos novos
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'Node.js nao encontrado. Instale com: winget install OpenJS.NodeJS.LTS' }
if (-not (Test-Path $docker)) { throw 'Docker Desktop nao encontrado. Instale com: winget install Docker.DockerDesktop' }

function Test-Porta($porta) {
  [bool](Get-NetTCPConnection -State Listen -LocalPort $porta -ErrorAction SilentlyContinue)
}

# 2. Docker Desktop precisa estar aberto para o banco subir
& $docker info *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Abrindo o Docker Desktop...'
  Start-Process 'C:\Program Files\Docker\Docker\Docker Desktop.exe'
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep 3
    & $docker info *> $null
    if ($LASTEXITCODE -eq 0) { break }
  }
  if ($LASTEXITCODE -ne 0) { throw 'O Docker nao respondeu. Abra o Docker Desktop manualmente e rode o script de novo.' }
}

# 3. Banco PostgreSQL
Write-Host 'Subindo o banco PostgreSQL...'
Push-Location $raiz
& $docker compose up -d
Pop-Location

# 4. API e site, cada um na sua janela (pula o que ja estiver rodando)
if (Test-Porta 3000) { Write-Host 'API ja esta rodando na porta 3000.' }
else {
  Write-Host 'Abrindo a API (porta 3000)...'
  Start-Process powershell -WorkingDirectory "$raiz\backend" -ArgumentList '-NoExit', '-Command', "`$env:Path='$env:Path'; npm.cmd run start:dev"
}

if (Test-Porta 5173) { Write-Host 'Site ja esta rodando na porta 5173.' }
else {
  Write-Host 'Abrindo o site (porta 5173)...'
  Start-Process powershell -WorkingDirectory "$raiz\frontend" -ArgumentList '-NoExit', '-Command', "`$env:Path='$env:Path'; npm.cmd run dev"
}

Write-Host ''
Write-Host 'Pronto. Site: http://localhost:5173   API: http://localhost:3000/api/docs'
