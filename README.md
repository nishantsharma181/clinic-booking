# Nexavise Healthcare Platform (MERN)

## Features
- Signup / login (JWT, bcrypt password hashing)
- Book by service, date and time slot; double booking blocked by a unique index
- My Appointments with cancel
- Admin dashboard: confirm or cancel bookings, add or delete services
- Online medicine store with cart and cash on delivery (prescription medicines blocked online)
- Inventory dashboard: stock, low-stock and expiry alerts, orders
- Hospital departments, health tips, patient reports, contact form
- Hospital map with directions, delivery location on orders
- Responsive design

## Requirements
Node.js 20+ and MongoDB 6.0+ (MongoDB Atlas works).

## Run backend
    cd server
    npm install
    cp .env.example .env      # Windows: copy .env.example .env
    # .env me MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD bharo
    npm run seed              # admin + sample services (ek baar)
    npm run dev

## Run frontend (second terminal)
    cd client
    npm install
    npm run dev

Open http://localhost:5173. Admin login: ADMIN_EMAIL aur ADMIN_PASSWORD.

## Deploy
- Database: MongoDB Atlas
- Backend (Render): root `server`, start `npm start`; set MONGO_URI, JWT_SECRET, CLIENT_URL (frontend URL, end me `/` nahi)
- Frontend (Vercel): root `client`; set VITE_API_URL (backend URL, end me `/` nahi)
- Seed apne computer se Atlas URL ke saath chalao

## Limits
One doctor, fixed time slots (edit `SLOTS` in `server/server.js`), no online payment or email. Sample data only; not ready for real patient records.
