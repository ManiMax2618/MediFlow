import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import patientRoutes from "./routes/patientRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import managementRoutes from "./routes/managementRoutes.js";

import billingRoutes from "./routes/billingRoutes.js";
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js";
import patientMedicalRecordRoutes from "./routes/patientMedicalRecordRoutes.js";
import doctorNotificationRoutes from "./routes/doctorNotificationRoutes.js";

// =====================================================
// Management Notification Routes
// =====================================================

import managementNotificationRoutes from "./routes/managementNotificationRoutes.js";

dotenv.config();

connectDB();

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin
      // such as Postman/server-to-server requests
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("Not allowed by CORS")
      );
    },
    credentials: true,
  })
);


app.use(express.json());

// =====================================================
// Patient Routes
// =====================================================

app.use(
  "/api/patients",
  patientRoutes
);

// =====================================================
// Appointment Routes
// =====================================================

app.use(
  "/api/appointments",
  appointmentRoutes
);

// =====================================================
// Billing Routes
// =====================================================

app.use(
  "/api/billing",
  billingRoutes
);

// =====================================================
// Medical Records Routes
// =====================================================

app.use(
  "/api/medical-records",
  medicalRecordRoutes
);

// =====================================================
// Patient Medical Record Routes
// =====================================================

app.use(
  "/api/patient-medical-records",
  patientMedicalRecordRoutes
);

// =====================================================
// Doctor Routes
// =====================================================

app.use(
  "/api/doctors",
  doctorRoutes
);

// =====================================================
// Doctor Notification Routes
// =====================================================

app.use(
  "/api/doctor-notifications",
  doctorNotificationRoutes
);

// =====================================================
// Management Routes
// =====================================================

app.use(
  "/api/management",
  managementRoutes
);

// =====================================================
// Management Notification Routes
// =====================================================

app.use(
  "/api/management-notifications",
  managementNotificationRoutes
);

// =====================================================
// Health Check
// =====================================================

app.get(
  "/api/health",
  (req, res) => {
    res.json({
      success: true,
      message:
        "MediFlow API is running",
    });
  }
);

// =====================================================
// Start Server
// =====================================================

const PORT = process.env.PORT;

app.listen(
  PORT,
  () => {
    console.log(
      `MediFlow server is running on port ${PORT}`
    );
  }
);