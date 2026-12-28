# Serves Hubs Designs on http://localhost:8080 and opens it in the browser.
# Started by the RUN HUBS DESIGNS command. Close this window to stop it.
# Port 8080 is kept on purpose: the browser stores designs per address, so
# the same address keeps the same saved designs every time.

param(
  [string]$AppDir = (Join-Path $PSScriptRoot "app"),
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$url = "http://localhost:$Port/"
$host.UI.RawUI.WindowTitle = "Hubs Designs ($url) - close this window to stop"

function Test-Running {
  try {
    $page = Invoke-WebRequest -Uri "${url}index.html" -UseBasicParsing -TimeoutSec 2
    return $page.Content -match "Hubs Designs"
  } catch { return $false }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try {
  $listener.Start()
} catch {
  if (Test-Running) {
    if (-not $NoBrowser) { Start-Process $url }
    Write-Host "Hubs Designs is already running at $url"
    exit 0
  }
  Write-Host "Port $Port is in use by another program. Close it and try again."
  Read-Host "Press Enter to close"
  exit 1
}

$types = @{
  ".html" = "text/html; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"
  ".mjs" = "text/javascript; charset=utf-8"; ".css" = "text/css; charset=utf-8"
  ".json" = "application/json"; ".svg" = "image/svg+xml"; ".png" = "image/png"
  ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg"; ".webp" = "image/webp"
  ".gif" = "image/gif"; ".ico" = "image/x-icon"; ".woff2" = "font/woff2"
  ".txt" = "text/plain; charset=utf-8"
}
$root = [System.IO.Path]::GetFullPath($AppDir)

Write-Host "Hubs Designs is running at $url"
Write-Host "Close this window to stop it."
if (-not $NoBrowser) { Start-Process $url }

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $response = $context.Response
    try {
      $path = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart("/")
      if ($path -eq "" -or $path.EndsWith("/")) { $path += "index.html" }
      $file = [System.IO.Path]::GetFullPath((Join-Path $root $path))
      if ($file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and
                (Test-Path -LiteralPath $file -PathType Leaf)) {
        $bytes = [System.IO.File]::ReadAllBytes($file)
        $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
        $response.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }
        $response.Headers["Cache-Control"] = "no-cache"
      } else {
        $response.StatusCode = 404
        $bytes = [Text.Encoding]::UTF8.GetBytes("Not found")
      }
      $response.ContentLength64 = $bytes.Length
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
      # A browser that drops a connection mid-download is not an error.
    } finally {
      $response.Close()
    }
  }
} finally {
  $listener.Stop()
}
