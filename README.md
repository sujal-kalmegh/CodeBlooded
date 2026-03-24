# 🏫 HostelSync

HostelSync is a **smart hostel management platform** designed to digitize and simplify hostel operations for students, wardens, and administrators.
It eliminates manual registers, WhatsApp communication, and paperwork by providing a **centralized digital system** for managing hostel activities.

The platform enables **students to request gate passes**, **wardens to approve or reject requests**, and **parents to receive notifications**, ensuring transparency, security, and efficient hostel management.

---

# 📌 Problem Statement

Many college hostels still rely on **manual registers, paper approvals, and informal communication channels** to manage hostel activities such as gate passes, visitor logs, room allocation, and attendance.

This leads to several issues:

* Lack of proper record management
* Delayed approval processes
* Difficulty tracking student movement
* Communication gaps between wardens and parents
* Inefficient hostel administration

There is a need for a **digital platform that centralizes hostel management operations and improves communication and efficiency.**

---

# 🚀 Features and Functionality

### 🧑‍🎓 Student Dashboard

* Submit gate pass requests
* View request status
* Track room information
* Receive notifications

### 🧑‍💼 Warden Dashboard

* Approve or reject gate pass requests
* Manage hostel rooms and student allocation
* Monitor hostel activities in real time

### 🏠 Room Management

* Create and manage hostel rooms
* Assign and remove students from rooms
* Track room capacity and occupancy

### 📩 SMS Notifications

* Parents receive SMS alerts when gate passes are approved or rejected
* Implemented using **Twilio SMS API**

### 🔐 Role-Based Access

* Separate dashboards for students and wardens
* Secure authentication and controlled access

---

# 🛠 Tech Stack Used

### Frontend

* Next.js
* React.js
* Tailwind CSS

### Backend

* Next.js API Routes

### Database

* Firebase Firestore

### External Services

* Twilio SMS API

### Deployment

* Vercel

---

# ⚙ Setup / Installation Instructions

1. Clone the repository

```bash
git clone https://github.com/sujal-kalmegh/CodeBlooded.git
```

2. Navigate to the project folder

```bash
cd CodeBlooded
```

3. Install dependencies

```bash
npm install
```

4. Create a `.env.local` file and add the required environment variables

```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

5. Start the development server

```bash
npm run dev
```

6. Open the application in your browser

```
http://localhost:3000
```

---

# 👨‍💻 Team Details

**Team Name:** CodeBlooded

Team Members:

* Harshal Waindeshkar
* Sujal Kalmegh
* Prathmesh Kuthe
* Mithilesh Lohakare

---

# 🔮 Future Scope

* QR-based hostel entry and exit system
* Mobile application for students and wardens
* AI-based hostel attendance analytics
* Real-time push notifications
* Smart mess management system
* Integration with college ERP systems

---

# 📄 License

This project was developed for the **TechKruti Hackathon** and is intended for educational and demonstration purposes.
