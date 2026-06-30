# Run Playwright E2E Tests Script
# This script ensures servers are running, then executes tests

param(
    [switch]$Headed,
    [string]$JiraTicket = ""
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  QuizHub - Running E2E Test Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check for Playwright browsers
$playwrightDir = "$env:USERPROFILE\AppData\Local\ms-playwright"
if (-not (Test-Path $playwrightDir)) {
    Write-Host "[...] Installing Playwright browsers..." -ForegroundColor Yellow
    npx playwright install chromium
}

# Run the tests
$testArgs = "npx playwright test --config=playwright/playwright.config.ts"
if ($Headed) {
    $testArgs += " --headed"
}

Write-Host "Running tests..." -ForegroundColor Green
Write-Host "Command: $testArgs" -ForegroundColor Gray
Write-Host ""

if ($JiraTicket -ne "") {
    Write-Host "Jira Integration Enabled - Ticket: $JiraTicket" -ForegroundColor Magenta
    npx ts-node jira/autonomous-workflow.ts $JiraTicket
} else {
    Invoke-Expression $testArgs
}

$exitCode = $LASTEXITCODE
if ($exitCode -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  ALL TESTS PASSED" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Report: reports/index.html" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Check the report for details: reports/index.html" -ForegroundColor Cyan
    Write-Host "Screenshots saved in: screenshots/" -ForegroundColor Cyan
    
    if ($JiraTicket -eq "") {
        Write-Host ""
        Write-Host "To auto-create Jira bug tickets, re-run with:" -ForegroundColor Yellow
        Write-Host "  .\scripts\run-tests.ps1 -JiraTicket PROJ-123" -ForegroundColor Yellow
    }
}

exit $exitCode
