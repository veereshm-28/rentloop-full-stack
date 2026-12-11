# RentLoop

Rental marketplace. React (frontend) + Node/Express (backend) + MongoDB (database).

## Run (3 steps)
1. Install Node.js LTS from nodejs.org
2. In this folder run:   npm install
3. Then run:            npm run dev

Open http://localhost:5173

No MongoDB install needed. If MONGO_URI in backend/.env is empty, the backend starts
its own built-in database and saves data in backend/data.
(The first start downloads the database program once, so it needs internet.)

Demo accounts (created automatically):
  Owner : owner@rentloop.com  / password123
  Renter: renter@rentloop.com / password123

To use MongoDB Atlas or a local MongoDB later, put the connection string in
backend/.env as MONGO_URI=...

Before putting the site online: change JWT_SECRET, set SEED_DEMO=false.
