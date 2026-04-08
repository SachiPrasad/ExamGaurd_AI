# ExamGuard AI Pro 🛡️🤖

ExamGuard AI Pro is an integrity-first, fully functioning end-to-end online examination platform. It leverages advanced artificial intelligence directly in the browser to ensure a tamper-proof and secure testing environment. 

This repository contains both the beautiful, dynamic frontend interface and the robust Node.js backend.

## ✨ Key Features

- **Real-Time AI Proctoring**: Uses `face-api.js` to continuously monitor the candidate via the webcam. 
  - Detects if the candidate's face goes out of frame.
  - Detects if multiple persons enter the camera frame.
- **Tab & Focus Monitoring**: Automatically detects if a student attempts to switch browser tabs or minimizes the exam window.
- **Dynamic Exam Engine**: A seamlessly functioning exam UI that tracks test duration, handles multiple-choice questions, and logs integrity violations.
- **Automated Grading & Certification**: Automatically calculates the final score alongside an "Integrity Score". Generates a detailed breakdown of results and issues a digital certificate upon a successful pass.
- **Fully Integrated Backend**: A fast and lightweight backend infrastructure using Node.js, Express, and SQLite that handles authentication, question delivery, and result persistence.

## 🛠️ Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, and JavaScript (No complex frontend frameworks required)
- **Backend APIs**: Node.js & Express.js
- **Database**: SQLite3 (Requires zero background configuration)
- **AI Models**: `face-api.js` loaded seamlessly via CDN
- **Styling**: Custom CSS with smooth micro-animations and a dynamic color palette.

## 🚀 How to Run Locally

Because ExamGuard AI utilizes the webcam and asynchronous fetch calls, it **must** be run using the included Node server, rather than opening the HTML files directly.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Instructions

1. **Clone the repository** (or download the files):
   ```bash
   git clone https://github.com/your-username/ExamGuard_AI_Pro.git
   cd ExamGuard_AI_Pro
   ```

2. **Install all dependencies**:
   ```bash
   npm install
   ```

3. **Start the backend server**:
   ```bash
   npm start
   ```

4. **Access the application**:
   Open your preferred web browser and navigate to:
   ```text
   http://localhost:3000
   ```

*(Note: On the first run, the SQLite database (`examguard.db`) will be automatically generated and populated with mock questions and demo users!)*

## 🔑 Demo Credentials

To test the application, use the following default student credentials on the login page:

- **Username**: `student`
- **Password**: `1234`

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

---
*Developed with integrity and a focus on beautiful web aesthetics.*
