# Vibe E-Com Cart: Full Stack Coding Assignment

## Project Overview

This project is a full-stack mock e-commerce shopping cart application built for the Vibe Commerce internship screening.  
It demonstrates key e-commerce flows:

- Product listing
- Add/remove items to cart
- Quantity management
- Calculating totals
- Mock checkout with a receipt

Built with **React** (frontend), **Node/Express** (backend), and **MySQL/SQLite** (database).

---

## Live Demo

Watch a short demo video showcasing the app here:  
**[Insert Your Unlisted Video Link]**

---

## Features

### Backend (Node.js / Express)
- GET `/api/products` → Fetch mock product list
- POST `/api/cart` → Add/update cart items
- DELETE `/api/cart/:id` → Remove items from cart
- GET `/api/cart` → Retrieve cart + total
- POST `/api/checkout` → Mock checkout with receipt
- Price snapshotting for accurate totals
- Basic stock validation
- Error handling for invalid requests

### Frontend (React)
- Product grid with **Add to Cart**
- Dynamic Cart Drawer with item quantities, subtotals, and total
- Remove/update items in cart
- Checkout form capturing name/email
- Receipt modal after successful checkout
- Downloadable invoice PDF
- Responsive design for desktop, tablet, and mobile
- Smooth animations (framer-motion)

---

## Tech Stack

- **Frontend:** React.js, Framer Motion, Axios
- **Backend:** Node.js, Express.js, Sequelize (ORM), MySQL / SQLite
- **Database:** MySQL or SQLite
- **Other:** dotenv for environment variables, date-fns for date formatting

---

## Project Structure

vibe-ecom-assignment/
├── backend/
│ ├── index.js
│ ├── db.js
│ ├── models/
│ ├── routes/
│ 
├── frontend/
│ ├── public/
│ ├── src/
│ │ ├── components/
│ │ ├── pages/
│ │ ├── App.js
│ │ └── api.js
├── README.md

## Setup Instructions

### Backend

```bash
cd backend
npm install
Configure database in .env (copy .env.example):

env
Copy code
DB_NAME=vibe_ecom
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
SERVER_PORT=5000
Start backend server:

bash
Copy code
npm start
Frontend
bash
Copy code
cd frontend
npm install
npm start
App runs at http://localhost:3000

API calls automatically proxy to backend

API Endpoints
Endpoint	Method	Description
/api/products	GET	Fetch all products
/api/cart	POST	Add/update item in cart
/api/cart/:id	DELETE	Remove item from cart
/api/cart	GET	Get current cart & total
/api/checkout	POST	Process cart → receipt

Screenshots
Product Grid
![Product Grid](backend/assets/ProductGrid.png)

Cart Drawer
![Cart Drawer](backend/assets/CartDrawer.png)

Checkout 
![Checkout](backend/assets/Checkout.png)

Receipt
![Receipt Modal](backend/assets/Receipt.png)