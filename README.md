# StockPilot Full-Stack Application

StockPilot is a full-stack inventory management app built. It includes a Spring Boot REST API, SQL database support, JWT authentication, CRUD product management, search, filtering, sorting, logging, and a separated React frontend.

## Tech Stack

- Backend: Java 21, Spring Boot 3, Spring Security, Spring Data JPA
- Database: H2 file database by default, PostgreSQL profile available
- Frontend: React, Vite, plain CSS
- Bonus: JWT authentication, search/filter/sorting, responsive UI, image URL support, application logging

## Project Structure

```text
.
├── backend/          # Spring Boot REST API
├── frontend/         # React Vite frontend
├── docker-compose.yml
└── README.md
```

## Backend

Run with the default H2 SQL database:

```bash
cd backend
mvn spring-boot:run
```

The API will run at `http://localhost:8080`.

Run with PostgreSQL:

```bash
docker compose up -d postgres
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

Useful environment variables:

```bash
JWT_SECRET=replace-with-a-long-secret
FRONTEND_ORIGIN=http://localhost:5173
DB_URL=jdbc:postgresql://localhost:5432/stockpilot
DB_USERNAME=stockpilot
DB_PASSWORD=stockpilot
```

## Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

The frontend will run at `http://localhost:5173`.

## API Summary

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`

Products:

- `GET /api/products?search=&category=&page=0&size=12&sort=updatedAt,desc`
- `POST /api/products`
- `GET /api/products/{id}`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}`

Product endpoints require this header:

```text
Authorization: Bearer <token>
```

## Example Product Payload

```json
{
  "sku": "SKU-001",
  "name": "Wireless Scanner",
  "category": "Electronics",
  "price": 1250000,
  "quantity": 8,
  "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
  "description": "Portable scanner for warehouse stock opname."
}
```

## Assignment Checklist

- Java Spring Boot backend
- User login and register
- CRUD feature
- SQL database
- RESTful API
- Separated frontend and backend
- Git-ready project structure
- JWT authentication
- Search, filter, and sorting
- Image URL support
- Application logging
- Responsive clean UI
