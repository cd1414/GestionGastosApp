# Gestion de Gastos App

MVP web (React) + API (Node/Express) para gestion de gastos e ingresos con espacios personales y grupos.

## Requisitos
- Node.js 20+
- Docker (para PostgreSQL)

## Configuracion rapida
1. Iniciar base de datos:

```bash
docker compose up -d
```

2. Configurar variables:

```bash
cp server/.env.example server/.env
```

3. Instalar dependencias:

```bash
npm install
```

4. Generar cliente Prisma y migrar:

```bash
npm --workspace server run prisma:generate
npm --workspace server run prisma:migrate
```

5. Levantar API + Web:

```bash
npm run dev
```

La API corre en `http://localhost:4000` y el frontend en `http://localhost:5173`.
