# Las terminales abiertas antes de instalar Rust pueden no encontrar Cargo.
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    $env:Path = "$HOME\.cargo\bin;$env:Path"
}
$ErrorActionPreference = 'Stop'
if ($args.Count -eq 1 -and $args[0] -eq 'dev') {
    # En desarrollo, sembrar la biblioteca junto al ejecutable sin pisar copias locales.
    $library = Join-Path $PSScriptRoot '..\src-tauri\target\debug\midi'
    New-Item -ItemType Directory -Force -Path $library | Out-Null
    foreach ($song in Get-ChildItem -LiteralPath "$PSScriptRoot\..\midi" -File -Filter '*.mid') {
        $target = Join-Path $library $song.Name
        if (!(Test-Path -LiteralPath $target)) { Copy-Item -LiteralPath $song.FullName -Destination $target }
    }
    $config = Get-Content -Raw "$PSScriptRoot\..\src-tauri\tauri.conf.json" | ConvertFrom-Json
    try {
        $page = Invoke-WebRequest -UseBasicParsing -Uri $config.build.devUrl -TimeoutSec 2
        if ($page.Content.Contains('<title>Astro-beat</title>') -and $page.Content.Contains('/@vite/client')) {
            # Windows PowerShell pasa las comillas escapadas al ejecutable nativo.
            $args += @('--config', '{\"build\":{\"beforeDevCommand\":null}}')
        }
    } catch [System.Net.WebException] {
        # Tauri iniciará Vite mediante beforeDevCommand.
    }
}
& "$PSScriptRoot\..\node_modules\.bin\tauri.exe" @args
exit $LASTEXITCODE
