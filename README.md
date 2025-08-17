# 💰 Finanzas PWA

Progressive Web App moderna para gestión de finanzas personales, construida con Next.js 14, TypeScript, Prisma y PostgreSQL.

## ✨ Características

- 📱 **PWA Optimizada**: Funciona offline, instalable como app nativa
- 💳 **Gestión Completa**: Cuentas, tarjetas de crédito, efectivo
- 👥 **Gastos Compartidos**: Divide gastos con familiares/amigos
- 🎯 **Metas de Ahorro**: Planifica y sigue el progreso de tus objetivos
- 📊 **Presupuestos**: Control mensual por categorías
- 🔄 **Suscripciones**: Seguimiento automático de pagos recurrentes
- 💸 **Deudas**: Gestión de préstamos con intereses
- 📈 **Dashboard Intuitivo**: Visualización clara de tu situación financiera
- 🔗 **Integración Power BI**: Link directo a tus reportes personalizados

## 🛠️ Stack Tecnológico

- **Frontend & Backend**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Base de Datos**: PostgreSQL + Prisma ORM
- **Estilos**: Tailwind CSS + ShadCN/UI
- **Estado**: Zustand + TanStack Query
- **PWA**: next-pwa
- **Validación**: Zod + React Hook Form

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js 18+
- PostgreSQL 14+
- npm o yarn

### 1. Clonar e instalar dependencias

\`\`\`bash

# Clonar el repositorio

git clone [URL_DEL_REPO]
cd finanzas-pwa

# Instalar dependencias

npm install
\`\`\`

### 2. Configurar Base de Datos

\`\`\`bash

# Crear base de datos en PostgreSQL

createdb finanzas_db

# Copiar archivo de configuración

cp .env.example .env

# Editar .env con tus datos de BD

DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/finanzas_db?schema=public"
\`\`\`

### 3. Configurar Prisma y Datos Iniciales

\`\`\`bash

# Generar cliente Prisma

npm run db:generate

# Aplicar migraciones

npm run db:push

# Poblar BD con datos de ejemplo

npm run db:seed
\`\`\`

### 4. Ejecutar la aplicación

\`\`\`bash

# Modo desarrollo

npm run dev

# La app estará disponible en http://localhost:3000

\`\`\`

## 📱 Uso de la PWA

### Instalación como App

1. Abre la aplicación en tu navegador móvil
2. Tap en el menú del navegador
3. Selecciona "Agregar a pantalla de inicio" o "Instalar"
4. La app se instalará como una aplicación nativa

### Funcionalidades Principales

#### 🏠 Dashboard

- Resumen de patrimonio neto
- Balance mensual (ingresos vs gastos)
- Deuda total de tarjetas de crédito
- Progreso de metas de ahorro
- Pagos pendientes

#### ➕ Registro de Transacciones

- **Gastos**: Registra gastos individuales o compartidos
- **Ingresos**: Sueldos, freelance, inversiones
- **Transferencias**: Entre cuentas propias

#### 💳 Gestión de Cuentas

- Cuentas bancarias (corriente, ahorros)
- Tarjetas de crédito con límites
- Efectivo
- Actualización automática de saldos

#### 👥 Gastos Compartidos

- Divide gastos por porcentajes
- Asigna montos específicos a diferentes personas
- Visualiza tu parte vs el total

#### 🎯 Metas de Ahorro

- Define objetivos financieros
- Fecha límite y prioridades
- Seguimiento de progreso
- Aportes desde diferentes cuentas

#### 📊 Categorización

- Categorías jerárquicas personalizables
- Códigos de color para visualización
- Análisis de gastos por categoría

#### 🔄 Suscripciones

- Pagos recurrentes automáticos
- Diferentes frecuencias (mensual, anual, etc.)
- Recordatorios de vencimiento

## 🔧 Scripts Disponibles

\`\`\`bash

# Desarrollo

npm run dev # Servidor de desarrollo
npm run build # Build para producción
npm run start # Servidor de producción
npm run lint # Linting con ESLint

# Base de datos

npm run db:generate # Generar cliente Prisma
npm run db:push # Aplicar cambios al esquema
npm run db:migrate # Crear nueva migración
npm run db:studio # Abrir Prisma Studio
npm run db:seed # Poblar BD con datos iniciales
\`\`\`

## 📊 Integración con Power BI

La aplicación está diseñada para trabajar como sistema de entrada de datos, mientras que Power BI se encarga de la visualización avanzada y reportes.

### Configuración del Link

1. Edita el archivo \`components/layout/header.tsx\`
2. Reemplaza \`YOUR_POWERBI_LINK\` con tu URL de Power BI:

\`\`\`typescript
const handlePowerBIClick = () => {
window.open('https://app.powerbi.com/view?r=TU_LINK_REAL', '\_blank');
};
\`\`\`

## 🗄️ Estructura de la Base de Datos

La base de datos está optimizada para análisis financiero con las siguientes entidades principales:

- **Personas**: Usuario principal y contactos para gastos compartidos
- **Cuentas**: Diferentes tipos de cuentas (efectivo, débito, ahorros, plazo fijo)
- **Tarjetas de Crédito**: Con límites, fechas de facturación y pago
- **Categorías**: Sistema jerárquico de categorización
- **Transacciones**: Registro detallado de movimientos
- **Transacciones Compartidas**: División de gastos entre personas
- **Deudas**: Préstamos con cálculo de intereses
- **Suscripciones**: Pagos recurrentes automatizados
- **Presupuestos**: Control mensual por categoría
- **Metas de Ahorro**: Objetivos financieros con seguimiento

## 🚀 Deployment

### Vercel (Recomendado)

\`\`\`bash

# Instalar CLI de Vercel

npm i -g vercel

# Deploy

vercel

# Configurar variables de entorno en Vercel Dashboard:

# - DATABASE_URL

# - NEXTAUTH_SECRET

\`\`\`

### Base de Datos en Producción

Opciones recomendadas:

- **Railway**: PostgreSQL gratuito con fácil configuración
- **Supabase**: PostgreSQL con dashboard incluido
- **PlanetScale**: MySQL serverless (requiere ajustes en Prisma)
- **AWS RDS**: Para aplicaciones empresariales

## 📝 Datos de Ejemplo

El seed incluye datos de ejemplo para empezar inmediatamente:

- 👤 Usuario principal y hermana para gastos compartidos
- 💳 4 tarjetas de crédito con diferentes bancos
- 🏦 3 cuentas (efectivo, corriente, ahorros)
- 📂 9 categorías organizadas por tipo
- 💰 Transacciones de ejemplo del último mes
- 🎯 3 metas de ahorro con diferentes prioridades
- 📅 3 suscripciones activas
- 💸 1 deuda de ejemplo

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu rama feature (\`git checkout -b feature/AmazingFeature\`)
3. Commit tus cambios (\`git commit -m 'Add some AmazingFeature'\`)
4. Push a la rama (\`git push origin feature/AmazingFeature\`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo \`LICENSE\` para más detalles.

## 📞 Soporte

Si tienes preguntas o necesitas ayuda:

- 🐛 [Reportar bugs](../../issues)
- 💡 [Solicitar features](../../issues)
- 📧 Email: tu-email@ejemplo.com

---

**¡Construido con ❤️ para ayudarte a tener control total de tus finanzas!** 💰✨
