$ErrorActionPreference = 'Stop'
function Get-ReleaseDigest([IO.Stream]$Stream) {
    $sha = [Security.Cryptography.SHA256]::Create()
    try { return [BitConverter]::ToString($sha.ComputeHash($Stream)).Replace('-', '') }
    finally { $sha.Dispose(); $Stream.Dispose() }
}

Push-Location (Split-Path $PSScriptRoot)
try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $version = (Get-Content -Raw package.json | ConvertFrom-Json).version
    if ($version -ne (Get-Content -Raw src-tauri/tauri.conf.json | ConvertFrom-Json).version) {
        throw 'Las versiones de package.json y tauri.conf.json deben coincidir.'
    }
    $env:Path = "$HOME\.cargo\bin;$env:Path"
    bun test
    if ($LASTEXITCODE -ne 0) { throw 'Han fallado las pruebas.' }
    bun run tauri build --no-bundle
    if ($LASTEXITCODE -ne 0) { throw 'Ha fallado la compilacion. Comprueba si el ejecutable sigue abierto.' }

    $files = [ordered]@{
        'astro-beat.exe' = 'src-tauri/target/release/astro-beat.exe'
        'audiowide-LICENSE.txt' = 'src/audiowide-LICENSE.txt'
        'PRUEBA.txt' = 'docs/process/PRUEBA.txt'
    }
    $root = (Get-Location).Path
    foreach ($file in Get-ChildItem midi -Recurse -File -Filter '*.mid') {
        $entry = $file.FullName.Substring($root.Length + 1).Replace('\', '/')
        $files[$entry] = $file.FullName
    }
    foreach ($sample in 'midi/Orbita.mid', 'midi/oxygene-4.mid') {
        if (!$files.Contains($sample)) { throw "Falta $sample" }
    }

    $zip = Join-Path $root "src-tauri/target/release/Astro-beat-$version-portable.zip"
    $pending = "$zip.$([guid]::NewGuid()).partial"
    $archive = [IO.Compression.ZipFile]::Open($pending, 'Create')
    try {
        foreach ($name in $files.Keys) {
            $source = (Resolve-Path -LiteralPath $files[$name]).Path
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $source, $name)
        }
    } finally { $archive.Dispose() }

    $archive = [IO.Compression.ZipFile]::OpenRead($pending)
    try {
        if ($archive.Entries.Count -ne $files.Count) { throw 'Contenido inesperado en el ZIP.' }
        foreach ($name in $files.Keys) {
            $hash = Get-ReleaseDigest ($archive.GetEntry($name).Open())
            $source = (Resolve-Path -LiteralPath $files[$name]).Path
            if ($hash -ne (Get-ReleaseDigest ([IO.File]::OpenRead($source)))) {
                throw "Error al verificar $name"
            }
        }
    } finally { $archive.Dispose() }

    Move-Item -LiteralPath $pending -Destination $zip -Force
    Write-Output "$($files.Count) archivos verificados."
    Write-Output $zip
    Write-Output ("SHA256 " + (Get-ReleaseDigest ([IO.File]::OpenRead($zip))))
} finally {
    Pop-Location
}
