# Installs Hubs Designs on this PC and adds the RUN HUBS DESIGNS command.
# No admin rights needed. Everything goes in %LOCALAPPDATA%\HubsDesigns.
#
#   -Ref     the GitHub branch to install from (remembered for updates)
#   -Source  a local copy of examples\hubs-designs to install instead
#
# Run it again (or type RUN HUBS DESIGNS UPDATE) to update.

param(
  [string]$Ref = "",
  [string]$Source = ""
)

$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repo = "HubsBeats/rea"
$folder = "examples/hubs-designs"
$home_ = Join-Path $env:LOCALAPPDATA "HubsDesigns"
$app = Join-Path $home_ "app"
$bin = Join-Path $home_ "bin"
$refFile = Join-Path $home_ "ref.txt"

New-Item -ItemType Directory -Force -Path $home_, $bin | Out-Null
$staging = Join-Path $home_ "app.new"
if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Force -Path $staging | Out-Null

if ($Source) {
  Write-Host "Copying Hubs Designs from $Source"
  Copy-Item -Recurse -Force (Join-Path $Source "*") $staging
  $Ref = "local"
} else {
  if (-not $Ref) {
    $Ref = if (Test-Path $refFile) { (Get-Content $refFile -Raw).Trim() } else { "main" }
  }
  $headers = @{ "User-Agent" = "hubs-designs-installer" }
  try {
    $tree = Invoke-RestMethod -Headers $headers `
      -Uri "https://api.github.com/repos/$repo/git/trees/${Ref}:${folder}?recursive=1"
  } catch {
    if ($Ref -eq "main") { throw }
    Write-Host "Branch $Ref is gone (probably merged). Using main."
    $Ref = "main"
    $tree = Invoke-RestMethod -Headers $headers `
      -Uri "https://api.github.com/repos/$repo/git/trees/main:${folder}?recursive=1"
  }
  $files = @($tree.tree | Where-Object { $_.type -eq "blob" })
  Write-Host "Downloading Hubs Designs ($($files.Count) files from $Ref)"
  foreach ($f in $files) {
    $target = Join-Path $staging ($f.path -replace "/", "\")
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    Invoke-WebRequest -UseBasicParsing -Headers $headers -OutFile $target `
      -Uri "https://raw.githubusercontent.com/$repo/$Ref/$folder/$($f.path)"
  }
}

if (-not (Test-Path (Join-Path $staging "index.html"))) {
  throw "The download has no index.html, so nothing was changed."
}
if (Test-Path $app) { Remove-Item -Recurse -Force $app }
Move-Item $staging $app
Set-Content -Path $refFile -Value $Ref

Copy-Item -Force (Join-Path $app "windows\serve.ps1") $home_
Copy-Item -Force (Join-Path $app "windows\install.ps1") $home_
Copy-Item -Force (Join-Path $app "windows\run.cmd") $bin

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$parts = @($userPath -split ";" | Where-Object { $_ })
if ($parts -notcontains $bin) {
  [Environment]::SetEnvironmentVariable("Path", (($parts + $bin) -join ";"), "User")
  Write-Host "Added $bin to your PATH."
}
if (($env:Path -split ";") -notcontains $bin) { $env:Path = "$env:Path;$bin" }

Write-Host ""
Write-Host "Hubs Designs is installed."
Write-Host "Type RUN HUBS DESIGNS in a new Command Prompt, PowerShell or Win+R box to start it."
