#requires -Version 7.4
param([Parameter(Mandatory)][ipaddress]$Address, [switch]$Verify)
$ErrorActionPreference = 'Stop'
$ip = $Address.IPAddressToString
$adapter = Get-NetIPAddress -AddressFamily IPv4 -IPAddress $ip -AddressState Preferred
if ($adapter.PrefixLength -ne 24 -or $ip -notmatch '^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)' -or
    (Get-NetConnectionProfile -InterfaceIndex $adapter.InterfaceIndex).NetworkCategory -ne 'Private') {
  throw 'Use a private LAN address on a Private /24 interface.'
}
$script = Join-Path $PSScriptRoot 'lan-preview.mjs'
if ($Verify) {
  & node $script $ip verify
  if ($LASTEXITCODE) { throw 'LAN verification failed.' }
  return
}

# Limit the certificate handoff to the Windows account starting the preview.
$private = [IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot '../.private'))
if ($private.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Refusing redirected private folder.' }
$acl = [Security.AccessControl.FileSecurity]::new()
$acl.SetAccessRuleProtection($true,$false)
$identity = [Security.Principal.WindowsIdentity]::GetCurrent().User
$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($identity,'FullControl','Allow'))
$temp = [IO.FileInfo]::new((Join-Path $private.FullName ([IO.Path]::GetRandomFileName())))
[IO.FileSystemAclExtensions]::Create($temp,'CreateNew','Write','None',4096,'None',$acl).Dispose()

# Pass the temporary certificate and key over stdin, without a trust-store change.
$key = [Security.Cryptography.RSA]::Create(2048)
try {
  $certRequest = [Security.Cryptography.X509Certificates.CertificateRequest]::new(
    "CN=$ip", $key, [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)
  $san = [Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
  $san.AddIpAddress($Address)
  $certRequest.CertificateExtensions.Add($san.Build())
  $now = [DateTimeOffset]::UtcNow
  $cert = $certRequest.CreateSelfSigned($now.AddMinutes(-5),$now.AddDays(30))
  @{cert=$cert.ExportCertificatePem(); key=$key.ExportPkcs8PrivateKeyPem()} |
    ConvertTo-Json -Compress | & node $script $ip $temp.Name
  if ($LASTEXITCODE) { throw 'LAN preview stopped with an error.' }
} finally {
  if ($cert) { $cert.Dispose() }
  $key.Dispose()
  if ([IO.File]::Exists($temp.FullName)) { [IO.File]::Delete($temp.FullName) }
}
