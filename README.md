# Shutter Studio Arcade 🎭

A professional, high-performance interactive sentiment heatmap system for live events.

## 🚀 Quick Start

1. **Install Dependencies**:
   ```bash
   npm run install:all
   ```

2. **Run Development Mode**:
   ```bash
   npm run dev
   ```
   *This will automatically clear port 3001 and start both frontend and backend.*

---

## ☁️ Firebase Persistence Setup

The system works perfectly without Firebase (in-memory mode), but to save session history and vote data, follow these steps:

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project (or use an existing one).
3. Go to **Project Settings** > **Service Accounts**.
4. Click **Generate New Private Key**.
5. Open the downloaded `.json` file and copy its entire content.
6. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=3001
   FIREBASE_SERVICE_ACCOUNT={"type": "service_account", ...}
   ```
   *(Paste the JSON content as a single line).*

---

## 📱 Routes

- **Landing Page**: `http://localhost:5173/`
- **Voting App**: `http://localhost:5173/vote`
- **Stand Screen**: `http://localhost:5173/screen`
- **Admin Panel**: `http://localhost:5173/admin`
