param([switch]$SkipBuild)
$ErrorActionPreference = 'Stop'
# Solo crea el conjunto DEMO-ARUPOS y seis cuentas DEMO. Nunca modifica viviendas reales.
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    if (-not $SkipBuild) {
        docker compose up -d --build --wait
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo levantar Docker Compose.' }
    }
    Write-Host 'Creando roles, menús y usuarios de demostración...'
    docker compose run --rm --no-deps -e DEMO_PASSWORD users-seed node dist/database/seed.js --residentes-demo
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo cargar el catálogo de identidades DEMO. No se cargaron viviendas.' }
    Write-Host 'Creando conjunto, residentes, anexos, presupuesto, expensas y cartera ficticios...'
    docker compose run --rm --no-deps ms-config-conjunto --spring.main.web-application-type=none --app.seed.demo.enabled=true --app.seed.demo.exit=true
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo completar la siembra del conjunto DEMO.' }
    Write-Host 'Demostración disponible en http://localhost:3000. Usuarios: demo.propietario, demo.copropietario, demo.arrendatario, demo.residente, demo.gestor, demo.admin.'
} finally { Pop-Location }
