import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import Patient from "./models/Patient.js";
import Doctor from "./models/Doctor.js";
import Appointment from "./models/Appointment.js";
import MedicalRecord from "./models/MedicalRecord.js";
import Billing from "./models/Billing.js";
import Notification from "./models/Notification.js";
import ManagementUser from "./models/ManagementUser.js";

dotenv.config();

// =====================================================
// MediFlow Showcase Data Seeder
// =====================================================
// IMPORTANT:
// - Preserves ALL ManagementUser/Admin accounts.
// - Removes existing Patient, Doctor, Appointment,
//   MedicalRecord, Billing and Notification data.
// - Seeds fresh Indian showcase data.
//
// Run only when you intentionally want a clean showcase DB.
// Required safety flag:
//   SEED_SHOWCASE_CONFIRM=YES node seedShowcaseData.js
// =====================================================

const CONFIRMATION = "YES";

if (process.env.SEED_SHOWCASE_CONFIRM !== CONFIRMATION) {
  console.error("\nShowcase data reset was NOT started.");
  console.error(
    "This script deletes existing patients, doctors, appointments, medical records, billing and notifications."
  );
  console.error(
    "It preserves ManagementUser/Admin accounts."
  );
  console.error(
    "Run with: SEED_SHOWCASE_CONFIRM=YES node seedShowcaseData.js\n"
  );
  process.exit(1);
}

const doctorData = [
  {
    name: "Dr. Arjun Reddy",
    email: "arjun.reddy@mediflow.demo",
    phone: "9876501001",
    specialization: "General Medicine",
    department: "General Medicine",
    experience: 11,
    qualification: "MBBS, MD (General Medicine)",
    availableDays: ["Monday", "Tuesday", "Thursday", "Friday"],
    availableTime: "09:00 AM - 01:00 PM",
  },
  {
    name: "Dr. Priya Sharma",
    email: "priya.sharma@mediflow.demo",
    phone: "9876501002",
    specialization: "Cardiology",
    department: "Cardiology",
    experience: 14,
    qualification: "MBBS, MD, DM (Cardiology)",
    availableDays: ["Monday", "Wednesday", "Friday", "Saturday"],
    availableTime: "10:00 AM - 02:00 PM",
  },
  {
    name: "Dr. Rahul Verma",
    email: "rahul.verma@mediflow.demo",
    phone: "9876501003",
    specialization: "Neurology",
    department: "Neurology",
    experience: 12,
    qualification: "MBBS, MD, DM (Neurology)",
    availableDays: ["Tuesday", "Wednesday", "Friday"],
    availableTime: "09:30 AM - 01:30 PM",
  },
  {
    name: "Dr. Suresh Kumar",
    email: "suresh.kumar@mediflow.demo",
    phone: "9876501004",
    specialization: "Orthopedics",
    department: "Orthopedics",
    experience: 15,
    qualification: "MBBS, MS (Orthopedics)",
    availableDays: ["Monday", "Tuesday", "Thursday", "Saturday"],
    availableTime: "11:00 AM - 03:00 PM",
  },
  {
    name: "Dr. Ananya Rao",
    email: "ananya.rao@mediflow.demo",
    phone: "9876501005",
    specialization: "Pediatrics",
    department: "Pediatrics",
    experience: 9,
    qualification: "MBBS, MD (Pediatrics)",
    availableDays: ["Monday", "Wednesday", "Thursday", "Saturday"],
    availableTime: "09:00 AM - 12:30 PM",
  },
  {
    name: "Dr. Sneha Patel",
    email: "sneha.patel@mediflow.demo",
    phone: "9876501006",
    specialization: "Dermatology",
    department: "Dermatology",
    experience: 8,
    qualification: "MBBS, MD (Dermatology)",
    availableDays: ["Tuesday", "Thursday", "Friday", "Saturday"],
    availableTime: "10:30 AM - 02:30 PM",
  },
  {
    name: "Dr. Kavya Nair",
    email: "kavya.nair@mediflow.demo",
    phone: "9876501007",
    specialization: "Gynecology",
    department: "Gynecology",
    experience: 13,
    qualification: "MBBS, MS (OBG), DNB",
    availableDays: ["Monday", "Tuesday", "Thursday", "Friday"],
    availableTime: "09:30 AM - 01:00 PM",
  },
  {
    name: "Dr. Vikram Singh",
    email: "vikram.singh@mediflow.demo",
    phone: "9876501008",
    specialization: "ENT",
    department: "ENT",
    experience: 10,
    qualification: "MBBS, MS (ENT)",
    availableDays: ["Monday", "Wednesday", "Friday", "Saturday"],
    availableTime: "10:00 AM - 01:30 PM",
  },
  {
    name: "Dr. Meera Iyer",
    email: "meera.iyer@mediflow.demo",
    phone: "9876501009",
    specialization: "Ophthalmology",
    department: "Ophthalmology",
    experience: 12,
    qualification: "MBBS, MS (Ophthalmology)",
    availableDays: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
    availableTime: "09:30 AM - 12:30 PM",
  },
  {
    name: "Dr. Aditya Menon",
    email: "aditya.menon@mediflow.demo",
    phone: "9876501010",
    specialization: "Psychiatry",
    department: "Psychiatry",
    experience: 10,
    qualification: "MBBS, MD (Psychiatry)",
    availableDays: ["Monday", "Tuesday", "Thursday", "Friday"],
    availableTime: "02:00 PM - 05:00 PM",
  },
  {
    name: "Dr. Rohan Gupta",
    email: "rohan.gupta@mediflow.demo",
    phone: "9876501011",
    specialization: "Urology",
    department: "Urology",
    experience: 14,
    qualification: "MBBS, MS, MCh (Urology)",
    availableDays: ["Monday", "Wednesday", "Friday"],
    availableTime: "11:00 AM - 02:00 PM",
  },
  {
    name: "Dr. Neha Joshi",
    email: "neha.joshi@mediflow.demo",
    phone: "9876501012",
    specialization: "Gastroenterology",
    department: "Gastroenterology",
    experience: 11,
    qualification: "MBBS, MD, DM (Gastroenterology)",
    availableDays: ["Tuesday", "Thursday", "Friday", "Saturday"],
    availableTime: "09:00 AM - 12:00 PM",
  },
  {
    name: "Dr. Karthik Rao",
    email: "karthik.rao@mediflow.demo",
    phone: "9876501013",
    specialization: "Pulmonology",
    department: "Pulmonology",
    experience: 9,
    qualification: "MBBS, MD, DM (Pulmonology)",
    availableDays: ["Monday", "Wednesday", "Thursday", "Saturday"],
    availableTime: "10:00 AM - 01:00 PM",
  },
  {
    name: "Dr. Divya Reddy",
    email: "divya.reddy@mediflow.demo",
    phone: "9876501014",
    specialization: "Endocrinology",
    department: "Endocrinology",
    experience: 10,
    qualification: "MBBS, MD, DM (Endocrinology)",
    availableDays: ["Tuesday", "Wednesday", "Friday", "Saturday"],
    availableTime: "09:30 AM - 12:30 PM",
  },
];

const patientData = [
  ["Aarav Sharma", "aarav.sharma@mediflow.demo", "9876511001", "1995-04-12", "Male", "12, Jubilee Hills, Hyderabad", "B+"],
  ["Ananya Reddy", "ananya.reddy@mediflow.demo", "9876511002", "1998-08-24", "Female", "24, Madhapur, Hyderabad", "O+"],
  ["Rahul Kumar", "rahul.kumar@mediflow.demo", "9876511003", "1989-01-18", "Male", "18, Banjara Hills, Hyderabad", "A+"],
  ["Sneha Rao", "sneha.rao@mediflow.demo", "9876511004", "1993-11-06", "Female", "7, Kondapur, Hyderabad", "AB+"],
  ["Vikram Patel", "vikram.patel@mediflow.demo", "9876511005", "1985-06-29", "Male", "31, Gachibowli, Hyderabad", "O-"],
  ["Priya Nair", "priya.nair@mediflow.demo", "9876511006", "1991-02-14", "Female", "15, Kukatpally, Hyderabad", "A-"],
  ["Kiran Reddy", "kiran.reddy@mediflow.demo", "9876511007", "1978-09-21", "Male", "42, Secunderabad, Hyderabad", "B+"],
  ["Pooja Singh", "pooja.singh@mediflow.demo", "9876511008", "2000-03-17", "Female", "9, Begumpet, Hyderabad", "O+"],
  ["Aditya Verma", "aditya.verma@mediflow.demo", "9876511009", "1996-12-03", "Male", "21, Manikonda, Hyderabad", "A+"],
  ["Lakshmi Devi", "lakshmi.devi@mediflow.demo", "9876511010", "1972-05-26", "Female", "6, Dilsukhnagar, Hyderabad", "B-"],
  ["Rohit Mehta", "rohit.mehta@mediflow.demo", "9876511011", "1987-10-11", "Male", "28, Himayatnagar, Hyderabad", "AB+"],
  ["Kavya Iyer", "kavya.iyer@mediflow.demo", "9876511012", "1999-07-08", "Female", "11, Ameerpet, Hyderabad", "O+"],
  ["Sandeep Kumar", "sandeep.kumar@mediflow.demo", "9876511013", "1982-02-27", "Male", "34, Miyapur, Hyderabad", "A+"],
  ["Nisha Gupta", "nisha.gupta@mediflow.demo", "9876511014", "1994-10-19", "Female", "19, Hitech City, Hyderabad", "B+"],
  ["Arjun Rao", "arjun.rao@mediflow.demo", "9876511015", "2001-01-30", "Male", "5, Nallagandla, Hyderabad", "O+"],
];

const appointmentTemplates = [
  { patient: 0, doctor: 1, offset: -18, time: "10:00 AM", reason: "Routine cardiac consultation", status: "Completed" },
  { patient: 1, doctor: 4, offset: -12, time: "11:00 AM", reason: "Child wellness consultation", status: "Completed" },
  { patient: 2, doctor: 3, offset: -8, time: "12:00 PM", reason: "Knee pain assessment", status: "Completed" },
  { patient: 3, doctor: 5, offset: -5, time: "10:30 AM", reason: "Skin allergy consultation", status: "Completed" },
  { patient: 4, doctor: 11, offset: -3, time: "09:30 AM", reason: "Digestive health consultation", status: "Completed" },
  { patient: 5, doctor: 6, offset: 1, time: "11:00 AM", reason: "Women's health consultation", status: "Confirmed" },
  { patient: 6, doctor: 2, offset: 2, time: "10:00 AM", reason: "Headache and dizziness evaluation", status: "Confirmed" },
  { patient: 7, doctor: 7, offset: 3, time: "02:00 PM", reason: "ENT consultation", status: "Pending" },
  { patient: 8, doctor: 8, offset: 4, time: "09:30 AM", reason: "Vision check-up", status: "Confirmed" },
  { patient: 9, doctor: 0, offset: 5, time: "10:00 AM", reason: "Diabetes follow-up", status: "Pending" },
  { patient: 10, doctor: 10, offset: 6, time: "11:30 AM", reason: "Urology consultation", status: "Confirmed" },
  { patient: 11, doctor: 9, offset: 7, time: "03:00 PM", reason: "Stress and sleep consultation", status: "Pending" },
  { patient: 12, doctor: 12, offset: 8, time: "10:30 AM", reason: "Breathing difficulty evaluation", status: "Confirmed" },
  { patient: 13, doctor: 13, offset: 9, time: "09:30 AM", reason: "Hormone and thyroid consultation", status: "Pending" },
  { patient: 14, doctor: 0, offset: 10, time: "11:00 AM", reason: "General health check-up", status: "Pending" },
];

const addDays = (days) => {
  const date = new Date();
  date.setHours(10, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
};

const main = async () => {
  try {
    await connectDB();

    console.log("\nConnected to MongoDB.");

    const managementCount = await ManagementUser.countDocuments();
    console.log(`Management accounts preserved: ${managementCount}`);

    // =================================================
    // Clean showcase-related data only
    // =================================================

    await Notification.deleteMany({});
    await Billing.deleteMany({});
    await MedicalRecord.deleteMany({});
    await Appointment.deleteMany({});
    await Patient.deleteMany({});
    await Doctor.deleteMany({});

    console.log("Existing patient/doctor-related data cleared.");
    console.log("ManagementUser collection was NOT modified.");

    // =================================================
    // Ensure Dedicated Demo Management Account
    // =================================================

    // This account is added only for recruiters/showcase users.
    // Existing Management/Admin accounts remain untouched.
    const demoManagementEmail =
      "admin.demo@mediflow.demo";
    const demoManagementPassword =
      "Admin@123";

    const hashedDemoManagementPassword =
      await bcrypt.hash(
        demoManagementPassword,
        10
      );

    await ManagementUser.findOneAndUpdate(
      {
        email: demoManagementEmail,
      },
      {
        name: "MediFlow Demo Admin",
        email: demoManagementEmail,
        password: hashedDemoManagementPassword,
        role: "Admin",
        status: "Active",
        notificationPreferences: {
          appointments: true,
          patients: true,
          doctors: true,
          billing: true,
          medicalRecords: true,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      }
    );

    console.log(
      "Dedicated demo Management/Admin account ready."
    );

    // =================================================
    // Create Doctors
    // =================================================

    const doctorPassword = await bcrypt.hash("Doctor@123", 10);

    const doctors = await Doctor.insertMany(
      doctorData.map((doctor) => ({
        ...doctor,
        password: doctorPassword,
        status: "Active",
      }))
    );

    // =================================================
    // Create Patients
    // =================================================

    const patientPassword = await bcrypt.hash("Patient@123", 10);

    const patients = await Patient.insertMany(
      patientData.map(
        ([fullName, email, phone, dateOfBirth, gender, address, bloodGroup]) => ({
          fullName,
          email,
          password: patientPassword,
          phone,
          dateOfBirth: new Date(dateOfBirth),
          gender,
          address,
          bloodGroup,
        })
      )
    );

    // =================================================
    // Create Appointments
    // =================================================

    const appointments = await Appointment.insertMany(
      appointmentTemplates.map((item) => ({
        patient: patients[item.patient]._id,
        department: doctors[item.doctor].department,
        doctor: doctors[item.doctor].name,
        date: addDays(item.offset),
        time: item.time,
        reason: item.reason,
        status: item.status,
      }))
    );

    // =================================================
    // Create Medical Records for completed appointments
    // =================================================

    const completed = appointmentTemplates
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.status === "Completed");

    const recordPayloads = [
      {
        symptoms: "Chest discomfort after physical activity",
        diagnosis: "Stable angina; lifestyle modification advised",
        prescriptions: [
          { medicineName: "Atorvastatin", dosage: "20 mg", frequency: "Once daily", duration: "30 days", instructions: "Take after dinner" },
        ],
        labResults: [{ testName: "Lipid Profile", result: "LDL 118 mg/dL", normalRange: "Below 100 mg/dL", notes: "Follow-up recommended" }],
        notes: "Monitor blood pressure and maintain a heart-healthy diet.",
      },
      {
        symptoms: "Mild fever and reduced appetite",
        diagnosis: "Viral upper respiratory infection",
        prescriptions: [
          { medicineName: "Paracetamol", dosage: "500 mg", frequency: "As needed", duration: "3 days", instructions: "Take after food" },
        ],
        labResults: [],
        notes: "Hydration and rest advised.",
      },
      {
        symptoms: "Pain and stiffness in right knee",
        diagnosis: "Early osteoarthritis of right knee",
        prescriptions: [
          { medicineName: "Aceclofenac", dosage: "100 mg", frequency: "Twice daily", duration: "5 days", instructions: "Take after meals" },
        ],
        labResults: [{ testName: "Knee X-Ray", result: "Mild joint-space narrowing", normalRange: "No narrowing", notes: "Physiotherapy advised" }],
        notes: "Begin low-impact exercises and physiotherapy.",
      },
      {
        symptoms: "Itchy red patches on forearms",
        diagnosis: "Contact dermatitis",
        prescriptions: [
          { medicineName: "Cetirizine", dosage: "10 mg", frequency: "Once daily", duration: "7 days", instructions: "Take at night" },
        ],
        labResults: [],
        notes: "Avoid the suspected irritant and use prescribed topical care.",
      },
      {
        symptoms: "Acidity and intermittent abdominal discomfort",
        diagnosis: "Gastroesophageal reflux disease",
        prescriptions: [
          { medicineName: "Pantoprazole", dosage: "40 mg", frequency: "Once daily", duration: "14 days", instructions: "Take before breakfast" },
        ],
        labResults: [],
        notes: "Avoid late meals, spicy foods and excess caffeine.",
      },
    ];

    const records = await MedicalRecord.insertMany(
      completed.map(({ item }, index) => {
        const data = recordPayloads[index % recordPayloads.length];
        return {
          patient: patients[item.patient]._id,
          doctor: doctors[item.doctor]._id,
          recordType: "Consultation",
          symptoms: data.symptoms,
          diagnosis: data.diagnosis,
          prescriptions: data.prescriptions,
          labResults: data.labResults,
          notes: data.notes,
          recordDate: addDays(item.offset),
          status: "Active",
        };
      })
    );

    // =================================================
    // Create Billing Records
    // =================================================

    const billingData = [
      [0, "Cardiology Consultation", "Consultation and cardiac evaluation", 1800, 1800, "UPI", -17],
      [1, "Pediatric Consultation", "Child wellness consultation", 900, 900, "Card", -11],
      [2, "Orthopedic Consultation", "Orthopedic assessment and X-ray", 2200, 1200, "Cash", -7],
      [3, "Dermatology Consultation", "Skin consultation and treatment", 1200, 1200, "UPI", -4],
      [4, "Gastroenterology Consultation", "Consultation and diagnostic review", 2000, 0, "Other", -2],
      [5, "Gynecology Consultation", "Women's health consultation", 1500, 0, "UPI", 1],
      [8, "Ophthalmology Consultation", "Eye examination", 1300, 1300, "Card", 3],
      [9, "General Medicine Consultation", "Diabetes follow-up consultation", 1000, 0, "UPI", 4],
    ];

    const billings = await Promise.all(
      billingData.map(async ([patientIndex, service, description, amount, paidAmount, paymentMethod, dueOffset], index) => {
        const invoice = new Billing({
          invoiceNumber: `MF-2026-${String(index + 1).padStart(4, "0")}`,
          patient: patients[patientIndex]._id,
          service,
          description,
          amount,
          paidAmount,
          paymentMethod,
          invoiceDate: addDays(dueOffset - 2),
          dueDate: addDays(dueOffset),
          paidDate: paidAmount >= amount ? addDays(dueOffset - 1) : null,
        });
        await invoice.save();
        return invoice;
      })
    );

    // =================================================
    // Create Showcase Notifications
    // =================================================

    const managementUsers = await ManagementUser.find({
      status: "Active",
    }).select("_id notificationPreferences");

    const notificationDocs = [];

    // Patient notifications
    patients.slice(0, 8).forEach((patient, index) => {
      notificationDocs.push({
        patient: patient._id,
        title: index % 2 === 0 ? "Appointment Confirmed" : "Medical Record Updated",
        message:
          index % 2 === 0
            ? `Your appointment with ${doctors[index % doctors.length].name} has been confirmed.`
            : "A new medical record has been added to your account.",
        type: index % 2 === 0 ? "Appointment" : "Medical Record",
        relatedId: appointments[index]._id,
        isRead: index > 4,
      });
    });

    // Doctor notifications
    doctors.slice(0, 8).forEach((doctor, index) => {
      notificationDocs.push({
        doctor: doctor._id,
        title: index % 2 === 0 ? "New Appointment" : "Appointment Completed",
        message:
          index % 2 === 0
            ? `A new appointment has been scheduled with ${doctor.name}.`
            : "A scheduled patient consultation has been completed.",
        type: "Appointment",
        relatedId: appointments[index]._id,
        isRead: index > 4,
      });
    });

    // Management notifications, respecting existing preferences
    for (const user of managementUsers) {
      const preferences = user.notificationPreferences || {};

      if (preferences.appointments !== false) {
        notificationDocs.push({
          managementUser: user._id,
          title: "Appointment Confirmed",
          message: `${patients[5].fullName}'s appointment with ${doctors[6].name} has been confirmed.`,
          type: "Appointment",
          relatedId: appointments[5]._id,
          isRead: false,
        });
      }

      if (preferences.medicalRecords !== false) {
        notificationDocs.push({
          managementUser: user._id,
          title: "New Medical Record Created",
          message: `${doctors[1].name} has created a new medical record for ${patients[0].fullName}.`,
          type: "Medical Record",
          relatedId: records[0]?._id || null,
          isRead: false,
        });
      }

      if (preferences.billing !== false) {
        notificationDocs.push({
          managementUser: user._id,
          title: "New Invoice Created",
          message: `Invoice ${billings[0].invoiceNumber} has been created for ${patients[0].fullName} for ₹${billings[0].amount}.`,
          type: "Billing",
          relatedId: billings[0]?._id || null,
          isRead: true,
        });
      }
    }

    if (notificationDocs.length) {
      await Notification.insertMany(notificationDocs);
    }

    // =================================================
    // Summary
    // =================================================

    console.log("\n==============================================");
    console.log("MediFlow showcase data seeded successfully");
    console.log("==============================================");
    console.log(`Management accounts preserved : ${managementCount}`);
    console.log(`Doctors created               : ${doctors.length}`);
    console.log(`Patients created              : ${patients.length}`);
    console.log(`Appointments created          : ${appointments.length}`);
    console.log(`Medical records created       : ${records.length}`);
    console.log(`Billing records created       : ${billings.length}`);
    console.log(`Notifications created         : ${notificationDocs.length}`);
    console.log("\nDemo login credentials:");
    console.log("Management demo email : admin.demo@mediflow.demo");
    console.log("Management demo password: Admin@123");
    console.log("Doctor password        : Doctor@123");
    console.log("Patient password       : Patient@123");
    console.log("Existing Management/Admin credentials were preserved.");
    console.log("==============================================\n");
  } catch (error) {
    console.error("\nShowcase seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

await main();
