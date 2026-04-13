# Business Analytics Dashboard

## Overview

A full-stack business analytics dashboard with dummy data showcasing sales, customers, products, orders, and employee management — all with real database data.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/dashboard) at `/`
- **API framework**: Express 5 (artifacts/api-server) at `/api`
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **UI**: shadcn/ui components + Tailwind CSS

## Key Features

- Dashboard with KPI cards (revenue, orders, customers, avg order value, conversion rate)
- Revenue trend area chart (monthly data, profit and expenses lines)
- Sales by category donut chart
- Recent activity feed
- Top products table
- Sales transactions page with status filtering
- Orders management with pipeline view and status filtering
- Customer directory with search and metrics
- Product catalog with stock status and category filtering
- Employee roster with performance bars and department filtering
- Settings page

## Pages

| Route | Page |
|-------|------|
| `/` | Main Dashboard |
| `/sales` | Sales Transactions |
| `/orders` | Orders Management |
| `/customers` | Customer Directory |
| `/products` | Product Catalog |
| `/employees` | Employee Roster |
| `/settings` | Settings |

## Database Tables

- `customers` - Customer profiles with status, spending, orders
- `products` - Product catalog with inventory, revenue, ratings
- `orders` - Order records with status pipeline
- `sales` - Sales transactions with regional breakdown
- `employees` - Employee roster with performance metrics

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/summary` | KPI summary stats |
| GET | `/api/dashboard/revenue-trend` | Monthly revenue/profit/expenses |
| GET | `/api/dashboard/sales-by-category` | Category breakdown |
| GET | `/api/dashboard/recent-activity` | Activity feed |
| GET | `/api/dashboard/top-products` | Top performing products |
| GET | `/api/sales` | Paginated sales (filter by status) |
| GET | `/api/customers` | Paginated customers (search) |
| GET | `/api/customers/:id` | Single customer |
| GET | `/api/products` | Paginated products (filter by category) |
| GET | `/api/orders` | Paginated orders (filter by status) |
| GET | `/api/employees` | Paginated employees (filter by department) |

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/dashboard run dev` — run frontend locally
