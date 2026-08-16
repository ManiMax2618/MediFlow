# MediFlow 🏥

MediFlow is a full-stack Hospital Management System designed to simplify and manage core hospital operations through a single web application.

It provides separate experiences for patients, doctors, and management, with features for appointments, medical records, billing, notifications, and hospital administration.

## 🚀 Live Demo

**Frontend:**  
https://medi-flow-puce.vercel.app

**Backend API:**  
https://mediflow-1ltg.onrender.com

**API Health Check:**  
https://mediflow-1ltg.onrender.com/api/health

---

## ✨ Features

### 👨‍💼 Management Portal

- Management login
- Management dashboard
- Hospital overview
- Patient statistics
- Doctor statistics
- Appointment statistics
- Add and manage doctors
- Management notifications
- Hospital administration

### 👨‍⚕️ Doctor Portal

- Doctor login
- Doctor dashboard
- Appointment management
- Patient information
- Medical records
- Doctor notifications
- Patient-related activities

### 🧑‍⚕️ Patient Portal

- Patient registration
- Patient login
- Patient dashboard
- Appointment booking
- Appointment tracking
- Medical records
- Billing information
- Patient-specific information

### 📅 Appointment Management

- Create appointments
- Manage appointments
- Track appointment status
- Patient and doctor association

### 🩺 Medical Records

- Create medical records
- View medical records
- Doctor-specific records
- Patient medical record access

### 💳 Billing

- Billing management
- Patient billing information
- Billing records

### 🔔 Notifications

- Doctor notifications
- Management notifications
- Notification tracking

---

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- React Router
- Axios
- Tailwind CSS
- React Hook Form
- React Hot Toast
- React Icons

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- CORS
- dotenv
- bcrypt

### Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB

---

## 📁 Project Structure

```text
MediFlow/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── ...
│   ├── public/
│   ├── vercel.json
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── demoCredentials.txt
└── README.md
