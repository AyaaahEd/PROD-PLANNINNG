# Production Planning Platform

A microservices-based E-commerce platform for Print-on-Demand services, built with **Spring Boot** (Backend) and **Next.js** (Frontend).

## Architecture

| Service | Technology | Port | Description |
|---------|------------|------|-------------|
| **Storefront** | Next.js (TypeScript) | `3000` | Storefront and Admin Dashboard |
| **API Gateway** | Spring Cloud Gateway | `8080` | Entry point, Routing, CORS |
| **Discovery Service** | Spring Cloud Eureka | `8761` | Service registry |
| **Config Service** | Spring Cloud Config | `8888` | Centralized configuration |
| **User Service** | Spring Boot + MongoDB | `8081` | User management, Authentication |
| **Product Service** | Spring Boot + MongoDB | `8082` | Product catalog |
| **Order Service** | Spring Boot + MongoDB | `8083` | Order processing |
| **Production Service** | Spring Boot + MongoDB | `8084` | Production workflow engine |
| **Invoice Service** | Spring Boot + MongoDB | `8085` | Invoicing |

## Project Structure

```
production-planning/
├── storefront/            # Next.js frontend
├── api-gateway/           # Spring Cloud Gateway
├── discovery-service/     # Eureka Discovery
├── config-service/        # Spring Cloud Config
├── user-service/          # User management
├── product-service/       # Product catalog
├── order-service/         # Order processing
├── production-service/    # Production workflow (Axon/CQRS)
├── invoice-service/       # Invoicing
├── packages/              # Shared frontend packages
│   ├── ui/                # Shared UI components
│   ├── eslint-config/     # ESLint configuration
│   ├── tailwind-config/   # Tailwind CSS configuration
│   └── typescript-config/ # TypeScript configuration
├── docker-compose.yml     # Docker orchestration
├── pom.xml                # Maven parent POM
├── package.json           # NPM workspaces root
└── turbo.json             # Turborepo configuration
```

## Prerequisites

- **Java 21**
- **Node.js 18+**
- **MongoDB** (or Docker)
- **Docker & Docker Compose** (optional, for containerized setup)

## Getting Started

### Docker (Recommended)

```bash
docker-compose up --build
```

This starts MongoDB, RabbitMQ, and all backend services.

### Manual Setup (Development)

1. **Start MongoDB**
   ```bash
   docker-compose up mongodb
   ```

2. **Build & Run Backend**
   ```bash
   mvn clean compile        # Compile all services
   mvn spring-boot:run      # Run each service individually
   ```

3. **Run Frontend**
   ```bash
   npm install              # Install all dependencies (from root)
   npx turbo run dev --filter=storefront
   ```
   Frontend will be available at [http://localhost:3000](http://localhost:3000)

## Features

- **User Authentication** — Login/Register with JWT
- **Product Catalog** — Browse and manage products
- **Order Management** — Place orders, track history
- **Production Workflow** — Automatic job creation with stages:
  `PRINTING` → `QUALITY_CHECK` → `SHIPPED`
- **Admin Dashboard** — Manage orders, update statuses
- **Invoicing** — Automatic invoice generation

## API Endpoints (via Gateway)

| Method | Endpoint | Service |
|--------|----------|---------|
| `GET` | `/api/users/{id}` | User Service |
| `GET` | `/api/products` | Product Service |
| `POST` | `/api/orders` | Order Service |
| `GET` | `/api/production/jobs` | Production Service |
| `GET` | `/api/invoices` | Invoice Service |

## Tech Stack

- **Backend**: Spring Boot 3, Spring Cloud (Gateway, Eureka, Config), Axon Framework (CQRS/Event Sourcing), MongoDB, RabbitMQ
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Build Tools**: Maven (backend), Turborepo + npm workspaces (frontend)
- **Infrastructure**: Docker, Docker Compose
