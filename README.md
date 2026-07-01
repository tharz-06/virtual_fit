# Freaky Tribes — AI-Powered Fashion E-Commerce

A full-stack e-commerce platform with AI virtual try-on, built with **Next.js**, **Express**, **MongoDB**, and **MediaPipe Pose Estimation**.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas)

### 1. Backend Setup
```bash
cd server
npm install
# Edit .env with your MongoDB URI if needed
node seed.js      # Seed database with sample products
node server.js    # Start server at http://localhost:5000
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev       # Start at http://localhost:3000
```

### Demo Accounts
| Role  | Email                    | Password  |
|-------|--------------------------|-----------|
| Admin | admin@freakytribes.com   | admin123  |
| User  | demo@freakytribes.com    | demo123   |

## Features
- 🛍 **Product Catalog** — Men, Women, Kids with 19 subcategories
- 🔍 **Advanced Filters** — Size, color, price, brand, sorting, search
- ✨ **AI Virtual Try-On** — Camera + upload with pose detection & garment overlay
- 🛒 **Cart & Checkout** — Full shopping flow with demo payment
- ♡ **Wishlist** — Save favorite items
- ⭐ **Reviews & Ratings** — Per-product user reviews
- 👤 **Auth** — JWT signup/login with profile management
- 🔧 **Admin Panel** — Dashboard, product CRUD, order management

## Tech Stack
| Layer     | Tech                                |
|-----------|-------------------------------------|
| Frontend  | Next.js 15, React 19, CSS           |
| Backend   | Express, Mongoose, JWT, Multer      |
| Database  | MongoDB                             |
| AI        | MediaPipe Pose, Canvas API, WebRTC  |

## API Endpoints
| Method | Route                    | Description        |
|--------|--------------------------|--------------------|
| POST   | /api/auth/signup         | Register           |
| POST   | /api/auth/login          | Login              |
| GET    | /api/auth/me             | Current user       |
| GET    | /api/products            | List (with filters)|
| GET    | /api/products/:id        | Product detail     |
| *      | /api/cart                | Cart CRUD          |
| *      | /api/wishlist            | Wishlist CRUD      |
| *      | /api/orders              | Orders             |
| *      | /api/reviews             | Reviews            |
| *      | /api/admin/*             | Admin (protected)  |
