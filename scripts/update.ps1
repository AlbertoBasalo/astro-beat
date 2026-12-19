$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Test-ReleaseChecksum($File, $Name, $Manifest) {
    $hash = (Get-FileHash -LiteralPath $File -Algorithm SHA256).Hash
    return $Manifest.Trim() -ieq ($hash + '  ' + $Name)
}

function Test-ReleaseSignature($File, $Version, $Signature, $PublicKey) {
    $rsa = [Security.Cryptography.RSA]::Create()
    try {
        $rsa.FromXmlString($PublicKey)
        $hash = (Get-FileHash -LiteralPath $File -Algorithm SHA256).Hash
        $data = [Text.Encoding]::UTF8.GetBytes($Version + ' ' + $hash)
        return $rsa.KeySize -ge 3072 -and $rsa.VerifyData($data, [Convert]::FromBase64String($Signature),
            [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)
    } finally { $rsa.Dispose() }
}

$appFiles = @('LICENSE','PRUEBA.txt','licenses/audiowide-LICENSE.txt','licenses/dependencies.md','astro-beat.exe')

function Expand-Application($File, $Stage) {
    $archive = [IO.Compression.ZipFile]::OpenRead($File)
    try {
        foreach ($name in $appFiles) {
            $entry = $archive.GetEntry($name)
            if (!$entry -or !$entry.Length) { throw 'Paquete incompleto' }
            $path = Join-Path $Stage $name
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $path)
        }
    } finally { $archive.Dispose() }
}

function Install-Application($Root, $Stage, $Backup, $Launch) {
    $changed = @()
    try {
        foreach ($name in $appFiles) {
            $path = Join-Path $Root $name
            $old = Join-Path $Backup $name
            $new = Join-Path $Stage $name
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($old))
            if ([IO.File]::Exists($path)) { [IO.File]::Replace($new, $path, $old) }
            else { [IO.File]::Move($new, $path) }
            $changed = @($name) + $changed
        }
        & $Launch
    } catch {
        $failure = $_
        foreach ($name in $changed) {
            $path = Join-Path $Root $name
            $old = Join-Path $Backup $name
            if ([IO.File]::Exists($old)) { [IO.File]::Replace($old, $path, (Join-Path $Stage $name)) }
            else { [IO.File]::Delete($path) }
        }
        throw $failure
    }
}

function Start-PortableUpdate {
    $parent = Get-Process -Id ([int]$env:ASTRO_PARENT)
    $exe = $env:ASTRO_EXE
    $root = [IO.Path]::GetDirectoryName($exe)
    $version = $env:ASTRO_TARGET
    if ($parent.Path -ne $exe -or $version -notmatch '^\d+\.\d+\.\d+(-beta\.\d+)?$') { throw 'Origen incorrecto' }
    $name = 'Astro-beat-' + $version + '-windows-x64.zip'
    $url = 'https://github.com/AlbertoBasalo/astro-beat/releases/download/v' + $version + '/' + $name
    $work = Join-Path $root ('.astro-update-' + [guid]::NewGuid())
    $stage = Join-Path $work 'stage'
    $backup = Join-Path $work 'backup'
    $file = Join-Path $work $name
    [void][IO.Directory]::CreateDirectory($work)
    $keep = $false
    try {
        if (([IO.Directory]::Exists((Join-Path $root 'licenses'))) -and
            ([IO.File]::GetAttributes((Join-Path $root 'licenses')) -band [IO.FileAttributes]::ReparsePoint)) {
            throw 'Carpeta de licencias no compatible'
        }
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $personal = $env:ASTRO_PUBLIC -ceq '<!-- SHA256 -->'
        $proofUrl = if ($personal) { $url.Substring(0, $url.LastIndexOf('/') + 1) + 'SHA256SUMS.txt' } else { $url + '.sig' }
        Invoke-WebRequest -UseBasicParsing -Uri $proofUrl -OutFile ($file + '.proof') -TimeoutSec 30
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $file -TimeoutSec 120
        $proof = [IO.File]::ReadAllText($file + '.proof')
        if ($personal) {
            if (!(Test-ReleaseChecksum $file $name $proof)) { throw 'SHA-256 incorrecto' }
        } elseif (!(Test-ReleaseSignature $file $version $proof $env:ASTRO_PUBLIC)) { throw 'Firma incorrecta' }
        Expand-Application $file $stage
        if ($parent.HasExited) { return }
        [Console]::WriteLine('READY')
        if (!$parent.WaitForExit(30000)) { return }
        $launch = { Start-Process -FilePath $exe -WorkingDirectory $root }
        try {
            Install-Application $root $stage $backup $launch
        } catch {
            $keep = $true
            Add-Type -AssemblyName System.Windows.Forms
            [void][Windows.Forms.MessageBox]::Show(('Error al actualizar. Revisa la copia en ' + $work), 'Astro-beat')
            & $launch
        }
    } finally {
        if (!$keep) { [IO.Directory]::Delete($work, $true) }
    }
}

if ($MyInvocation.InvocationName -ne '.') { Start-PortableUpdate }
