$ports = @(5173, 8080, 8000)

foreach ($port in $ports) {
    $lines = netstat -ano | Select-String ":$port\s"
    foreach ($line in $lines) {
        $parts = ($line.ToString() -replace "\s+", " ").Trim().Split(" ")
        $pid = $parts[-1]
        if ($pid -match "^\d+$" -and $pid -ne "0") {
            try {
                Stop-Process -Id [int]$pid -Force -ErrorAction Stop
                Write-Host "Stopped PID $pid on port $port"
            } catch {
                Write-Host "Could not stop PID $pid on port $port"
            }
        }
    }
}
