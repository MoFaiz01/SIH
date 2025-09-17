# WSL Update Script for Samadhan Project
# This script must be run as Administrator

param(
    [switch]$Help
)

function Test-Administrator {
    $currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Write-Status($Message) {
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success($Message) {
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning($Message) {
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error($Message) {
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

if ($Help) {
    Write-Host @"
WSL Update Script for Samadhan Project

This script updates WSL to the latest version and installs Ubuntu.
It must be run as Administrator.

Usage:
    Right-click PowerShell → "Run as Administrator"
    .\scripts\update-wsl.ps1

What this script does:
    1. Updates WSL to the latest version
    2. Sets WSL2 as the default version
    3. Installs Ubuntu distribution
    4. Enables required Windows features
    5. Prepares system for Docker Desktop

After running this script:
    - Restart your computer
    - Start Docker Desktop
    - Run Samadhan project
"@
    exit 0
}

Write-Host "🔧 WSL Update Script for Samadhan Project" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Check if running as administrator
if (-not (Test-Administrator)) {
    Write-Error "This script must be run as Administrator!"
    Write-Warning "Please:"
    Write-Warning "1. Right-click on PowerShell"
    Write-Warning "2. Select 'Run as Administrator'"
    Write-Warning "3. Navigate to: $PWD"
    Write-Warning "4. Run: .\scripts\update-wsl.ps1"
    exit 1
}

Write-Success "Running as Administrator ✓"

try {
    # Step 1: Update WSL
    Write-Status "Updating WSL to the latest version..."
    wsl --update
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "WSL updated successfully"
    } else {
        Write-Warning "WSL update may have encountered issues, continuing..."
    }

    # Step 2: Set WSL2 as default
    Write-Status "Setting WSL2 as default version..."
    wsl --set-default-version 2
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "WSL2 set as default version"
    } else {
        Write-Warning "Could not set WSL2 as default, continuing..."
    }

    # Step 3: Install Ubuntu (if not already installed)
    Write-Status "Installing Ubuntu distribution..."
    $distributions = wsl --list --quiet 2>$null
    if ($distributions -notcontains "Ubuntu") {
        wsl --install -d Ubuntu --no-launch
        Write-Success "Ubuntu installation initiated"
    } else {
        Write-Success "Ubuntu is already installed"
    }

    # Step 4: Enable Windows features
    Write-Status "Enabling required Windows features..."
    
    # Enable WSL feature
    Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -NoRestart -WarningAction SilentlyContinue
    
    # Enable Virtual Machine Platform
    Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -NoRestart -WarningAction SilentlyContinue
    
    # Enable Hyper-V (if available)
    try {
        Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All -NoRestart -WarningAction SilentlyContinue
        Write-Success "Hyper-V enabled"
    } catch {
        Write-Warning "Hyper-V not available (may be Windows Home edition)"
    }

    Write-Success "Windows features configured"

    # Step 5: Check WSL status
    Write-Status "Checking WSL installation..."
    $wslVersion = wsl --version 2>$null
    if ($wslVersion) {
        Write-Success "WSL is properly installed"
        Write-Host $wslVersion -ForegroundColor Green
    }

    # Final instructions
    Write-Host ""
    Write-Host "🎉 WSL Update Complete!" -ForegroundColor Green
    Write-Host "======================" -ForegroundColor Green
    Write-Host ""
    Write-Warning "IMPORTANT NEXT STEPS:"
    Write-Warning "1. RESTART your computer now"
    Write-Warning "2. After restart, start Docker Desktop"
    Write-Warning "3. Wait for Docker to show 'running' status"
    Write-Warning "4. Run the Samadhan project:"
    Write-Host "   .\scripts\deploy.ps1 -Environment development" -ForegroundColor Cyan
    Write-Host ""
    Write-Status "Press any key to continue..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

} catch {
    Write-Error "An error occurred during WSL update: $($_.Exception.Message)"
    Write-Warning "Please try running the commands manually:"
    Write-Host "wsl --update" -ForegroundColor Yellow
    Write-Host "wsl --set-default-version 2" -ForegroundColor Yellow
    Write-Host "wsl --install -d Ubuntu" -ForegroundColor Yellow
    exit 1
}