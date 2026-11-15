#Requires -Version 7.0
<#
.SYNOPSIS
  Baixa binários FFmpeg LGPL pinados (fonte confiável + SHA-256).
#>
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$manifestPath = Join-Path $PSScriptRoot "VERSION.json"
if (-not (Test-Path $manifestPath)) {
    throw "Manifesto não encontrado: $manifestPath"
}

$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$url = [string]$manifest.downloadUrl
$expectedSha = ([string]$manifest.sha256).ToUpperInvariant()
$assetName = [string]$manifest.assetName

if ([string]::IsNullOrWhiteSpace($url) -or [string]::IsNullOrWhiteSpace($expectedSha)) {
    throw "VERSION.json inválido: downloadUrl e sha256 são obrigatórios."
}

if ($url -notmatch '^https://github\.com/(FFmpeg-Builds/FFmpeg-Builds|BtbN/FFmpeg-Builds)/releases/download/') {
    throw "URL rejeitada: use apenas releases oficiais do FFmpeg-Builds/BtbN no GitHub."
}

$tmpRoot = Join-Path $PSScriptRoot "tmp"
$outDir = Join-Path $PSScriptRoot "win-x64"
$zipPath = Join-Path $tmpRoot $assetName

New-Item -ItemType Directory -Force -Path $tmpRoot | Out-Null

Write-Host "Baixando $($manifest.ffmpegVersion) (LGPL)..."
Write-Host "Fonte: $url"
Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing

$actualSha = (Get-FileHash -Path $zipPath -Algorithm SHA256).Hash.ToUpperInvariant()
if ($actualSha -ne $expectedSha) {
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
    throw "SHA-256 inválido.`nEsperado: $expectedSha`nObtido:   $actualSha"
}

Write-Host "SHA-256 OK."

$extractDir = Join-Path $tmpRoot "extract"
if (Test-Path $extractDir) {
    Remove-Item $extractDir -Recurse -Force
}

Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force
$binSource = Get-ChildItem $extractDir -Directory | Select-Object -First 1
if (-not $binSource) {
    throw "Arquivo ZIP sem pasta raiz esperada."
}

$binPath = Join-Path $binSource.FullName "bin"
if (-not (Test-Path $binPath)) {
    throw "Pasta bin não encontrada em $($binSource.FullName)."
}

if (Test-Path $outDir) {
    Remove-Item $outDir -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$required = @(
    "avutil-*.dll",
    "avcodec-*.dll",
    "avformat-*.dll",
    "avfilter-*.dll",
    "avdevice-*.dll",
    "swresample-*.dll",
    "swscale-*.dll",
    "ffmpeg.exe",
    "ffprobe.exe"
)

foreach ($pattern in $required) {
    $matches = Get-ChildItem -Path $binPath -Filter $pattern -File
    if (-not $matches) {
        throw "Arquivo obrigatório ausente no pacote: $pattern"
    }
    Copy-Item $matches.FullName -Destination $outDir -Force
}

$licenseSource = Join-Path $binSource.FullName "LICENSE.txt"
if (Test-Path $licenseSource) {
    Copy-Item $licenseSource (Join-Path $outDir "LICENSE-FFmpeg.txt") -Force
}

Remove-Item $tmpRoot -Recurse -Force

Write-Host "Binários instalados em: $outDir"
& (Join-Path $outDir "ffmpeg.exe") -hide_banner -version | Select-Object -First 2
