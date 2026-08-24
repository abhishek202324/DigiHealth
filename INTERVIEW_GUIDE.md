# DigiHealth — Interview Preparation Guide & Project Cheat Sheet

> **Candidate / Developer:** Abhishek Kumar ([abhiprajapati906@gmail.com](mailto:abhiprajapati906@gmail.com))  
> **Project Name:** DigiHealth — Personal Digital Medical Record Management System  
> **Tech Stack:** React (Vite) + Pure Vanilla CSS + Node.js (Express.js) + SQLite / PostgreSQL (Supabase Compatible)

---

## 🎯 1. The 60-Second Elevator Pitch (Memorize this!)

> *"I built **DigiHealth**, a personal digital health record system. Currently, when patients visit different doctors or diagnostic labs, their prescriptions, blood tests, and medical records are scattered across paper documents or WhatsApp, and often get lost.
>
> DigiHealth gives every individual their own secure digital medical locker. The core concept is a **'Medical Visit Container'** — when a user visits a doctor, they log the doctor's name, diagnosis, symptoms, and attach their prescription in one step. They can also track health vitals (like Blood Pressure and Blood Sugar) with interactive trend graphs and generate **time-expiring, PIN-protected share links** so new doctors can review previous medical history securely."*

---

## 🏗️ 2. High-Level Architecture (3-Tier Architecture)

```
┌──────────────────────────────────────────────────────────┐
│                   FRONTEND (CLIENT TIER)                 │
│  - React 18 (Vite SPA)                                   │
│  - Pure Vanilla CSS (Clean Light Clinical Theme)         │
│  - Responsive Navigation & Interactive SVG Vitals Charts  │
└────────────────────────────┬─────────────────────────────┘
                             │ REST API (JSON / FormData)
                             ▼
┌──────────────────────────────────────────────────────────┐
│                   BACKEND (APPLICATION TIER)             │
│  - Node.js & Express.js REST API                         │
│  - JWT (JSON Web Tokens) Authentication                  │
│  - Multer for prescription image/PDF file uploads        │
│  - Time-limited token generator for doctor sharing       │
└────────────────────────────┬─────────────────────────────┘
                             │ SQL Queries (WAL mode)
                             ▼
┌──────────────────────────────────────────────────────────┐
│                   DATABASE (PERSISTENCE TIER)            │
│  - Development: SQLite (Fast, zero-config local engine)  │
│  - Cloud/Production: PostgreSQL / Supabase schema        │
└──────────────────────────────────────────────────────────┘
```

---

## 🗄️ 3. Core Database Tables & Relations

1. **`users`**:
   - Stores account credentials (`password_hash` with bcrypt), DOB, gender, **blood group**, **known drug allergies**, chronic conditions, and emergency contact details.
2. **`medical_visits`** (The Core Entity):
   - Stores `doctor_name`, `hospital_name`, `specialization`, `visit_date`, `reason`, `diagnosis`, `notes`, and `follow_up_date`.
   - Has a **One-to-Many** relationship with prescriptions and diagnostic reports.
3. **`prescriptions`**:
   - Stores `file_url` (path to prescription photo or PDF), `medicines_text` (dosage regimen), `prescription_date`, linked to `visit_id`.
4. **`medical_reports`**:
   - Stores categorized lab tests (*Blood Test, X-Ray, MRI, ECG, Ultrasound*), `lab_name`, `summary`, and `file_url`.
5. **`vitals`**:
   - Time-series log storing `vital_type` (*blood_pressure, pulse, weight, glucose, spo2*), `value_primary`, `value_secondary` (diastolic for BP), and `recorded_at`.
6. **`shared_links` & `shared_link_items`**:
   - Generates random nano-tokens (`expires_at`, optional `pin_code`, `views_count`) that link only to the specific records chosen by the patient.

---

## 💡 4. Top Technical Questions Interviewers Will Ask & How to Answer

### Q1: *"Why did you design Medical Visits as containers instead of storing files randomly?"*
> **Answer:** *"In the real world, a medical record is not just an isolated PDF. When you get sick, you see a doctor, get a clinical diagnosis, receive a prescription, and do lab tests. By treating the **Medical Visit** as the parent container, we link the doctor, the diagnosis, and the prescription files together chronologically. This makes it far more useful for doctors to understand the context of previous treatments."*

### Q2: *"How does the Doctor Sharing feature work securely?"*
> **Answer:** *"Instead of giving doctors full access or forcing them to create an account, DigiHealth uses a **tokenized temporary access pattern**. The patient selects specific visits or reports, chooses an expiration duration (e.g. 24 hours), and optionally sets a 4-digit PIN. The server generates a unique nano-token. When accessed, the backend verifies the expiration time and PIN, logs the view count, and sends only the selected items."*

### Q3: *"How is file upload handled?"*
> **Answer:** *"We use `multer` middleware on the Node.js backend. When a patient attaches a prescription photo or lab report, it validates the MIME type (allowing only JPEG, PNG, WEBP, and PDF up to 15MB) and saves it with a unique timestamped filename. The file URL is then stored in SQLite/PostgreSQL."*

### Q4: *"Why did you choose Pure Vanilla CSS instead of Tailwind?"*
> **Answer:** *"To demonstrate strong foundational frontend craftsmanship, full control over CSS variables, and clean, responsive layouts without dependency bloat. We created a modular design system (`variables.css`, `layout.css`, `base.css`) with an eye-friendly, soothing light clinical theme."*

### Q5: *"Is the database compatible with cloud deployment like Supabase?"*
> **Answer:** *"Yes. We built SQLite for zero-config local development, and wrote a matching `supabase_schema.sql` with PostgreSQL data types, foreign key cascades, and performance indexes so it can be deployed to Supabase with one click."*

---

## ⚡ 5. Quick Demo Flow to Show Interviewers

1. **Login Screen**: Clean login form with email & password.
2. **Dashboard**: Show the 4 summary metric cards, the upcoming appointment reminder, and latest vitals.
3. **Medical Visits**:
   - Click `+ Add Doctor Visit`.
   - Enter `Dr. Rajiv Sharma`, Reason: `Chest tightness`, Diagnosis: `Allergic Bronchitis`, and attach a prescription file.
   - Show how the visit card displays everything cleanly with 1-click document lightbox preview.
4. **Vitals Tracker**:
   - Switch between Blood Pressure, Heart Rate, Body Weight, and Blood Sugar.
   - Point out the interactive SVG trend chart showing normal vs elevated ranges over time.
5. **Doctor Share**:
   - Click `Generate Share Link`, choose 24-hour expiration, and click `Open Doctor Portal`.
   - Show the clean doctor-facing consultation portal.
6. **Emergency ID Card**:
   - Click `Emergency Card` to show instant allergy alert, blood group (O+), and printable emergency contact.
