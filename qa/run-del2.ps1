<#
Kör Del 2-jämförelsen: samma testfall i Playwright, Cypress, Selenium och WebdriverIO.

Exempel:
  .\qa\run-del2.ps1                     # alla fyra verktyg
  .\qa\run-del2.ps1 -Tool cypress       # bara Cypress
  .\qa\run-del2.ps1 -Headed             # synligt webbläsarfönster

Sessionsfilen skapas först med:
  $cred = Get-Credential -UserName 'din.adress@example.com' -Message 'Qlerify-inloggning'
  $env:QA_EMAIL = $cred.UserName
  $env:QA_PASSWORD = $cred.GetNetworkCredential().Password
  node .\qa\tools\create-session.mjs
  Remove-Item Env:\QA_PASSWORD
#>
[CmdletBinding()]
param(
    [ValidateSet('all', 'playwright', 'cypress', 'selenium', 'wdio')]
    [string]$Tool = 'all',

    [switch]$Headed,

    [string]$StorageState
)

$ErrorActionPreference = 'Continue'
Set-Location -LiteralPath $PSScriptRoot

# Sessionsfilen pekas ut av parametern, miljövariabeln eller standardplatsen.
if (-not $StorageState) {
    $StorageState = $env:QA_STORAGE_STATE
}
if (-not $StorageState) {
    $StorageState = Join-Path $PSScriptRoot '.auth\user.json'
}
if (-not (Test-Path -LiteralPath $StorageState)) {
    Write-Error "Sessionsfilen hittades inte: $StorageState. Skapa den med tools\create-session.mjs."
    exit 2
}
$env:QA_STORAGE_STATE = (Resolve-Path -LiteralPath $StorageState).Path
$env:QA_HEADED = if ($Headed) { '1' } else { '0' }

Write-Host "Sessionsfil: $env:QA_STORAGE_STATE" -ForegroundColor Cyan
Write-Host 'Kontrollerar sessionsfilens innehåll.' -ForegroundColor Cyan
node .\tools\inspect-storage-state.mjs
if ($LASTEXITCODE -ne 0) {
    Write-Error 'Sessionsfilen kan inte användas. Skapa en ny session och försök igen.'
    exit 2
}

# Varje verktyg körs med sitt eget kommando och sin egen rapport.
$allTools = [ordered]@{
    playwright = @{ Command = 'npx'; Arguments = @('playwright', 'test', '--project=playwright-del2'); Version = @('npx', 'playwright', '--version') }
    cypress    = @{ Command = 'npx'; Arguments = @('cypress', 'run', '--browser', 'chrome'); Version = @('npx', 'cypress', '--version') }
    selenium   = @{ Command = 'node'; Arguments = @('--test', 'selenium/'); Version = @('node', '-e', "console.log('selenium-webdriver ' + require('selenium-webdriver/package.json').version)") }
    wdio       = @{ Command = 'npx'; Arguments = @('wdio', 'run', 'wdio.conf.mjs'); Version = @('npx', 'wdio', '--version') }
}

$selected = if ($Tool -eq 'all') { $allTools.Keys } else { @($Tool) }
$runStarted = Get-Date
$results = [System.Collections.Generic.List[object]]::new()

foreach ($name in $selected) {
    $spec = $allTools[$name]

    Write-Host ''
    Write-Host "=== $name ===" -ForegroundColor Yellow

    $versionText = (& $spec.Version[0] $spec.Version[1..($spec.Version.Count - 1)] 2>&1 | Out-String).Trim()

    $watch = [System.Diagnostics.Stopwatch]::StartNew()
    & $spec.Command $spec.Arguments
    $exitCode = $LASTEXITCODE
    $watch.Stop()

    $results.Add([pscustomobject]@{
        Verktyg  = $name
        Version  = $versionText
        Exitkod  = $exitCode
        Resultat = if ($exitCode -eq 0) { 'Pass' } else { 'Fail' }
        Sekunder = [math]::Round($watch.Elapsed.TotalSeconds, 1)
    })
}

Write-Host ''
Write-Host 'Sammanfattning' -ForegroundColor Cyan
$results | Format-Table -AutoSize

# Körningen sparas som underlag för rapporten. Inga resultat skrivs för hand.
$runDir = Join-Path $PSScriptRoot 'evidence\del2\runs'
New-Item -ItemType Directory -Force -Path $runDir | Out-Null
$runFile = Join-Path $runDir ("{0:yyyyMMdd-HHmmss}-korning.json" -f $runStarted)

[pscustomobject]@{
    startad     = $runStarted.ToString('o')
    avslutad    = (Get-Date).ToString('o')
    dator       = $env:COMPUTERNAME
    headed      = [bool]$Headed
    nodeVersion = (node -v)
    resultat    = $results
} | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $runFile -Encoding UTF8

Write-Host "Underlag sparat: $runFile" -ForegroundColor Cyan

if ($results | Where-Object { $_.Exitkod -ne 0 }) {
    exit 1
}
exit 0
