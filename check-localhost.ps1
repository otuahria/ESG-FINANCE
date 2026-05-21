$port = 8000
$hostName = "127.0.0.1"
$url = "http://$hostName`:$port/"

Write-Host "Checking ESG Finance Ghana local server..."
Write-Host "URL: $url"
Write-Host ""

$client = [System.Net.Sockets.TcpClient]::new()
$connect = $client.BeginConnect($hostName, $port, $null, $null)
$connected = $connect.AsyncWaitHandle.WaitOne(1000, $false)

if (!$connected) {
  $client.Close()
  Write-Host "Result: NOT RUNNING"
  Write-Host ""
  Write-Host "The app files are fine, but no server is listening on port $port."
  Write-Host ""
  Write-Host "Start it in another PowerShell terminal and keep that terminal open:"
  Write-Host 'cd "C:\Users\USER\OneDrive\Documents\GitHub\ESG-FINANCE"'
  Write-Host "powershell -NoProfile -ExecutionPolicy Bypass -File .\start-localhost.ps1"
  exit 1
}

$client.EndConnect($connect)
$client.Close()

try {
  $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
  Write-Host "Result: RUNNING"
  Write-Host "HTTP Status: $($response.StatusCode)"
  Write-Host ""
  Write-Host "Open this in your browser:"
  Write-Host $url
} catch {
  Write-Host "Result: PORT OPEN, BUT PAGE REQUEST FAILED"
  Write-Host $_.Exception.Message
  exit 1
}
