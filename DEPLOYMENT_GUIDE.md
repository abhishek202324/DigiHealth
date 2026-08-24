# 🚀 DigiHealth — Live Deployment Guide (Vercel + Render + Supabase)

> **Developer:** Abhishek Kumar ([abhiprajapati906@gmail.com](mailto:abhiprajapati906@gmail.com))  
> **GitHub Repository:** [https://github.com/abhishek202324/DigiHealth](https://github.com/abhishek202324/DigiHealth)

---

## 🗄️ Step 1: Deploy Database on Supabase (PostgreSQL)

1. Go to [supabase.com](https://supabase.com) and create a free project named **`DigiHealth`**.
2. Go to **SQL Editor** in the left sidebar.
3. Open [`server/database/supabase_schema.sql`](./server/database/supabase_schema.sql), copy the entire SQL script, paste it into the Supabase SQL Editor, and click **Run**.
4. Go to **Project Settings** &rarr; **Database** &rarr; **Connection string** &rarr; Select **URI** (or Transaction Pooler).
5. Copy your connection URI (it looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`).

---

## ⚙️ Step 2: Deploy Backend API on Render

1. Go to [render.com](https://render.com) and sign in with GitHub.
2. Click **New +** &rarr; **Web Service**.
3. Connect your repository: `abhishek202324/DigiHealth`.
4. Fill in the settings:
   - **Name:** `digihealth-backend`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `JWT_SECRET` = `digihealth_production_secret_key_2026_abhishek`
   - `NODE_ENV` = `production`
   - `PORT` = `10000`
   - `DATABASE_URL` = *(Your Supabase PostgreSQL URI from Step 1)*
6. Click **Deploy Web Service**.
7. Once deployed, copy your live backend URL (e.g. `https://digihealth-backend.onrender.com`).

---

## 🌐 Step 3: Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New...** &rarr; **Project**.
3. Import your repository: `abhishek202324/DigiHealth`.
4. Configure the Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** Click `Edit` and select **`client`**
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Under **Environment Variables**, add:
   - `VITE_API_URL` = *(Your Render backend URL from Step 2, e.g. `https://digihealth-backend.onrender.com`)*
6. Click **Deploy**.
7. Your app will go live with a custom URL like `https://digihealth.vercel.app`! 🎉

---

## 🔒 Security Best Practice
- Never share your database password or GitHub personal access tokens publicly.
- All sensitive keys are configured as environment variables in Render and Vercel.
