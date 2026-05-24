# ECOWAS CCJ Recruitment Portal

A secure, multi-language (EN, FR, PT) job application and management system for the ECOWAS Community Court of Justice.

---

## 📂 Project Structure

- **`main-web/`**: Public portal for job applicants. Built with React (Vite).
- **`admin-web/`**: Internal management dashboard for HR. Built with React (Vite).
- **`api/`**: Secure backend API. Built with Node.js/Express and PostgreSQL.

---

## 🚀 Getting Started (Development)

### 1. Prerequisites
- **Node.js** (v14+)
- **PostgreSQL** database
- **NPM** or **Yarn**

### 2. Database Setup
1. Create a database named `ccj_job_portal`.
2. Run the migration script if provided, or initialize the tables via the API startup.

### 3. API Setup
1. `cd api`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your database and SMTP (email) credentials.
4. `npm run dev` (API will start on port 5001).

### 4. Frontend Setup (for both ports)
1. `cd main-web` (or `admin-web`)
2. `npm install`
3. `npm run dev`

---

## ⚙️ Server Deployment (Production)

### API Deployment
1. Ensure `PORT` and `JWT_SECRET` are set in your server's environment variables.
2. Use **PM2** to keep the API running:
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name ccj-api
   ```
3. Ensure the `api/uploads` directory has **write permissions** for the user running the process.

### Frontend Deployment
1. Build the production files:
   ```bash
   cd main-web
   npm run build
   ```
2. Serve the generated `dist/` folder using **IIS**, **Nginx**, or **Apache**.
3. Repeat for `admin-web`.

---

## 🔒 Security Features
- **JWT Authentication**: Administrative sessions expire after 10 minutes (configurable).
- **Short-lived Sessions**: Logins are stored in `sessionStorage` and cleared when the browser closes.
- **Data Protection**: Applicant files are physically deleted from the server when the archive is purged.
- **Secure Validation**: Modern, server-side validation for all application inputs.

---

## 🛠 Features Highlights
- **Full Localization**: Automatic translations for EN, FR, and PT throughout the applicant portal.
- **Position Automation**: Jobs automatically close post-deadline.
- **Excel Export**: Generate standardized reports with age and experience calculation logic for HR review.
- **Auto-Save Drafts**: Simple local-storage drafts for applicants.

---

© 2026 ECOWAS Community Court of Justice. All Rights Reserved.
