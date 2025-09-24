# MediSOS

MediSOS is a full-stack health-tech emergency alert application. It features a modern, responsive frontend built with React and Tailwind CSS, and a robust backend using Node.js and Express. The project is organized as a monorepo with separate folders for frontend, backend, and cloud functions.

## Features
- Emergency medical alert system
- User profile management
- Location tracking and mapping
- SMS and call notifications (Twilio integration)
- AI-powered features (Together.ai)
- Responsive, accessible UI
- Dark/Light theme support

## Project Structure
```
MediSOS1(final4)/
├── backend/         # Node.js/Express backend server
├── frontend/        # React + Tailwind CSS frontend
├── functions/       # Cloud functions (e.g., Firebase)
├── scripts/         # Utility scripts
├── src/             # Shared or legacy code
├── firestore.rules  # Firestore security rules
├── package.json     # Root dependencies (shared)
```

### Backend (`backend/`)
- Express server (`server.js`)
- Twilio integration for SMS/calls
- Together.ai for AI features
- REST API endpoints for profile/location
- Environment config in `api.env`

### Frontend (`frontend/`)
- React app with modern UI
- Tailwind CSS for styling
- Components for profile, SOS, recommendations, etc.
- Uses Firebase for authentication and data

### Functions (`functions/`)
- Cloud functions (e.g., for Firebase)

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn

## Installation & Running

### 1. Clone the repository
```bash
git clone https://github.com/manmeetsingh149/MediSOS_.git
cd MediSOS1(final4)
```

### 2. Install dependencies
#### Backend
```bash
cd backend
npm install
```
#### Frontend
```bash
cd ../frontend
npm install
```

### 3. Start the servers
#### Backend
```bash
cd backend
npm start
```
#### Frontend
```bash
cd ../frontend
npm start
```

- Backend runs on `http://localhost:5001`
- Frontend runs on `http://localhost:3000`

## Environment Variables
- Backend: Copy `api.env.example` to `api.env` and fill in your API keys (Twilio, Together.ai, etc.)
- Frontend: Configure Firebase and other environment variables as needed

## Deployment
- You can deploy the frontend to Vercel/Netlify and backend to any Node.js hosting (Heroku, Render, etc.)

## License
MIT

---

For more details, see the code in each folder and the existing `frontend/README.md`.
