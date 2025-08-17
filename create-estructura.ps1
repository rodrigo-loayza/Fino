<#
  create-estructura.ps1
  Crea la estructura completa del proyecto dentro de la carpeta Fino.
  Ejecutar estando posicionado en Fino.
#>

# --- LISTA DE ARCHIVOS Y CARPETAS (relativa a la carpeta Fino) ----------
$files = @"
app\api\accounts\route.ts
app\api\budgets\route.ts
app\api\categories\route.ts
app\api\debts\route.ts
app\api\debts\pay\route.ts
app\api\goals\route.ts
app\api\goals\contribute\route.ts
app\api\subscriptions\route.ts
app\api\transactions\route.ts
app\api\dashboard\route.ts
app\api\health\route.ts
app\accounts\page.tsx
app\budget\page.tsx
app\goals\page.tsx
app\settings\page.tsx
app\transactions\page.tsx
app\globals.css
app\layout.tsx
app\page.tsx
components\accounts\accounts-manager.tsx
components\budget\budget-manager.tsx
components\dashboard\dashboard.tsx
components\dashboard\quick-actions.tsx
components\dashboard\recent-transactions.tsx
components\goals\goals-manager.tsx
components\layout\header.tsx
components\modals\account-modal.tsx
components\modals\contribute-modal.tsx
components\modals\goal-modal.tsx
components\modals\transaction-modal.tsx
components\navigation\bottom-nav.tsx
components\providers\query-provider.tsx
components\settings\settings-manager.tsx
components\transactions\transactions-manager.tsx
components\ui\button.tsx
components\ui\card.tsx
components\ui\dialog.tsx
components\ui\input.tsx
components\ui\label.tsx
components\ui\progress.tsx
components\ui\select.tsx
components\ui\switch.tsx
components\ui\textarea.tsx
components\ui\toast.tsx
components\ui\toaster.tsx
components\ui\use-toast.ts
lib\prisma.ts
lib\utils.ts
prisma\schema.prisma
prisma\seed.ts
public\manifest.json
.env.example
.eslintrc.json
.gitignore
components.json
docker-compose.yml
Dockerfile
next.config.js
package.json
postcss.config.js
setup.sh
tailwind.config.ts
tsconfig.json
vercel.json
API_DOCUMENTATION.md
DEPLOYMENT.md
INSTALLATION.md
PROJECT_STRUCTURE.md
QUICK_START.md
README.md
"@ -split "`r?`n" | Where-Object { $_.Trim() -ne "" }

# --- CREAR DIRECTORIOS Y ARCHIVOS --------------------------------------
foreach ($file in $files) {
    $relativePath = $file.Trim()
    $dir = Split-Path $relativePath

    if ($dir -and -not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    if (-not (Test-Path -LiteralPath $relativePath)) {
        New-Item -ItemType File -Path $relativePath -Force | Out-Null
    }
}

Write-Host "`n✅  Estructura del proyecto creada correctamente en la carpeta Fino." -ForegroundColor Green
