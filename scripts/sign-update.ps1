param([Parameter(Mandatory)][string]$File, [Parameter(Mandatory)][string]$Version)
$ErrorActionPreference = 'Stop'
$rsa = [Security.Cryptography.RSA]::Create()
$public = [Security.Cryptography.RSA]::Create()
try {
    $rsa.FromXmlString($env:ASTRO_SIGNING_KEY)
    $public.FromXmlString((Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot '../src-tauri/update-public.xml')))
    if ($rsa.KeySize -lt 3072 -or $rsa.ToXmlString($false) -cne $public.ToXmlString($false)) {
        throw 'La clave de firma no coincide con la clave integrada.'
    }
    $hash = (Get-FileHash -LiteralPath $File -Algorithm SHA256).Hash
    $data = [Text.Encoding]::UTF8.GetBytes($Version + ' ' + $hash)
    $signature = $rsa.SignData($data, [Security.Cryptography.HashAlgorithmName]::SHA256,
        [Security.Cryptography.RSASignaturePadding]::Pkcs1)
    [IO.File]::WriteAllText(($File + '.sig'), [Convert]::ToBase64String($signature))
} finally {
    $rsa.Dispose()
    $public.Dispose()
}
