#!/bin/bash

# 🚀 Script de setup automatizado para Finanzas PWA
# Ejecuta este script para configurar todo automáticamente

echo "🚀 Iniciando configuración de Finanzas PWA..."
echo "======================================================"

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir con colores
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️ $1${NC}"
}

# Verificar si Node.js está instalado
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js no está instalado. Por favor instálalo primero."
        echo "👉 Visita: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Se requiere Node.js 18 o superior. Versión actual: $(node -v)"
        exit 1
    fi
    
    print_status "Node.js $(node -v) detectado"
}

# Verificar PostgreSQL
check_postgresql() {
    if ! command -v psql &> /dev/null; then
        print_warning "PostgreSQL no detectado. Asegúrate de tenerlo instalado y corriendo."
        echo "👉 Ubuntu/Debian: sudo apt install postgresql postgresql-contrib"
        echo "👉 macOS: brew install postgresql"
        echo "👉 Windows: https://www.postgresql.org/download/windows/"
        echo ""
        read -p "¿Continuar sin PostgreSQL local? (y/N): " continue_without_pg
        if [[ ! $continue_without_pg =~ ^[Yy]$ ]]; then
            exit 1
        fi
    else
        print_status "PostgreSQL detectado"
    fi
}

# Instalar dependencias
install_dependencies() {
    print_info "📦 Instalando dependencias del proyecto..."
    if npm install; then
        print_status "Dependencias instaladas correctamente"
    else
        print_error "Error al instalar dependencias"
        exit 1
    fi
}

# Configurar variables de entorno
setup_environment() {
    print_info "📝 Configurando variables de entorno..."
    
    if [ ! -f .env ]; then
        cp .env.example .env
        print_status "Archivo .env creado desde .env.example"
    else
        print_info "Archivo .env ya existe, no se sobrescribirá"
    fi
    
    # Generar NEXTAUTH_SECRET si no existe
    if ! grep -q "NEXTAUTH_SECRET=" .env || grep -q "your-secret-key-here" .env; then
        if command -v openssl &> /dev/null; then
            SECRET=$(openssl rand -base64 32)
            sed -i.bak "s/your-secret-key-here/$SECRET/" .env && rm .env.bak 2>/dev/null || sed -i "s/your-secret-key-here/$SECRET/" .env
            print_status "NEXTAUTH_SECRET generado automáticamente"
        else
            print_warning "OpenSSL no disponible. Genera manualmente NEXTAUTH_SECRET"
        fi
    fi
    
    print_warning "IMPORTANTE: Revisa y actualiza el archivo .env con tus datos de base de datos"
    echo "DATABASE_URL=\"postgresql://usuario:contraseña@localhost:5432/finanzas_db?schema=public\""
}

# Configurar base de datos
setup_database() {
    print_info "🗄️ Configurando base de datos..."
    
    echo "¿Quieres crear la base de datos automáticamente? (y/N)"
    read -r create_db
    
    if [[ $create_db =~ ^[Yy]$ ]]; then
        echo "📝 Ingresa el usuario de PostgreSQL (por defecto 'postgres'):"
        read -r pg_user
        pg_user=${pg_user:-postgres}
        
        echo "🗄️ Creando base de datos 'finanzas_db'..."
        if createdb -U "$pg_user" finanzas_db 2>/dev/null; then
            print_status "Base de datos 'finanzas_db' creada"
        else
            print_warning "La base de datos ya existe o hubo un problema"
        fi
    fi
    
    # Generar cliente Prisma
    print_info "🔧 Generando cliente Prisma..."
    if npm run db:generate; then
        print_status "Cliente Prisma generado"
    else
        print_error "Error al generar cliente Prisma"
        exit 1
    fi
    
    # Aplicar esquema
    print_info "🔧 Aplicando esquema a la base de datos..."
    if npm run db:push; then
        print_status "Esquema aplicado a la base de datos"
    else
        print_error "Error al aplicar esquema. Verifica tu conexión de base de datos en .env"
        echo "Ejemplo: DATABASE_URL=\"postgresql://usuario:contraseña@localhost:5432/finanzas_db?schema=public\""
        exit 1
    fi
    
    # Poblar con datos de ejemplo
    echo "¿Quieres poblar la base de datos con datos de ejemplo? (Y/n)"
    read -r seed_db
    
    if [[ ! $seed_db =~ ^[Nn]$ ]]; then
        print_info "🌱 Poblando base de datos con datos iniciales..."
        if npm run db:seed; then
            print_status "Datos iniciales agregados exitosamente"
            echo ""
            echo "📊 Datos creados:"
            echo "   • 2 Personas (Usuario principal + Hermana)"
            echo "   • 3 Cuentas bancarias (S/ 11,000 total)"
            echo "   • 4 Tarjetas de crédito (S/ 3,050 deuda)"
            echo "   • 9 Categorías organizadas"
            echo "   • 4 Transacciones de ejemplo"
            echo "   • 3 Suscripciones (Netflix, Spotify, Gimnasio)"
            echo "   • 3 Metas de ahorro (S/ 42,700 objetivo)"
            echo "   • 4 Presupuestos mensuales"
            echo "   • 1 Deuda de ejemplo"
        else
            print_warning "Error al agregar datos iniciales (opcional)"
        fi
    fi
}

# Crear iconos PWA básicos
setup_pwa_icons() {
    print_info "🎨 Configurando PWA..."
    
    mkdir -p public
    
    # Crear un SVG básico para los iconos si no existen
    if [ ! -f public/icon-192x192.png ]; then
        cat > public/icon-base.svg << 'EOF'
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="50" fill="#000000"/>
  <text x="256" y="320" font-family="Arial, sans-serif" font-size="200" font-weight="bold" text-anchor="middle" fill="white">₡</text>
  <text x="256" y="400" font-family="Arial, sans-serif" font-size="40" text-anchor="middle" fill="#10b981">FINANZAS</text>
</svg>
EOF
        print_status "Icono base creado (reemplaza con tu diseño personalizado)"
    fi
}

# Verificar instalación
verify_installation() {
    print_info "🔍 Verificando instalación..."
    
    # Verificar que se puede importar Prisma
    if node -e "require('@prisma/client')" 2>/dev/null; then
        print_status "Cliente Prisma funcional"
    else
        print_error "Problema con cliente Prisma"
    fi
    
    # Verificar archivos críticos
    critical_files=("app/page.tsx" "lib/prisma.ts" "prisma/schema.prisma" ".env")
    for file in "${critical_files[@]}"; do
        if [ -f "$file" ]; then
            print_status "Archivo crítico presente: $file"
        else
            print_error "Archivo crítico faltante: $file"
        fi
    done
}

# Mostrar información final
show_final_info() {
    echo ""
    echo "======================================================"
    echo -e "${GREEN}🎉 ¡Configuración completada exitosamente!${NC}"
    echo "======================================================"
    echo ""
    echo -e "${BLUE}🚀 Para iniciar la aplicación:${NC}"
    echo "   npm run dev"
    echo ""
    echo -e "${BLUE}📱 La aplicación estará disponible en:${NC}"
    echo "   http://localhost:3000"
    echo ""
    echo -e "${BLUE}🔧 Comandos útiles:${NC}"
    echo "   npm run db:studio      # Abrir editor visual de BD"
    echo "   npm run build          # Construir para producción"
    echo "   npm run lint           # Verificar código"
    echo "   npm run type-check     # Verificar tipos TypeScript"
    echo ""
    echo -e "${BLUE}📊 Para conectar Power BI:${NC}"
    echo "   1. Edita components/layout/header.tsx"
    echo "   2. Reemplaza 'YOUR_POWERBI_LINK' con tu URL real"
    echo ""
    echo -e "${BLUE}📱 Para instalar como PWA:${NC}"
    echo "   1. Abre la app en tu móvil"
    echo "   2. Menú → 'Instalar' o 'Agregar a inicio'"
    echo ""
    echo -e "${BLUE}🚀 Para deploy a producción:${NC}"
    echo "   • Vercel: npm i -g vercel && vercel"
    echo "   • Railway: Conecta tu repo en railway.app"
    echo "   • Docker: docker-compose up -d"
    echo ""
    echo -e "${YELLOW}⚠️ No olvides:${NC}"
    echo "   • Configurar tu DATABASE_URL en .env"
    echo "   • Crear iconos personalizados para PWA"
    echo "   • Configurar tu enlace de Power BI"
    echo ""
    echo -e "${GREEN}✨ ¡Disfruta gestionando tus finanzas como un profesional!${NC}"
    echo ""
}

# Función principal
main() {
    echo "Finanzas PWA - Setup Automatizado"
    echo "=================================="
    echo "Esta aplicación incluye:"
    echo "✓ Dashboard financiero completo"
    echo "✓ Gestión de cuentas y tarjetas"
    echo "✓ Transacciones con gastos compartidos"
    echo "✓ Presupuestos y metas de ahorro"
    echo "✓ PWA instalable en móvil"
    echo "✓ Integración con Power BI"
    echo ""
    
    # Ejecutar pasos de configuración
    check_node
    check_postgresql
    install_dependencies
    setup_environment
    setup_database
    setup_pwa_icons
    verify_installation
    show_final_info
}

# Manejo de errores
trap 'print_error "Setup interrumpido. Puedes ejecutar el script de nuevo."; exit 1' INT

# Ejecutar setup
main

exit 0