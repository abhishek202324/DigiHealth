# 🏥 DigiHealth — Personal Digital Medical Record Management System

> **Designed & Developed by:** Abhishek Kumar ([abhiprajapati906@gmail.com](mailto:abhiprajapati906@gmail.com))  
> **Copyright &copy; 2026 Abhishek Kumar. All rights reserved.**

---

## 🌟 About DigiHealth

**DigiHealth** is a patient-centric, secure web application where individuals can independently store, organize, track, and share their medical history. Instead of dealing with lost paper prescriptions, scattered diagnostic test PDFs across WhatsApp, and forgotten previous treatments, DigiHealth centralizes everything in one digital health vault.

---

## ✨ Key Features

- 🩺 **Doctor Visits & Prescriptions (1-Step Flow)**: Log doctor visits, symptoms, diagnoses, and attach prescription photos or PDFs directly in one form.
- 🧪 **Diagnostic Lab Reports**: Categorized archive for Blood Tests, X-Rays, MRI/CT Scans, ECGs, and Ultrasounds.
- ❤️ **Health Vitals Tracker**: Monitor Blood Pressure, Heart Rate, Weight, and Blood Sugar with interactive SVG historical trend graphs.
- 📅 **Medical History Timeline**: Chronological stream of all medical events.
- 🔗 **Doctor Share**: Generate secure, time-expiring temporary links (e.g. 24 hours) with optional 4-digit PIN protection for doctor review without login.
- 🪪 **Emergency Medical ID**: Printable emergency card showing Blood Group (O+), Critical Drug Allergies, and Emergency Contacts.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Pure Vanilla CSS (Light Clinical Theme, Zero Tailwind), Lucide Icons
- **Backend**: Node.js, Express.js, JWT Authentication, Multer file storage
- **Database**: Dual-engine support:
  - **SQLite** (`better-sqlite3`) for fast, zero-config local development
  - **PostgreSQL / Supabase** schema (`server/database/supabase_schema.sql`) for cloud hosting

---

## 🚀 Getting Started

### 1. Clone & Setup Backend
```bash
cd server
npm install
npm start
# Server runs on http://localhost:5005
```

### 2. Setup Frontend Client
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:5174
```

### 🔑 Test Account
- **Email:** `abhiprajapati906@gmail.com`
- **Password:** `demo123`

---

## 📖 Interview & Project Guide
For architecture breakdowns, database relationships, and interview questions, check out [`INTERVIEW_GUIDE.md`](./INTERVIEW_GUIDE.md).
