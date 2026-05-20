# Racemart Backend

NestJS API for Racemart with authentication, users, products, cart, and orders.

## Run

```bash
npm install
npm run start:dev
```

API base URL:

```text
http://localhost:4000/api
```

Swagger docs:

```text
http://localhost:4000/api/docs
```

## Demo Admin

```text
email: admin@racemart.co.ke
password: Admin1234
```

## Main Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` admin/vendor token required
- `GET /api/cart` token required
- `POST /api/cart/items` token required
- `GET /api/orders/mine` token required
- `POST /api/orders` token required

The current implementation uses in-memory repositories so the backend runs immediately. The scaffold is ready for MongoDB/Mongoose wiring in the existing `database` folder.
