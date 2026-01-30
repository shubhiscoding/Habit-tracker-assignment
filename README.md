# Habit Tracker

A full-stack mobile application for tracking daily habits with streak tracking and progress visualization.

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Node.js with Express
- **Database**: MongoDB Atlas
- **Authentication**: JWT

## Project Structure

```
habit-tracker/
├── apps/
│   ├── mobile/          # React Native Expo app
│   └── server/          # Express backend
├── .env                 # Environment variables
└── package.json         # Monorepo workspace config
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account (free tier works)
- Expo Go app on your phone (for testing)

### Setup

1. **Clone and install dependencies**
   ```bash
   cd habit-tracker
   npm install
   ```

2. **Configure MongoDB Atlas**
   - Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a database user
   - Get your connection string
   - Update `.env` with your connection string:
     ```
     MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/habit-tracker
     ```

3. **Update JWT Secret**
   - Change `JWT_SECRET` in `.env` to a secure random string

### Running the App

1. **Start the backend server**
   ```bash
   npm run server
   ```
   The server will start at `http://localhost:3000`

2. **Start the mobile app** (in a new terminal)
   ```bash
   npm run mobile
   ```
   This will open Expo DevTools. Scan the QR code with Expo Go.

### Connecting Mobile to Backend

For **Android Emulator**: The app is configured to connect to `10.0.2.2:3000`

For **Physical Device**: Update the API URL in `apps/mobile/src/services/api.ts`:
```typescript
const API_URL = 'http://YOUR_COMPUTER_IP:3000/api/v1';
```

## Features

- User authentication (signup/login)
- Create and manage habits
- Daily completion tracking
- Streak tracking
- Progress overview

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user

### Habits
- `POST /api/v1/habits` - Create habit
- `GET /api/v1/habits` - Get all habits
- `GET /api/v1/habits/:id` - Get habit details
- `DELETE /api/v1/habits/:id` - Delete habit
- `POST /api/v1/habits/:id/complete` - Mark habit complete
- `DELETE /api/v1/habits/:id/complete` - Unmark habit

### Stats
- `GET /api/v1/stats/today` - Get today's status
- `GET /api/v1/stats/overview` - Get progress overview
