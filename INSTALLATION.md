# 📱 Guía de Instalación - Finanzas PWA

Una aplicación Progressive Web App moderna para gestión de finanzas personales.

## 🚀 Instalación Completa

### Paso 1: Preparar el entorno

```bash
# Verificar versiones
node --version    # Requiere Node.js 18+
npm --version     # Requiere npm 8+
psql --version    # PostgreSQL 14+

# Clonar el proyecto
git clone <tu-repositorio>
cd finanzas-pwa
```

### Paso 2: Instalar dependencias

```bash
# Instalar todas las dependencias
npm install

# Verificar instalación
npm list --depth=0
```

### Paso 3: Configurar base de datos

```bash
# Crear base de datos PostgreSQL
createdb finanzas_db

# O usando psql
psql -U postgres
CREATE DATABASE finanzas_db;
\q
```

### Paso 4: Variables de entorno

```bash
# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus datos
nano .env
```

Configurar las variables:

```env
# Base de datos
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/finanzas_db?schema=public"

# Autenticación (generar con: openssl rand -base64 32)
NEXTAUTH_SECRET="tu-clave-secreta-aleatoria"

# URL de la aplicación
NEXTAUTH_URL="http://localhost:3000"

# Entorno
NODE_ENV="development"
```

### Paso 5: Configurar Prisma

```bash
# Generar cliente Prisma
npx prisma generate

# Aplicar esquema a la base de datos
npx prisma db push

# Poblar con datos de ejemplo
npx prisma db seed

# (Opcional) Abrir Prisma Studio para ver datos
npx prisma studio
```

### Paso 6: Ejecutar la aplicación

```bash
# Modo desarrollo
npm run dev

# La aplicación estará en http://localhost:3000
```

---

## 🛠️ Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Servidor de desarrollo con hot reload
npm run build           # Build optimizado para producción
npm run start           # Servidor de producción
npm run lint            # Verificar código con ESLint

# Base de datos
npm run db:generate     # Generar cliente Prisma
npm run db:push         # Aplicar cambios de esquema
npm run db:migrate      # Crear nueva migración
npm run db:studio       # Abrir editor visual de BD
npm run db:seed         # Poblar con datos iniciales

# Utilidades
npm run type-check      # Verificar tipos TypeScript
```

---

## 📱 Características de la PWA

### Funcionalidades principales

✅ **Dashboard financiero** - Resumen completo de tu situación  
✅ **Gestión de cuentas** - Cuentas bancarias y tarjetas de crédito  
✅ **Transacciones** - Registro de ingresos, gastos y transferencias  
✅ **Gastos compartidos** - Divide gastos con familia/amigos  
✅ **Presupuestos** - Control mensual por categorías  
✅ **Metas de ahorro** - Planifica y alcanza tus objetivos  
✅ **Suscripciones** - Seguimiento de pagos recurrentes  
✅ **Deudas** - Gestión de préstamos con intereses  
✅ **Reportes** - Integración con Power BI

### Tecnologías utilizadas

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes + Prisma ORM
- **Base de datos**: PostgreSQL
- **UI**: ShadCN/UI + Radix UI
- **Estado**: Zustand + TanStack Query
- **Validación**: Zod + React Hook Form
- **PWA**: next-pwa para funcionalidad offline

---

## 🗄️ Estructura de Datos

### Datos incluidos en el seed

El comando `npm run db:seed` crea:

**👥 Personas**

- Usuario principal
- Hermana (para gastos compartidos)

**🏦 Cuentas (3)**

- Efectivo: S/ 500
- Cuenta Corriente BCP: S/ 2,500
- Ahorros Scotiabank: S/ 8,000

**💳 Tarjetas de Crédito (4)**

- Visa BCP: S/ 800 / S/ 3,000
- Mastercard Scotiabank: S/ 450 / S/ 2,500
- Visa Platinum BBVA: S/ 1,200 / S/ 8,000
- American Express: S/ 600 / S/ 10,000

**📂 Categorías (9)**

- Alimentación, Transporte, Entretenimiento
- Servicios, Salud, Educación
- Sueldo, Freelance, Inversiones

**💰 Transacciones de ejemplo**

- Sueldo mensual, gastos en supermercado
- Gasolina, suscripciones (Netflix, Spotify)

**🎯 Metas de Ahorro (3)**

- iPhone 15 Pro: S/ 1,800 / S/ 4,500
- Viaje a Europa: S/ 3,500 / S/ 15,000
- Fondo de Emergencia: S/ 8,000 / S/ 20,000

**📅 Suscripciones (3)**

- Netflix: S/ 29.90/mes
- Spotify: S/ 19.90/mes
- Gimnasio: S/ 120.00/mes

**📊 Presupuestos mensuales**

- Alimentación, Transporte, Entretenimiento, Servicios

---

## 💡 Uso de la Aplicación

### Navegación principal

**🏠 Inicio**: Dashboard con resumen general  
**➕ Gastos**: Historial de transacciones  
**💳 Cuentas**: Gestión de cuentas y tarjetas  
**📊 Presupuesto**: Control mensual de gastos  
**🎯 Metas**: Objetivos de ahorro

### Flujo básico de uso

1. **Configurar cuentas**: Agregar tus cuentas bancarias y tarjetas
2. **Definir categorías**: Personalizar categorías de gastos
3. **Crear presupuestos**: Establecer límites mensuales
4. **Registrar transacciones**: Anotar gastos e ingresos diarios
5. **Configurar metas**: Definir objetivos de ahorro
6. **Revisar reportes**: Analizar tu situación financiera

### Características avanzadas

**🔄 Gastos compartidos**

- Divide cualquier gasto entre múltiples personas
- Calcula automáticamente porcentajes y montos
- Perfecto para gastos familiares o con roommates

**📱 PWA (Progressive Web App)**

- Instalar como app nativa en móvil
- Funciona offline para consultar datos
- Notificaciones push (próximamente)

**📈 Integración Power BI**

- Conecta con tu dashboard personalizado
- Análisis avanzados y visualizaciones
- Reportes ejecutivos automatizados

---

## 🔧 Configuración Avanzada

### Personalizar categorías

```sql
-- Agregar nueva categoría
INSERT INTO categorias (nombre, color, descripcion)
VALUES ('Mascotas', '#f59e0b', 'Gastos relacionados con mascotas');

-- Categoría con subcategorías
INSERT INTO categorias (nombre, categoria_padre_id)
VALUES ('Comida perro', 1);
```

### Configurar notificaciones

Editar en `app/settings`:

- Alertas de presupuesto
- Recordatorios de metas
- Notificaciones de vencimientos

### Personalizar Power BI

1. Crear dashboard en Power BI
2. Conectar a tu base de datos PostgreSQL
3. Configurar URL en Configuraciones
4. Usar el botón de acceso rápido

---

## 🚀 Deployment a Producción

### Opción 1: Vercel (Recomendado)

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Configurar variables en dashboard
# - DATABASE_URL (de Railway/Supabase)
# - NEXTAUTH_SECRET
# - NEXTAUTH_URL
```

### Opción 2: Docker

```bash
# Build imagen
docker build -t finanzas-pwa .

# Ejecutar con Docker Compose
docker-compose up -d
```

### Base de datos en producción

**Railway (Gratuito)**

```bash
# 1. Ir a railway.app
# 2. Crear proyecto + PostgreSQL
# 3. Copiar DATABASE_URL
```

**Supabase (Gratuito)**

```bash
# 1. Ir a supabase.com
# 2. Crear proyecto
# 3. Settings > Database > Connection string
```

---

## 🐛 Troubleshooting

### Error: "Module not found: Can't resolve 'prisma'"

```bash
npm run db:generate
npx prisma generate
```

### Error: "Invalid `prisma.xxx()` invocation"

```bash
# Verificar conexión de BD
npx prisma db push
```

### PWA no se instala

1. Verificar HTTPS (requerido)
2. Revisar manifest.json
3. Generar iconos PWA
4. Verificar service worker

### Error de dependencias

```bash
# Limpiar node_modules
rm -rf node_modules package-lock.json
npm install
```

### Base de datos no conecta

```bash
# Verificar PostgreSQL corriendo
sudo service postgresql start

# Verificar URL en .env
echo $DATABASE_URL
```

---

## 📞 Soporte y Contribución

### Reportar problemas

- 🐛 [Issues en GitHub](../../issues)
- 💡 [Solicitar features](../../issues/new)

### Desarrollo local

```bash
# Fork del proyecto
git clone <tu-fork>
cd finanzas-pwa

# Crear rama feature
git checkout -b feature/nueva-funcionalidad

# Desarrollar y hacer commit
git add .
git commit -m "feat: nueva funcionalidad"

# Push y crear PR
git push origin feature/nueva-funcionalidad
```

### Roadmap futuro

- [ ] Modo oscuro
- [ ] Notificaciones push
- [ ] Exportar a Excel/PDF
- [ ] API para apps móviles nativas
- [ ] Integración con bancos (open banking)
- [ ] Análisis con IA/ML
- [ ] Multi-idioma
- [ ] Multi-moneda

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo `LICENSE` para más detalles.

---

**¡Disfruta gestionando tus finanzas como un profesional! 💰📊✨**

_¿Encontraste útil esta aplicación? ⭐ Dale una estrella al repositorio y compártela con otros._
