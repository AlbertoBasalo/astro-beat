$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
    $files = @(
        'src-tauri/target/release/astro-beat.exe'
        'midi/Orbita.mid'
        'src/audiowide-LICENSE.txt'
        'docs/process/PRUEBA.txt'
    )
    $version = (Get-Content -Raw package.json | ConvertFrom-Json).version
    $zip = "src-tauri/target/release/Astro-beat-$version-portable.zip"
    Compress-Archive -LiteralPath $files -DestinationPath $zip -Force
    $check = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
    Expand-Archive -LiteralPath $zip -DestinationPath $check
    foreach ($file in $files) {
        $copy = Join-Path $check (Split-Path $file -Leaf)
        if ((Get-FileHash $file).Hash -ne (Get-FileHash $copy).Hash) {
            throw "Error al verificar $file"
        }
    }
    Get-FileHash $zip | Format-List
} finally {
    Pop-Location
}
