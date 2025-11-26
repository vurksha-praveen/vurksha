# Create deployment directory
$deployDir = "vurksha-deployment-$(Get-Date -Format 'yyyyMMdd-HHmm')"
$deployPath = ".\$deployDir"

# Create directories
New-Item -ItemType Directory -Path $deployPath -Force | Out-Null
New-Item -ItemType Directory -Path "$deployPath\client" -Force | Out-Null
New-Item -ItemType Directory -Path "$deployPath\server" -Force | Out-Null

# Install dependencies and build client
Write-Host "Installing dependencies and building client..."
Set-Location -Path ".\client" -ErrorAction Stop
npm ci --only=production
npm run build
Set-Location -Path ".."

# Copy necessary files
Write-Host "Copying files..."

# Copy server files
if (Test-Path ".\server") {
    Copy-Item -Path ".\server\*" -Destination "$deployPath\server" -Recurse -Exclude @("node_modules", ".env*", "*.log", "*.tmp")
}

# Copy built client files
if (Test-Path ".\client\build") {
    New-Item -ItemType Directory -Path "$deployPath\client\build" -Force | Out-Null
    Copy-Item -Path ".\client\build\*" -Destination "$deployPath\client\build" -Recurse
}

# Copy root files
$rootFiles = @("package.json", "package-lock.json", "ecosystem.config.js", "docker-compose.yml")
foreach ($file in $rootFiles) {
    if (Test-Path $file) {
        Copy-Item -Path $file -Destination $deployPath -Force
    }
}

# Create a zip file
$zipPath = "$deployPath.zip"
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

Write-Host "Creating zip file..."
Add-Type -Assembly "System.IO.Compression.FileSystem"
[System.IO.Compression.ZipFile]::CreateFromDirectory($deployPath, $zipPath)

# Cleanup
if (Test-Path $deployPath) {
    Remove-Item -Path $deployPath -Recurse -Force
}

Write-Host "Deployment package created: $zipPath"
