# SecureAuth

A production-ready full stack MERN authentication module that demonstrates industry-level engineering practices suitable for a software developer portfolio.

## 🌟 Project Overview

SecureAuth provides a robust, scalable backend for user authentication coupled with a sleek, modern, and dynamic React frontend. This project showcases best practices in structuring applications, handling security threats, managing state, and designing premium user interfaces.

## ✨ Core Features

- **User Authentication:** Registration, Login, and Logout functionality.
- **JWT Security:** Access tokens attached via Axios interceptors.
- **Role-Based Authorization:** Protected routes for normal users and specific routes for Admins.
- **Premium UI:** Glassmorphism, dynamic micro-animations, and a responsive modern dark theme using Tailwind CSS.
- **Profile Management:** Users can view and update their profile details.
- **Admin Dashboard:** Admins can view all users, update their roles, or delete users.

## 🛠️ Technology Stack

**Frontend:**
- React.js (Vite)
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React (Icons)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Token (JWT)
- bcryptjs (Password Hashing)

**Security Measures:**
- `helmet`: Sets various HTTP headers for security.
- `cors`: Protects against cross-origin sharing vulnerabilities.
- `express-rate-limit`: Prevents brute-force attacks.
- `express-validator`: Ensures input sanitization and verification.
- Password hashing and robust access control.

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally or a MongoDB Atlas URI

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/SecureAuth.git
cd SecureAuth
```

### 2. Backend Setup
```bash
cd server
npm install
```
- Copy `.env.example` to `.env` and configure your credentials:
```bash
cp .env.example .env
```
- Start the server (Dev Mode):
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

## 📡 API Endpoints

### Auth (`/api/auth`)
- `POST /register`: Register a new user
- `POST /login`: Authenticate and get JWT
- `GET /me`: Get current logged-in user details
- `GET /logout`: Logout user

### Users (`/api/users`)
- `PUT /profile`: Update profile info
- `DELETE /account`: Delete own account

### Admin (`/api/admin`)
- `GET /users`: Get all users
- `PUT /users/:id/role`: Change user role
- `DELETE /users/:id`: Delete user

## 📸 Screenshots

*(Add screenshots of your Dashboard, Login, and Admin Panel here)*

---
Developed with clean architecture and modern aesthetic principles.
