# 🚀 Guía de Deployment - Finanzas PWA

Esta guía te ayudará a desplegar tu aplicación de finanzas PWA en diferentes plataformas.

## 📋 Prerrequisitos

- Cuenta en [Vercel](https://vercel.com) (recomendado)
- Base de datos PostgreSQL en la nube
- Variables de entorno configuradas

## 🌐 Deployment en Vercel (Recomendado)

### 1. Preparar la base de datos

**Opción A: Railway (Gratuito)**

```bash
# 1. Ir a https://railway.app
# 2. Crear proyecto nuevo
# 3. Agregar PostgreSQL
# 4. Copiar la DATABASE_URL
```

**Opción B: Supabase (Gratuito)**

```bash
# 1. Ir a https://supabase.com
# 2. Crear proyecto nuevo
# 3. Ir a Settings > Database
# 4. Copiar la cadena de conexión
```

**Opción C: PlanetScale (MySQL)**

```bash
# 1. Ir a https://planetscale.com
# 2. Crear base de datos
# 3. Configurar Prisma para MySQL (cambiar provider)
```

### 2. Configurar Vercel

```bash
# Instalar CLI de Vercel
npm i -g vercel

# Login
vercel login

# Deploy inicial
vercel

# Seguir las instrucciones interactivas
```

### 3. Variables de entorno en Vercel

En el dashboard de Vercel, agregar:

```bash
# Base de datos
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"

# Autenticación (generar con: openssl rand -base64 32)
NEXTAUTH_SECRET="tu-secret-key-aqui"

# URL de producción
NEXTAUTH_URL="https://tu-app.vercel.app"
```

### 4. Configurar build commands

En `vercel.json` (ya incluido):

```json
{
  "buildCommand": "npx prisma generate && npm run build"
}
```

### 5. Deploy automático

```bash
# Push a main branch para deploy automático
git add .
git commit -m "Deploy to production"
git push origin main
```

## 🐳 Deployment con Docker

### 1. Build de la imagen

```bash
# Build de la imagen
docker build -t finanzas-pwa .

# Ejecutar container
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:pass@host:port/db" \
  finanzas-pwa
```

### 2. Docker Compose

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar servicios
docker-compose down
```

## ☁️ Otros Proveedores

### Netlify

```bash
# 1. Conectar repositorio
# 2. Build command: npm run build
# 3. Publish directory: .next
# 4. Agregar variables de entorno
```

### Railway

```bash
# 1. Conectar GitHub repo
# 2. Agregar variables de entorno
# 3. Deploy automático
```

### DigitalOcean App Platform

```bash
# 1. Crear app desde GitHub
# 2. Configurar como Node.js app
# 3. Agregar PostgreSQL managed database
```

## 🗄️ Configuración de Base de Datos

### Migraciones en producción

```bash
# Solo primera vez o cambios de esquema
npx prisma db push

# Poblar datos iniciales (opcional)
npx prisma db seed
```

### Backup de datos

```bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

## 🔧 Variables de Entorno

### Desarrollo (.env.local)

```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/finanzas_db"
NEXTAUTH_SECRET="dev-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Producción

```bash
DATABASE_URL="postgresql://user:pass@host:port/db?sslmode=require"
NEXTAUTH_SECRET="secure-random-key"
NEXTAUTH_URL="https://tu-dominio.com"
NODE_ENV="production"
```

## 📱 Configuración PWA

### Iconos (requeridos para PWA)

Crear iconos en `public/`:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

### Generar iconos automáticamente

```bash
# Usando un servicio online:
# https://www.pwabuilder.com/imageGenerator
# O https://realfavicongenerator.net/
```

## 🔍 Monitoreo

### Logs en Vercel

```bash
# Ver logs en tiempo real
vercel logs --follow

# Ver logs específicos
vercel logs [deployment-url]
```

### Health Check

Tu app incluye un endpoint de salud en `/api/health`:

```bash
# Verificar estado
curl https://tu-app.vercel.app/api/health
```

## 🚨 Troubleshooting

### Error: "Module not found: Can't resolve 'prisma'"

```bash
# Asegurar que Prisma se genera en build
npx prisma generate
```

### Error: "Invalid DATABASE_URL"

```bash
# Verificar formato de URL
postgresql://username:password@hostname:port/database?sslmode=require
```

### PWA no instala en móvil

1. Verificar que HTTPS esté habilitado
2. Verificar manifest.json
3. Verificar que los iconos existan
4. Verificar service worker

### Performance Issues

```bash
# Analizar bundle
npm run build
npm run analyze

# Optimizar imágenes
# Usar next/image para todas las imágenes
# Implementar lazy loading
```

## 📈 Optimizaciones Post-Deploy

### SEO

```bash
# Agregar sitemap.xml
# Configurar meta tags
# Agregar structured data
```

### Analíticas

```bash
# Google Analytics
# Vercel Analytics
# Sentry para error tracking
```

### Performance

```bash
# Configurar CDN
# Optimizar imágenes
# Implementar caching
# Usar React.memo donde sea necesario
```

## 🔐 Seguridad

### HTTPS

- Vercel proporciona HTTPS automáticamente
- Para dominios custom, configurar SSL

### Autenticación

- Implementar rate limiting
- Sanitizar inputs
- Usar CSRF protection

### Base de datos

- Usar prepared statements (Prisma lo hace automáticamente)
- Configurar backups automáticos
- Encriptar datos sensibles

---

## 🆘 Soporte

Si tienes problemas:

1. Revisa logs: `vercel logs --follow`
2. Verifica variables de entorno
3. Testa localmente: `npm run dev`
4. Revisa la documentación de Prisma/Next.js
5. Crea un issue en el repositorio

**¡Tu aplicación de finanzas PWA está lista para el mundo! 💰📱**
