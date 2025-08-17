# 🚀 Quick Start - Finanzas PWA

## Instalación en 3 pasos

### 1️⃣ Instalar dependencias

```bash
npm install
```

### 2️⃣ Configurar base de datos

```bash
# Copiar configuración
cp .env.example .env

# Editar .env con tus datos de PostgreSQL
# DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/finanzas_db?schema=public"

# Crear base de datos (opcional)
createdb finanzas_db
```

### 3️⃣ Configurar Prisma y datos

```bash
# Generar cliente y aplicar esquema
npm run db:generate
npm run db:push

# Poblar con datos de ejemplo
npm run db:seed
```

### 🏃‍♂️ Ejecutar

```bash
npm run dev
```

**¡Listo!** Ve a http://localhost:3000

---

## 📱 Instalar como PWA

1. Abre la app en tu móvil
2. Menú del navegador → "Instalar" o "Agregar a inicio"
3. ¡Úsala como app nativa!

---

## 🔧 Configuraciones importantes

### Power BI

Edita `components/layout/header.tsx` línea 12:

```typescript
window.open("https://app.powerbi.com/view?r=TU_LINK_AQUI", "_blank");
```

### Base de datos en producción

Para deploy, usa:

- Railway (gratuito)
- Supabase
- PlanetScale
- AWS RDS

---

## 🎯 Datos incluidos

El seed crea:

- ✅ 4 tarjetas de crédito
- ✅ 3 cuentas bancarias
- ✅ 9 categorías organizadas
- ✅ Transacciones de ejemplo
- ✅ 3 metas de ahorro
- ✅ 3 suscripciones activas
- ✅ Presupuestos mensuales

---

## 🆘 ¿Problemas?

### Error de conexión BD

```bash
# Verifica que PostgreSQL esté corriendo
sudo service postgresql start

# Verifica la URL en .env
DATABASE_URL="postgresql://...correcta"
```

### Error de permisos

```bash
# En Linux/Mac, da permisos al script
chmod +x setup.sh
./setup.sh
```

### Prisma no genera

```bash
npm run db:generate
npx prisma generate
```

---

## 📊 Stack usado

- **Framework**: Next.js 14 + TypeScript
- **Base de datos**: PostgreSQL + Prisma
- **UI**: Tailwind CSS + ShadCN/UI
- **Estado**: Zustand + TanStack Query
- **PWA**: next-pwa

---

**🎉 ¡Comienza a gestionar tus finanzas como un pro!**
