$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8000
$address = [System.Net.IPAddress]::Parse("127.0.0.1")
$server = [System.Net.Sockets.TcpListener]::new($address, $port)

$contentTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css" = "text/css; charset=utf-8"
  ".js" = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png" = "image/png"
  ".jpg" = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".svg" = "image/svg+xml"
  ".ico" = "image/x-icon"
}

function Send-Response {
  param (
    [System.Net.Sockets.NetworkStream] $Stream,
    [int] $StatusCode,
    [string] $StatusText,
    [string] $ContentType,
    [byte[]] $Body
  )

  $headers = "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
  $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headers)
  $Stream.Write($headerBytes, 0, $headerBytes.Length)
  $Stream.Write($Body, 0, $Body.Length)
}

try {
  $server.Start()
  Write-Host "ESG Finance Ghana is running at http://127.0.0.1:$port/"
  Write-Host "Keep this terminal open. Press Ctrl+C to stop the server."

  while ($true) {
    $client = $server.AcceptTcpClient()
    $stream = $client.GetStream()

    try {
      $buffer = New-Object byte[] 4096
      $read = $stream.Read($buffer, 0, $buffer.Length)
      $request = [System.Text.Encoding]::ASCII.GetString($buffer, 0, $read)
      $firstLine = ($request -split "`r`n")[0]
      $parts = $firstLine -split " "
      $requestPath = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
      $requestPath = [Uri]::UnescapeDataString($requestPath.Split("?")[0].TrimStart("/"))

      if ([string]::IsNullOrWhiteSpace($requestPath)) {
        $requestPath = "index.html"
      }

      $filePath = Join-Path $root $requestPath
      $resolvedRoot = [System.IO.Path]::GetFullPath($root)
      $resolvedFile = [System.IO.Path]::GetFullPath($filePath)

      if (!$resolvedFile.StartsWith($resolvedRoot) -or !(Test-Path -LiteralPath $resolvedFile -PathType Leaf)) {
        $body = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        Send-Response $stream 404 "Not Found" "text/plain; charset=utf-8" $body
      } else {
        $extension = [System.IO.Path]::GetExtension($resolvedFile).ToLowerInvariant()
        $contentType = if ($contentTypes.ContainsKey($extension)) { $contentTypes[$extension] } else { "application/octet-stream" }
        $body = [System.IO.File]::ReadAllBytes($resolvedFile)
        Send-Response $stream 200 "OK" $contentType $body
      }
    } catch {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Server error")
      Send-Response $stream 500 "Internal Server Error" "text/plain; charset=utf-8" $body
    } finally {
      $stream.Close()
      $client.Close()
    }
  }
} finally {
  $server.Stop()
}
