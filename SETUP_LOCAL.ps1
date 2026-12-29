$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
node -e "require('node:sqlite')"
if ($LASTEXITCODE -ne 0) { throw 'Node.js with node:sqlite required.' }
$env:ERP_BUSINESS=Read-Host 'Nama bisnis'
$env:ERP_USERNAME=Read-Host 'Username owner (lowercase)'
$secret=Read-Host 'Password (min 12 characters)' -AsSecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $env:ERP_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  node server/bootstrap.cjs
  if ($LASTEXITCODE -ne 0) { throw 'Bootstrap gagal.' }
} finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); Remove-Item Env:ERP_PASSWORD -ErrorAction SilentlyContinue }
