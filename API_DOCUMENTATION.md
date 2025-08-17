# 🚀 Documentación de APIs - Finanzas PWA

Esta documentación describe todas las APIs disponibles en la aplicación de finanzas PWA.

## 📋 Tabla de Contenidos

- [Autenticación](#autenticación)
- [Dashboard](#dashboard)
- [Transacciones](#transacciones)
- [Cuentas y Tarjetas](#cuentas-y-tarjetas)
- [Categorías](#categorías)
- [Presupuestos](#presupuestos)
- [Metas de Ahorro](#metas-de-ahorro)
- [Deudas](#deudas)
- [Suscripciones](#suscripciones)
- [Health Check](#health-check)

---

## 🔐 Autenticación

La aplicación actualmente no requiere autenticación, pero está preparada para implementarla.

**Headers requeridos en producción:**

```http
Authorization: Bearer <token>
Content-Type: application/json
```

---

## 📊 Dashboard

### GET `/api/dashboard`

Obtiene el resumen general de finanzas.

**Respuesta exitosa:**

```json
{
  "success": true,
  "data": {
    "totalBalance": 11000.0,
    "creditCardDebt": 3050.0,
    "monthlyIncome": 3500.0,
    "monthlyExpenses": 2180.75,
    "monthlyBalance": 1319.25,
    "netWorth": 7950.0,
    "totalDebt": 2800.0,
    "savingsGoals": 42700.0,
    "savedAmount": 17000.0,
    "savingsProgress": 39.81,
    "monthlySubscriptions": 169.8,
    "pendingBills": 2,
    "metrics": {
      "accountsCount": 3,
      "creditCardsCount": 4,
      "activeGoalsCount": 3,
      "activeSubscriptionsCount": 3
    }
  }
}
```

---

## 💰 Transacciones

### GET `/api/transactions`

Obtiene el historial de transacciones.

**Parámetros de consulta:**

- `limit` (opcional): Número de transacciones (default: 20)
- `offset` (opcional): Offset para paginación (default: 0)
- `type` (opcional): Tipo de transacción (`ingreso`, `gasto`, `transferencia`)
- `search` (opcional): Buscar en descripción

**Ejemplo:**

```http
GET /api/transactions?limit=10&type=gasto&search=supermercado
```

**Respuesta:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "descripcion": "Supermercado Wong",
      "monto": 150.0,
      "tipoTransaccion": "gasto",
      "fechaTransaccion": "2025-01-15T10:30:00.000Z",
      "categoria": {
        "nombre": "Alimentación",
        "color": "#ef4444"
      },
      "cuenta": {
        "nombre": "Tarjeta Visa BCP"
      },
      "notas": "Compras de la semana"
    }
  ],
  "count": 25
}
```

### POST `/api/transactions`

Crea una nueva transacción.

**Body:**

```json
{
  "amount": 150.0,
  "description": "Almuerzo en restaurante",
  "categoryId": 1,
  "cuentaId": 2,
  "tipoTransaccion": "gasto",
  "fechaTransaccion": "2025-01-15T12:00:00.000Z",
  "notas": "Almuerzo de trabajo",
  "isShared": true,
  "sharedPersons": [
    {
      "personaId": 1,
      "montoAsignado": 75.0,
      "porcentaje": 50.0
    }
  ]
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "id": 26,
    "monto": 150.0,
    "descripcion": "Almuerzo en restaurante"
  },
  "message": "Transacción creada exitosamente"
}
```

---

## 🏦 Cuentas y Tarjetas

### GET `/api/accounts`

Obtiene todas las cuentas y tarjetas de crédito.

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "id": "1",
        "name": "Cuenta Corriente BCP",
        "type": "account",
        "typeName": "Débito",
        "balance": 2500.0,
        "owner": "Usuario Principal",
        "isActive": true
      }
    ],
    "creditCards": [
      {
        "id": "1",
        "name": "Visa Clásica BCP",
        "type": "credit_card",
        "balance": 800.0,
        "limit": 3000.0,
        "availableCredit": 2200.0,
        "owner": "Usuario Principal",
        "isActive": true,
        "billingDay": 15,
        "paymentDay": 8
      }
    ],
    "summary": {
      "totalBalance": 11000.0,
      "totalCreditDebt": 3050.0,
      "totalAvailableCredit": 17450.0
    }
  }
}
```

### POST `/api/accounts`

Crea una nueva cuenta o tarjeta de crédito.

**Body para cuenta:**

```json
{
  "name": "Nueva Cuenta Ahorros",
  "accountTypeId": 3,
  "initialBalance": 1000.0,
  "isActive": true
}
```

**Body para tarjeta:**

```json
{
  "name": "Nueva Tarjeta Visa",
  "creditLimit": 5000.0,
  "billingDay": 20,
  "paymentDay": 15,
  "isActive": true
}
```

---

## 📂 Categorías

### GET `/api/categories`

Obtiene todas las categorías.

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "hierarchical": [
      {
        "id": 1,
        "name": "Alimentación",
        "color": "#ef4444",
        "description": "Comida y bebidas",
        "isParent": false,
        "transactionsThisMonth": 12,
        "children": []
      }
    ],
    "flat": [
      {
        "id": "1",
        "name": "Alimentación",
        "color": "#ef4444",
        "parentId": null,
        "transactionsThisMonth": 12
      }
    ],
    "summary": {
      "totalCategories": 9,
      "rootCategories": 9,
      "activeThisMonth": 5
    }
  }
}
```

---

## 📊 Presupuestos

### GET `/api/budgets`

Obtiene presupuestos para un mes específico.

**Parámetros:**

- `year` (opcional): Año (default: año actual)
- `month` (opcional): Mes 1-12 (default: mes actual)

**Ejemplo:**

```http
GET /api/budgets?year=2025&month=1
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "budgets": [
      {
        "id": 1,
        "categoryId": 1,
        "categoryName": "Alimentación",
        "categoryColor": "#ef4444",
        "budgetedAmount": 800.0,
        "spentAmount": 650.0,
        "year": 2025,
        "month": 1,
        "percentageUsed": 81.25
      }
    ],
    "summary": {
      "totalBudgeted": 1950.0,
      "totalSpent": 1620.0,
      "remainingBudget": 330.0,
      "categoriesOverBudget": 1,
      "categoriesOnTrack": 4
    },
    "currentMonth": "enero",
    "currentYear": 2025
  }
}
```

### POST `/api/budgets`

Crea un nuevo presupuesto.

**Body:**

```json
{
  "categoryId": 1,
  "year": 2025,
  "month": 2,
  "budgetedAmount": 900.0
}
```

### PUT `/api/budgets`

Actualiza un presupuesto existente.

**Body:**

```json
{
  "id": 1,
  "budgetedAmount": 950.0
}
```

---

## 🎯 Metas de Ahorro

### GET `/api/goals`

Obtiene todas las metas de ahorro.

**Parámetros:**

- `status` (opcional): `all`, `active`, `completed`

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": 1,
        "name": "iPhone 15 Pro",
        "description": "Nuevo teléfono celular",
        "targetAmount": 4500.0,
        "savedAmount": 1800.0,
        "targetDate": "2025-12-31T00:00:00.000Z",
        "priority": 1,
        "isActive": true,
        "progressPercentage": 40.0,
        "monthsRemaining": 11,
        "monthlyTarget": 245.45,
        "status": "on_track",
        "savingsAccount": "Ahorros Scotiabank",
        "recentContributions": [
          {
            "amount": 200.0,
            "date": "2025-01-10T00:00:00.000Z",
            "sourceAccount": "Cuenta Corriente BCP"
          }
        ]
      }
    ],
    "summary": {
      "totalGoals": 4,
      "completedGoals": 1,
      "activeGoals": 3,
      "totalTargetAmount": 42700.0,
      "totalSavedAmount": 17000.0,
      "overallProgress": 39.81
    }
  }
}
```

### POST `/api/goals`

Crea una nueva meta de ahorro.

**Body:**

```json
{
  "name": "Viaje a Japón",
  "description": "Vacaciones de primavera 2026",
  "targetAmount": 12000.0,
  "targetDate": "2026-03-15T00:00:00.000Z",
  "savingsAccountId": 3,
  "priority": 2
}
```

### POST `/api/goals/contribute`

Hace un aporte a una meta de ahorro.

**Body:**

```json
{
  "goalId": 1,
  "sourceAccountId": 2,
  "amount": 300.0,
  "notes": "Aporte mensual enero"
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "contribution": {
      "id": 15,
      "amount": 300.0,
      "date": "2025-01-15T10:30:00.000Z",
      "notes": "Aporte mensual enero"
    },
    "newSavedAmount": 2100.0,
    "goalCompleted": false
  },
  "message": "Aporte registrado exitosamente"
}
```

### GET `/api/goals/contribute`

Obtiene historial de aportes para una meta.

**Parámetros:**

- `goalId` (requerido): ID de la meta

---

## 💸 Deudas

### GET `/api/debts`

Obtiene todas las deudas.

**Parámetros:**

- `status` (opcional): `all`, `active`, `paid`

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "debts": [
      {
        "id": 1,
        "creditor": "Préstamo Personal BCP",
        "originalAmount": 5000.0,
        "pendingAmount": 2800.0,
        "paidAmount": 2200.0,
        "paymentProgress": 44.0,
        "interestRate": 18.5,
        "interestType": "simple",
        "accruedInterest": 150.3,
        "startDate": "2024-01-01T00:00:00.000Z",
        "dueDate": "2025-12-31T00:00:00.000Z",
        "daysUntilDue": 350,
        "isOverdue": false,
        "isActive": true,
        "description": "Préstamo para computadora",
        "totalPayments": 8,
        "lastPayment": {
          "amount": 400.0,
          "date": "2025-01-01T00:00:00.000Z",
          "account": "Cuenta Corriente BCP"
        }
      }
    ],
    "summary": {
      "totalDebts": 1,
      "activeDebts": 1,
      "totalOriginalAmount": 5000.0,
      "totalPendingAmount": 2800.0,
      "totalPaidAmount": 2200.0,
      "totalAccruedInterest": 150.3,
      "overdueDebts": 0,
      "averageInterestRate": 18.5
    }
  }
}
```

### POST `/api/debts`

Crea una nueva deuda.

**Body:**

```json
{
  "creditor": "Préstamo Hipotecario",
  "originalAmount": 150000.0,
  "interestRate": 8.5,
  "interestType": "compuesto",
  "startDate": "2025-01-15T00:00:00.000Z",
  "dueDate": "2045-01-15T00:00:00.000Z",
  "description": "Préstamo hipotecario para casa"
}
```

### POST `/api/debts/pay`

Registra un pago de deuda.

**Body:**

```json
{
  "debtId": 1,
  "accountId": 2,
  "amount": 500.0,
  "notes": "Pago mensual enero"
}
```

---

## 🔄 Suscripciones

### GET `/api/subscriptions`

Obtiene todas las suscripciones.

**Parámetros:**

- `status` (opcional): `all`, `active`, `inactive`

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "subscriptions": [
      {
        "id": 1,
        "name": "Netflix",
        "category": "Entretenimiento",
        "categoryColor": "#8b5cf6",
        "amount": 29.9,
        "frequency": "mensual",
        "chargeDay": 15,
        "paymentMethod": {
          "type": "credit_card",
          "name": "Mastercard Scotiabank"
        },
        "startDate": "2024-01-15T00:00:00.000Z",
        "endDate": null,
        "nextChargeDate": "2025-02-15T00:00:00.000Z",
        "daysUntilCharge": 31,
        "isActive": true,
        "annualCost": 358.8
      }
    ],
    "summary": {
      "totalSubscriptions": 3,
      "activeSubscriptions": 3,
      "totalMonthlyAmount": 169.8,
      "totalAnnualAmount": 2037.6,
      "upcomingCharges": 1,
      "averageSubscriptionCost": 56.6
    }
  }
}
```

### POST `/api/subscriptions`

Crea una nueva suscripción.

**Body:**

```json
{
  "name": "Spotify Premium",
  "categoryId": 3,
  "creditCardId": 1,
  "amount": 19.9,
  "frequency": "mensual",
  "chargeDay": 5,
  "startDate": "2025-01-15T00:00:00.000Z"
}
```

### PUT `/api/subscriptions`

Actualiza una suscripción.

**Body:**

```json
{
  "id": 1,
  "amount": 32.9,
  "active": true
}
```

---

## 🏥 Health Check

### GET `/api/health`

Verifica el estado de la aplicación y base de datos.

**Respuesta exitosa:**

```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "version": "1.0.0",
  "environment": "development",
  "database": {
    "status": "connected",
    "responseTime": "15ms",
    "tables": {
      "personas": 2,
      "cuentas": 3,
      "transacciones": 25
    }
  },
  "memory": {
    "used": "45MB",
    "total": "128MB"
  },
  "uptime": "3600s"
}
```

**Respuesta de error:**

```json
{
  "status": "unhealthy",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "error": "Database connection failed",
  "details": "Connection timeout after 5000ms"
}
```

---

## 🔧 Códigos de Estado HTTP

| Código | Descripción                       |
| ------ | --------------------------------- |
| 200    | Éxito                             |
| 201    | Recurso creado                    |
| 400    | Error en los datos enviados       |
| 401    | No autorizado                     |
| 403    | Prohibido                         |
| 404    | Recurso no encontrado             |
| 409    | Conflicto (ej: recurso ya existe) |
| 422    | Datos no válidos                  |
| 500    | Error interno del servidor        |
| 503    | Servicio no disponible            |

---

## 📝 Formato de Respuestas

### Respuesta exitosa

```json
{
  "success": true,
  "data": {
    /* datos solicitados */
  },
  "message": "Operación completada exitosamente"
}
```

### Respuesta de error

```json
{
  "success": false,
  "error": "Descripción del error",
  "details": {
    /* detalles adicionales */
  }
}
```

### Respuesta de validación

```json
{
  "success": false,
  "error": "Datos inválidos",
  "details": [
    {
      "field": "amount",
      "message": "El monto debe ser positivo"
    }
  ]
}
```

---

## 🧪 Testing de APIs

### Usando cURL

```bash
# Obtener dashboard
curl -X GET http://localhost:3000/api/dashboard

# Crear transacción
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50.00,
    "description": "Café",
    "categoryId": 1,
    "cuentaId": 1,
    "tipoTransaccion": "gasto",
    "fechaTransaccion": "2025-01-15T08:00:00.000Z"
  }'

# Health check
curl -X GET http://localhost:3000/api/health
```

### Usando Postman

Importa esta colección para probar todas las APIs:

```json
{
  "info": {
    "name": "Finanzas PWA API",
    "description": "Colección completa de APIs"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

**🎉 ¡APIs listas para usar! Todas las funcionalidades están disponibles y documentadas.**

_Para más detalles, consulta el código fuente en `/app/api/` o abre un issue en GitHub._
