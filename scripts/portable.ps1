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
    bun scripts/version.ts --check
    if ($LASTEXITCODE -ne 0) { throw 'Versiones incompatibles.' }
    $env:Path = "$HOME\.cargo\bin;$env:Path"
    bun test
    if ($LASTEXITCODE -ne 0) { throw 'Han fallado las pruebas.' }
    bun run tauri build --bundles nsis --config src-tauri/installer.json
    if ($LASTEXITCODE -ne 0) { throw 'Ha fallado la compilacion. Comprueba si el ejecutable sigue abierto.' }

    $files = [ordered]@{
        'astro-beat.exe' = 'src-tauri/target/release/astro-beat.exe'
        'LICENSE' = 'LICENSE'
        'licenses/audiowide-LICENSE.txt' = 'src/audiowide-LICENSE.txt'
        'licenses/dependencies.md' = 'dist/licenses.md'
        'PRUEBA.txt' = 'docs/process/PRUEBA.txt'
    }
    # Solo se distribuyen los temas elegidos expresamente.
    $samples = @('canon-3.astro-beat.mid')
    foreach ($sample in $samples) {
        if ($sample -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*[.][a-z0-9]+(-[a-z0-9]+)*[.]mid$') {
            throw "Nombre de tema incorrecto: $sample"
        }
        $files["midi/$sample"] = "midi/$sample"
    }
    $root = (Get-Location).Path
    $zip = Join-Path $root "src-tauri/target/release/Astro-beat-$version-windows-x64.zip"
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
    $digest = Get-ReleaseDigest ([IO.File]::OpenRead($zip))
    $sumFile = Join-Path (Split-Path $zip) 'SHA256SUMS.txt'
    [IO.File]::WriteAllText($sumFile, "$digest  $([IO.Path]::GetFileName($zip))" + [char]10)
    Write-Output $sumFile
    Write-Output "SHA256 $digest"

    # Las betas anteriores requieren una sola linea en SHA256SUMS.txt.
    $release = Split-Path $zip
    $setupName = "Astro-beat-$version-windows-x64-Setup.exe"
    $setup = Join-Path $release $setupName
    Copy-Item -LiteralPath "$release/bundle/nsis/Astro-beat_${version}_x64-setup.exe" -Destination $setup -Force
    $setupDigest = Get-ReleaseDigest ([IO.File]::OpenRead($setup))
    [IO.File]::WriteAllText("$setup.sha256", "$setupDigest  $setupName" + [char]10)
    Write-Output $setup
    Write-Output "SHA256 $setupDigest"
} finally {
    Pop-Location
}
