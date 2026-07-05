# PokeMERN Dashboard

A full-stack web application for viewing, searching, sorting, and managing Pokémon data. The project seeds initial data from the public PokéAPI, stores it in a cloud-hosted MongoDB Atlas database, and serves it through an Express backend API linked to a premium dark-themed frontend dashboard.

## Tech Stack
- **Backend**: Node.js, Express
- **Database**: MongoDB Atlas, Mongoose
- **Security & Validation**: JWT (JSON Web Tokens), bcryptjs, Joi, helmet, cors
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (Fetch API)

## Prerequisites
- Node.js (v18 or higher recommended)
- A MongoDB Atlas database cluster URI

## Setup Instructions

1. **Clone the Repository** and navigate to the project directory.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (or update the existing one) with the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/poke?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_key_here
   ```

4. **Seed the Database**:
   Run the seeding script to fetch the first 151 Pokémon from PokéAPI and cache them into your MongoDB Atlas cluster:
   ```bash
   npm run seed
   ```

5. **Start the Application**:
   - For production / standard execution:
     ```bash
     npm start
     ```
   - For development auto-reload mode:
     ```bash
     npm run dev
     ```

6. **Open the Dashboard**:
   Open your browser and navigate to `http://localhost:5000` to interact with the visual interface.

## Project Structure
```
pokemern/
├── public/                 # Static frontend dashboard
│   ├── index.html          # Dashboard HTML structure
│   ├── index.css           # Premium dark-theme layout styling
│   └── app.js              # Dashboard client-side fetching logic
├── scripts/
│   └── seed.js             # PokéAPI bulk-seeding automation script
├── src/
│   ├── config/
│   │   └── db.js           # Database Mongoose setup
│   ├── middleware/
│   │   ├── auth.js         # JWT auth middleware
│   │   └── validate.js     # Request payload validation middleware
│   ├── models/
│   │   ├── Pokemon.js      # Pokémon schema
│   │   └── User.js         # Trainer User schema
│   ├── routes/
│   │   ├── auth.js         # Auth routes (/register, /login)
│   │   └── pokemon.js      # Pokémon CRUD routes
│   └── utils/
│       └── validation.js   # Joi schemas definitions
├── .env                    # System configurations (ignored by git)
├── .gitignore              # Files excluded from git
├── package.json            # Node project configuration
└── server.js               # Entrypoint file
```
