# 📚 NotesXchange

A full‑stack **Notes Sharing Platform** that allows users to upload, store, and access study notes in PDF format. The project is designed to simplify academic collaboration by providing a clean UI and a lightweight backend powered by Node.js and Express.

---

## 🚀 Project Overview

**NotesXchange** enables students to:

* Upload PDF notes securely
* View and download shared notes
* Exchange academic resources easily

The system follows a modular architecture with a clear separation between frontend and backend components, making it easy to understand, maintain, and extend.

---

## 🛠️ Technologies Used

### Frontend

* HTML5
* CSS3
* JavaScript (Vanilla JS)

### Backend

* Node.js
* Express.js
* Multer (for file uploads)

### Tools

* Git & GitHub
* VS Code
* Live Server (for frontend testing)

---

## 📁 Project Structure

```
NotesXchange_Project/
├── backend/                # Node.js Express Server & API Logic
│   ├── uploads/            # Directory where uploaded PDFs are stored
│   ├── server.js           # Main backend entry point
│   └── package.json        # Backend dependencies
├── src/
│   └── js/
│       └── app.js          # Frontend logic & API integration
├── index.html              # Main user interface
├── style.css               # Global styling
├── .gitignore              # Ignored files (node_modules, uploads, etc.)
└── README.md               # Project documentation
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/YourUsername/NotesXchange.git
cd NotesXchange_Project
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
mkdir uploads
```

---

## ▶️ Running the Application

### 🔹 Start the Backend Server

```bash
node server.js
```

* Server will start on: **[http://localhost:3000](http://localhost:3000)**

---

### 🔹 Run the Frontend

You can run the frontend using **any one** of the following methods:

**Method 1: Direct Browser Launch**

* Open `index.html` directly in your browser

**Method 2: VS Code Live Server (Recommended)**

* Open the project in VS Code
* Right‑click on `index.html`
* Select **"Open with Live Server"**

---

## 🔌 API Endpoints

| Method | Endpoint   | Description                  |
| ------ | ---------- | ---------------------------- |
| GET    | /api/notes | Fetch all available notes    |
| POST   | /api/notes | Upload a new note (PDF file) |

---

## 🤝 Contributing

Contributions are welcome and appreciated.

1. Fork the repository
2. Create your feature branch

   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit your changes

   ```bash
   git commit -m "Add AmazingFeature"
   ```
4. Push to the branch

   ```bash
   git push origin feature/AmazingFeature
   ```
5. Open a Pull Request

---

## 👩‍💻 Author

**Sanya Singh Rathore**

* GitHub: `@sanya-1612`
* Project: **NotesXchange**

---

## 📜 License & Copyright

Copyright © 2025 **Sanya Singh Rathore**.
All rights reserved.

This project is created for academic and learning purposes.
oursanya-1612/NotesXchange.git](https://github.com/sanya-1612/NotesXchange.git)
cd NotesXchange_Project
Backend SetupBashcd backend
npm install
mkdir uploads
Running the ApplicationStart Server: Run node server.js (Server runs on http://localhost:3000)Launch Frontend: Open index.html in your browser or use VS Code Live Server.🔌 API EndpointsMethodEndpointDescriptionGET/api/notesFetch all available notesPOST/api/notesUpload a new note with file🤝 ContributingFork the project.Create your Feature Branch (git checkout -b feature/AmazingFeature).Commit your changes (git commit -m 'Add some AmazingFeature').Push to the Branch (git push origin feature/AmazingFeature).Open a Pull Request.👩‍💻 AuthorSanya Singh RathoreGitHub: @sanya-1612Project: NotesXchangeCopyright © 2025 Sanya Singh Rathore. All rights reserved.ी
