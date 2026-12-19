$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '../scripts/update.ps1')
$sandbox = Join-Path ([IO.Path]::GetTempPath()) ('astro-test-' + [guid]::NewGuid())
$root = Join-Path $sandbox 'portable'
$stage = Join-Path $sandbox 'stage'
$backup = Join-Path $sandbox 'backup'
$rsa = [Security.Cryptography.RSACryptoServiceProvider]::new(3072)
$rsa.PersistKeyInCsp = $false
try {
    foreach ($name in ($appFiles + @('midi/local.mid','temas.json','config.json'))) {
        foreach ($folder in @($root,$stage)) {
            $path = Join-Path $folder $name
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
            [IO.File]::WriteAllText($path,$folder)
        }
    }
    $file = Join-Path $stage 'LICENSE'
    $manifest = (Get-FileHash -LiteralPath $file).Hash + '  test.zip'
    if (!(Test-ReleaseChecksum $file 'test.zip' $manifest)) { throw 'SHA-256 valido rechazado' }
    if (Test-ReleaseChecksum $file 'other.zip' $manifest) { throw 'Nombre incorrecto' }
    if (Test-ReleaseChecksum $file 'test.zip' ('0' * 64 + '  test.zip')) { throw 'SHA-256 incorrecto aceptado' }
    $key = $rsa.ToXmlString($false)
    $data = [Text.Encoding]::UTF8.GetBytes('1.0.0 ' + (Get-FileHash -LiteralPath $file).Hash)
    $signature = [Convert]::ToBase64String($rsa.SignData($data,
        [Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1))
    if (!(Test-ReleaseSignature $file '1.0.0' $signature $key)) { throw 'Firma valida rechazada' }
    if (Test-ReleaseSignature $file '1.0.1' $signature $key) { throw 'Version manipulada' }
    $last = Join-Path $stage 'astro-beat.exe'
    [IO.File]::Delete($last)
    $failed = $false
    try { Install-Application $root $stage $backup {} } catch { $failed = $true }
    if (!$failed) { throw 'No detecta archivo ausente' }
    foreach ($name in $appFiles) {
        if ([IO.File]::ReadAllText((Join-Path $root $name)) -ne $root) { throw ('Fallo al restaurar ' + $name) }
        [IO.File]::WriteAllText((Join-Path $stage $name),$stage)
    }
    Install-Application $root $stage $backup {}
    foreach ($name in $appFiles) {
        if ([IO.File]::ReadAllText((Join-Path $root $name)) -ne $stage) { throw 'No se actualizo' }
    }
    foreach ($name in @('midi/local.mid','temas.json','config.json')) {
        if ([IO.File]::ReadAllText((Join-Path $root $name)) -ne $root) { throw 'Datos alterados' }
    }
    foreach ($name in $appFiles) {
        [IO.File]::WriteAllText((Join-Path $stage $name),'new')
    }
    $failed = $false
    try { Install-Application $root $stage (Join-Path $sandbox 'backup2') { throw 'Inicio fallido' } }
    catch { $failed = $true }
    if (!$failed) { throw 'No detecta error de inicio' }
    foreach ($name in $appFiles) {
        if ([IO.File]::ReadAllText((Join-Path $root $name)) -ne $stage) { throw 'Fallo al revertir el inicio' }
    }
    Write-Host 'OK SHA-256, firma, recuperacion y datos personales'
} finally {
    $rsa.Dispose()
    if ([IO.Directory]::Exists($sandbox)) { [IO.Directory]::Delete($sandbox,$true) }
}
