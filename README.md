# MoodBite — Mood-Based Food Recommendation System

A newly reconstructed academic MERN project, not the recovered original code.

## Features
- Six mood categories, 12 seeded food items, indexed MongoDB search and vegetarian/non-vegetarian filters.
- React responsive UI, recipe ingredients and cooking steps, live state-driven filters and cart.
- REST API with Node.js, Express.js and MongoDB using Mongoose.
- Registration/login with bcrypt password hashing, signed expiring JWT bearer tokens, authentication rate limit and request validation.
- Cart, demo order placement (server calculates price), and private order history.
- No actual payments, delivery, external AI, or medical mood advice. Recommendations are predefined recipe-to-mood mappings.

## Requirements
- Node.js 20.19+ (Node.js 22 LTS recommended), npm, VS Code
- MongoDB Community Server running locally OR a MongoDB Atlas cluster. MongoDB Compass alone is only a database GUI; it does not start MongoDB.

## 1. Start the backend
Extract the ZIP and open the `MoodBite` folder in VS Code. Open a terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

On macOS/Linux use `cp .env.example .env` instead.

Generate a secret in the terminal:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Open `backend/.env`, paste the secret, and configure MongoDB:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/MoodBite
JWT_SECRET=PASTE_YOUR_GENERATED_SECRET_HERE
CLIENT_ORIGIN=http://localhost:5173
```

With Atlas, create a database user, allow your current IP under Network Access, then copy your connection URI from Atlas and replace `<password>` with your URL-encoded DB user password. Put the database name MoodBite after the hostname and before the query string. Never commit your .env file or make your Atlas database public.

```bash
npm run dev
```

Expected output: MoodBite API running at http://localhost:5000. Startup seeds 12 recipes automatically. Open http://localhost:5000/api/health. It should return status ok and database connected.

## 2. Start the frontend
Open a second terminal at the project root (not inside backend):

```bash
cd frontend
npm install
npm run dev -- --strictPort
```

Open http://localhost:5173. If port 5173 is occupied, close the other app or change both frontend port and backend CLIENT_ORIGIN. The frontend defaults to http://localhost:5000/api; optionally copy frontend/.env.example to frontend/.env to customize it. Restart after changing environment files.

## 3. Demo checklist
1. Open Explore and check all recipes.
2. Click Happy, Stressed, etc. and check matching dishes.
3. Search for "paneer" or select Vegetarian. Search uses whole MongoDB text-search terms, not arbitrary substrings.
4. Open Recipe to read ingredients and instructions.
5. Register with an email and password (8+ characters).
6. Add a recipe to cart, change quantity and place a demo order.
7. Open Orders and verify it appears. Log out and log in with the same account to retrieve past orders.
8. In Compass connect to the same MongoDB URI and open the MoodBite database; the collections are users, recipes and orders.

## API reference
| Method | Route | Description |
|---|---|---|
| GET | /api/health | Server and DB status |
| GET | /api/moods | Mood category list |
| GET | /api/recipes?mood=Happy&search=paneer&diet=Vegetarian | Filtered recipes |
| GET | /api/recipes/:id | Single recipe |
| POST | /api/auth/register | JSON {name,email,password} |
| POST | /api/auth/login | JSON {email,password} |
| POST | /api/orders | Bearer token; JSON {"items":[{"recipeId":"<MongoDB recipe ID>","quantity":1}]} |
| GET | /api/orders | Bearer token; user's order history |

Login/register returns a token and public user details. In Postman, select Authorization → Bearer Token and paste the token for protected routes. Use a returned recipe _id for orders.

## Architecture
Browser React UI → fetch REST API → Express routes → Mongoose → MongoDB
- backend/server.js: schema definitions, auth middleware, routes and startup
- backend/recipes.js: sample recipes and mood mappings
- frontend/src/main.jsx: components and state
- frontend/src/api.js: API requests
- frontend/src/style.css: responsive design

Indexes are created for unique emails, recipe slugs, recipe moods, text search and per-user order history. Passwords are not returned by the API. JWTs are kept in React memory (reload requires signing in again). For production, add HTTPS, stronger operational controls, persistent session design, automated integration tests, and deployment configuration.

## Common problems
- MongoDB connection refused: start MongoDB Community Server, or set a valid Atlas URI.
- Atlas connection timing out: verify URI, credentials, internet connection and allowlisted current IP.
- Invalid JWT_SECRET: replace the example value with a generated one.
- Failed to fetch: make sure backend and frontend are running and that port and origin match.
- No recipes loaded: verify backend /api/health and /api/recipes.
- Module not found: run npm install in that specific folder.
