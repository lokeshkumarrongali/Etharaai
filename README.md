# Team Task Manager

A full-stack, production-ready web application built with the **MERN** stack (MongoDB, Express, React, Node.js) and integrated with **Firebase Authentication**. This platform provides a dual-profile environment for seamless team collaboration and strict role-based project management.

## 🚀 Key Features

- **Dual-Profile System (RBAC):**
  - **Admin Profile:** Create projects, manage team members, and view cross-project analytics.
  - **Member Profile:** A distraction-free environment focused solely on viewing and updating assigned tasks.
- **Collaborative Task Management:** Assign tasks to multiple team members using a dynamic multi-select interface.
- **Real-Time Authentication:** Secure login, registration, and session management powered by Firebase Auth.
- **Responsive Dashboard:** Track "Total Tasks," "Pending," "Completed," and "Overdue" metrics with dynamic progress indicators.
- **Security & Integrity:** Robust backend validation ensuring only assigned members or admins can modify task statuses.

## 🛠️ Technology Stack

- **Frontend:** React.js, Tailwind CSS, Axios, React Router, Firebase SDK.
- **Backend:** Node.js, Express.js, Mongoose, Firebase Admin SDK.
- **Database:** MongoDB Atlas.
- **Deployment:** Railway (CI/CD).

---

## 💻 Getting Started (Local Development)

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas Account
- Firebase Project

### 2. Environment Variables
Create a `.env` file in both the `frontend` and `backend` directories.

**`backend/.env`**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/?appName=Cluster0
```
*(Note: For full production user-management, add your FIREBASE_CONFIG JSON here. Otherwise, the backend safely falls back to verifying tokens using just your Project ID).*

**`frontend/.env`**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 3. Installation & Running

1. **Install Dependencies:**
   ```bash
   # Open terminal in root directory
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Start the Backend:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start the Frontend:**
   ```bash
   # In a new terminal window
   cd frontend
   npm start
   ```

The application will be running at `http://localhost:3000`.

---

## ☁️ Deployment (Railway)

This application is configured as a Monorepo and optimized for deployment on [Railway.app](https://railway.app/).

1. **Push to GitHub:** Commit both your frontend and backend to a single repository.
2. **Deploy Backend:**
   - Create a new service on Railway connected to your repository.
   - Set the **Root Directory** to `/backend`.
   - Add your `MONGO_URI` and `PORT=8080` variables.
   - Set the Public Networking port to match (`8080`).
3. **Deploy Frontend:**
   - Create a second service from the *same* repository.
   - Set the **Root Directory** to `/frontend`.
   - Add your `REACT_APP_API_URL` variable pointing to the newly generated backend domain (e.g., `https://your-backend.up.railway.app/api`).
   - Add all `REACT_APP_FIREBASE_*` variables.
4. **Finalize:** Wait for builds to pass, and your application is live!

---
*Developed by Lokesh Kumar Rongali*
