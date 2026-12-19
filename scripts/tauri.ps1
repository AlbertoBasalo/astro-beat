# Las terminales abiertas antes de instalar Rust pueden no encontrar Cargo.
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    $env:Path = "$HOME\.cargo\bin;$env:Path"
}
$ErrorActionPreference = 'Stop'
if ($args.Count -eq 1 -and $args[0] -eq 'dev') {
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
