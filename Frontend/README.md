# Racemart Frontend

React storefront for Racemart, inspired by marketplace shopping patterns: searchable catalog, category filters, product details, cart, checkout, authentication, and an admin shell.

## Authentication model

Users are stored locally for now with this shape:

```js
{
  id: string,
  fullName: string,
  email: string,
  phone: string,
  role: "customer" | "admin",
  createdAt: string
}
```

Demo admin:

- Email: `admin@racemart.co.ke`
- Password: `Admin1234`

## Run

```bash
npm install
npm start
```
