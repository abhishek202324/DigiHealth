import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const samplesDir = path.resolve(__dirname, '../uploads/samples');

if (!fs.existsSync(samplesDir)) {
  fs.mkdirSync(samplesDir, { recursive: true });
}

function createSampleSVG(filename, title, subtitle, details, badge) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1100" viewBox="0 0 800 1100">
  <defs>
    <linearGradient id="gradHeader" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f766e" />
      <stop offset="100%" stop-color="#0e7490" />
    </linearGradient>
    <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.08" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="1100" fill="#ffffff" />
  
  <!-- Outer border -->
  <rect x="20" y="20" width="760" height="1060" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />

  <!-- Top Header Banner -->
  <path d="M 20 32 Q 20 20 32 20 L 768 20 Q 780 20 780 32 L 780 130 L 20 130 Z" fill="url(#gradHeader)" />

  <!-- Medical Cross Icon -->
  <g transform="translate(50, 45)">
    <circle cx="25" cy="25" r="24" fill="#ffffff" />
    <rect x="21" y="13" width="8" height="24" rx="2" fill="#0f766e" />
    <rect x="13" y="21" width="24" height="8" rx="2" fill="#0f766e" />
  </g>

  <!-- Clinic / Header Text -->
  <text x="120" y="62" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="24" font-weight="700" fill="#ffffff">MEDIVAULT CLINICAL NETWORK</text>
  <text x="120" y="88" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="#ccfbf1">${subtitle}</text>

  <!-- Type Badge -->
  <rect x="620" y="55" width="130" height="34" rx="17" fill="#ffffff" />
  <text x="685" y="77" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#0f766e" text-anchor="middle">${badge}</text>

  <!-- Patient Info Banner -->
  <rect x="50" y="160" width="700" height="80" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
  <text x="70" y="192" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="#64748b">PATIENT NAME</text>
  <text x="70" y="216" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#1e293b">Abhishek Kumar</text>

  <text x="320" y="192" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="#64748b">AGE / GENDER</text>
  <text x="320" y="216" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#1e293b">27 Yrs / Male (O+)</text>

  <text x="540" y="192" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="#64748b">DOCUMENT DATE</text>
  <text x="540" y="216" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#1e293b">August 2026</text>

  <!-- Document Title -->
  <text x="50" y="285" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${title}</text>
  <line x1="50" y1="305" x2="750" y2="305" stroke="#cbd5e1" stroke-width="1.5" />

  <!-- Body Content -->
  <g transform="translate(50, 330)">
    ${details}
  </g>

  <!-- Security / Digital Verification Stamp -->
  <g transform="translate(520, 920)">
    <rect x="0" y="0" width="230" height="90" rx="8" fill="#f0fdfa" stroke="#0d9488" stroke-width="1.5" stroke-dasharray="4" />
    <text x="115" y="32" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#0f766e" text-anchor="middle">MEDIVAULT VERIFIED</text>
    <text x="115" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">Digitally Stored in Health Vault</text>
    <text x="115" y="74" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10" font-weight="600" fill="#0d9488" text-anchor="middle">Auth ID: MV-2026-906</text>
  </g>

  <!-- Footer -->
  <text x="50" y="1040" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="#94a3b8">MediVault - Personal Digital Medical Record Management System | Abhishek Kumar</text>
</svg>`;

  fs.writeFileSync(path.resolve(samplesDir, filename), svg);
}

// 1. Pulmonary Rx
createSampleSVG(
  'sample_rx_pulmonary.png',
  'Prescription: Pulmonary & Respiratory Management',
  'Apollo Multispeciality Hospital - Dept. of Pulmonology',
  `<text x="0" y="25" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">CHIEF COMPLAINTS &amp; CLINICAL DIAGNOSIS:</text>
   <text x="0" y="55" font-family="sans-serif" font-size="14" fill="#334155">• Dry nocturnal cough, chest tightness, allergic wheeze triggered by seasonal humidity.</text>
   <text x="0" y="80" font-family="sans-serif" font-size="14" fill="#334155">• Diagnosis: Allergic Bronchitis with mild bronchial hyper-reactivity.</text>
   
   <text x="0" y="135" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">Rx - PRESCRIBED MEDICATIONS &amp; REGIMEN:</text>

   <rect x="0" y="155" width="700" height="60" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
   <text x="20" y="185" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e293b">1. Budecort 200 DPI Inhaler</text>
   <text x="20" y="203" font-family="sans-serif" font-size="13" fill="#64748b">Dosage: 2 puffs twice daily (Morning &amp; Night after rinse) for 14 days</text>

   <rect x="0" y="225" width="700" height="60" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
   <text x="20" y="255" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e293b">2. Tab. Montair-LC (Montelukast 10mg + Levocetirizine 5mg)</text>
   <text x="20" y="273" font-family="sans-serif" font-size="13" fill="#64748b">Dosage: 1 tablet daily at bedtime for 15 days</text>

   <rect x="0" y="295" width="700" height="60" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
   <text x="20" y="325" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e293b">3. Tab. Levosulpiride 25mg</text>
   <text x="20" y="343" font-family="sans-serif" font-size="13" fill="#64748b">Dosage: 1 tablet SOS (as needed for reflux irritation)</text>

   <text x="0" y="400" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">SPECIAL ADVICE &amp; PRECAUTIONS:</text>
   <text x="0" y="430" font-family="sans-serif" font-size="14" fill="#334155">1. Steam inhalation with saline twice daily.</text>
   <text x="0" y="455" font-family="sans-serif" font-size="14" fill="#334155">2. Avoid chilled water, ice-creams, and direct exposure to indoor dust.</text>
   <text x="0" y="480" font-family="sans-serif" font-size="14" fill="#334155">3. Complete CBC and Total IgE blood test recommended.</text>`,
  'PRESCRIPTION'
);

// 2. General Rx
createSampleSVG(
  'sample_rx_general.png',
  'Prescription: Wellness & Vitamin Deficiency Plan',
  'Max Super Speciality Hospital - Internal Medicine',
  `<text x="0" y="25" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">CLINICAL OBSERVATION:</text>
   <text x="0" y="55" font-family="sans-serif" font-size="14" fill="#334155">• Mild lethargy, muscle soreness, serum Vitamin D3 level low (16.4 ng/mL).</text>
   
   <text x="0" y="115" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">Rx - MEDICATIONS:</text>

   <rect x="0" y="135" width="700" height="60" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
   <text x="20" y="165" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e293b">1. Calcirol 60K (Cholecalciferol Granules)</text>
   <text x="20" y="183" font-family="sans-serif" font-size="13" fill="#64748b">Dosage: 1 sachet in warm milk every Sunday for 8 weeks</text>

   <rect x="0" y="205" width="700" height="60" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
   <text x="20" y="235" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e293b">2. Becosules-Z Multivitamin</text>
   <text x="20" y="253" font-family="sans-serif" font-size="13" fill="#64748b">Dosage: 1 capsule daily after morning breakfast for 30 days</text>`,
  'PRESCRIPTION'
);

// 3. CBC Report
createSampleSVG(
  'sample_report_cbc.png',
  'Diagnostic Report: Complete Blood Count (CBC)',
  'Dr. Lal PathLabs - Pathology & Molecular Diagnostics',
  `<text x="0" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">TEST PARAMETER</text>
   <text x="280" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">OBSERVED VALUE</text>
   <text x="480" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">REFERENCE RANGE</text>
   <line x1="0" y1="35" x2="700" y2="35" stroke="#e2e8f0" stroke-width="1.5" />

   <text x="0" y="65" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Hemoglobin (Hb)</text>
   <text x="280" y="65" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">15.2 g/dL</text>
   <text x="480" y="65" font-family="sans-serif" font-size="14" fill="#64748b">13.5 - 17.5 g/dL (Normal)</text>

   <text x="0" y="105" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Total Leukocyte Count (TLC)</text>
   <text x="280" y="105" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">7,800 /uL</text>
   <text x="480" y="105" font-family="sans-serif" font-size="14" fill="#64748b">4,000 - 11,000 /uL</text>

   <text x="0" y="145" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Absolute Eosinophil Count (AEC)</text>
   <text x="280" y="145" font-family="sans-serif" font-size="14" font-weight="700" fill="#d97706">480 /uL (Borderline)</text>
   <text x="480" y="145" font-family="sans-serif" font-size="14" fill="#64748b">40 - 450 /uL</text>

   <text x="0" y="185" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Platelet Count</text>
   <text x="280" y="185" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">285,000 /uL</text>
   <text x="480" y="185" font-family="sans-serif" font-size="14" fill="#64748b">150,000 - 450,000 /uL</text>

   <text x="0" y="225" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Erythrocyte Sedimentation (ESR)</text>
   <text x="280" y="225" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">12 mm/1st hr</text>
   <text x="480" y="225" font-family="sans-serif" font-size="14" fill="#64748b">0 - 15 mm/1st hr</text>`,
  'LAB REPORT'
);

// 4. Lipid Profile
createSampleSVG(
  'sample_report_lipid.png',
  'Diagnostic Report: Comprehensive Lipid & Vitamin Panel',
  'Max Diagnostic Center - Clinical Biochemistry',
  `<text x="0" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">TEST PARAMETER</text>
   <text x="280" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">RESULT</text>
   <text x="480" y="20" font-family="sans-serif" font-size="14" font-weight="700" fill="#64748b">REFERENCE RANGE</text>
   <line x1="0" y1="35" x2="700" y2="35" stroke="#e2e8f0" stroke-width="1.5" />

   <text x="0" y="65" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">25-OH Vitamin D Total</text>
   <text x="280" y="65" font-family="sans-serif" font-size="14" font-weight="700" fill="#e11d48">16.4 ng/mL (Deficient)</text>
   <text x="480" y="65" font-family="sans-serif" font-size="14" fill="#64748b">&gt; 30 ng/mL (Sufficient)</text>

   <text x="0" y="105" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">Total Cholesterol</text>
   <text x="280" y="105" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">198 mg/dL</text>
   <text x="480" y="105" font-family="sans-serif" font-size="14" fill="#64748b">&lt; 200 mg/dL (Desirable)</text>

   <text x="0" y="145" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">HDL Cholesterol (Good)</text>
   <text x="280" y="145" font-family="sans-serif" font-size="14" font-weight="700" fill="#0f766e">52 mg/dL</text>
   <text x="480" y="145" font-family="sans-serif" font-size="14" fill="#64748b">&gt; 40 mg/dL</text>

   <text x="0" y="185" font-family="sans-serif" font-size="14" font-weight="600" fill="#1e293b">LDL Cholesterol (Calculated)</text>
   <text x="280" y="185" font-family="sans-serif" font-size="14" font-weight="700" fill="#d97706">124 mg/dL (Borderline)</text>
   <text x="480" y="185" font-family="sans-serif" font-size="14" fill="#64748b">&lt; 100 mg/dL (Optimal)</text>`,
  'LAB REPORT'
);

// 5. ECG
createSampleSVG(
  'sample_report_ecg.png',
  'Cardiology Report: 12-Lead Electrocardiogram',
  'Apollo Heart Institute - Electrocardiology Division',
  `<text x="0" y="25" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">ELECTROCARDIOGRAM FINDINGS:</text>
   <text x="0" y="60" font-family="sans-serif" font-size="14" fill="#334155">• Rhythm: Normal Sinus Rhythm at 74 Beats Per Minute (BPM).</text>
   <text x="0" y="90" font-family="sans-serif" font-size="14" fill="#334155">• Intervals: PR Interval 148 ms, QRS Duration 88 ms, QTc 410 ms.</text>
   <text x="0" y="120" font-family="sans-serif" font-size="14" fill="#334155">• Axis: Normal QRS axis (+45 degrees).</text>
   <text x="0" y="150" font-family="sans-serif" font-size="14" fill="#334155">• ST-T Segment: No acute ST elevation, depression or pathological T-wave inversion.</text>
   <text x="0" y="195" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f766e">CONCLUSION: Normal Resting 12-Lead ECG.</text>`,
  'DIAGNOSTIC SCAN'
);

console.log('[Media] Generated sample medical documents in server/uploads/samples/');
