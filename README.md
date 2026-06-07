<div align="center">

# 📁 Comprehensive Document Management System

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap" />
  <img src="https://img.shields.io/badge/CodeIgniter_4-EF4223?style=for-the-badge&logo=codeigniter&logoColor=white" alt="CodeIgniter 4" />
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
</p>

A powerful, responsive, and full-featured Document Management System. 
Built with a React & Bootstrap frontend, powered by a robust CodeIgniter 4 RESTful API.

---

</div>

## ✨ Comprehensive Features

This application provides a complete ecosystem for enterprise-level document and organizational management:

- 📊 **Interactive Dashboard**: Gain immediate insights into document statistics, recent uploads, and system activity.
- 🔐 **Secure Authentication & Authorization**: Robust login system with protected routes and secure API communication.
- 📄 **Advanced Document Management**: 
  - **Upload & Storage**: Securely upload documents.
  - **Document Listing**: View, filter, and organize documents efficiently.
  - **Trash/Recycle Bin**: Safely delete files with the ability to recover them from the trash.
- 👥 **User & Role Management**: 
  - **Users**: Add, edit, and manage system users.
  - **Permissions**: Granular access control using dynamic permissions and roles.
- 🏢 **Organizational Structure**: 
  - **Departments**: Organize users and documents by specific departments.
  - **Categories**: Tag and categorize documents for rapid retrieval.
- 💳 **Plan & Subscription Management**: Manage different service tiers and plans directly from the system.
- ⚙️ **System Settings**: Customize system-wide configurations and preferences.
- 👤 **User Profiles**: Individual user profiles for personalized settings and activity tracking.

## 🛠️ Technology Stack

### Frontend (Client-side)
- **Core**: React (v19)
- **Styling**: Bootstrap 5
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: React Icons
- **Notifications**: React Toastify
- **Loading States**: React Loading Skeleton

### Backend (Server-side / API)
- **Framework**: CodeIgniter 4 (PHP)
- **Architecture**: RESTful API
- **Communication**: JSON-based request/response

## 🚀 Getting Started (Frontend)

Follow these steps to get the React frontend up and running locally.

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Dipak080/DocumentManagmentSystem.git
   cd DocumentManagmentSystem
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env` file (or use `.env.development`) to point to your CodeIgniter 4 API:
   ```env
   REACT_APP_API_URL=http://localhost:8080/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000` to see the application in action.

## 📦 Build for Production

To build the frontend app for production, run:
```bash
npm run build
```
This correctly bundles React in production mode and optimizes the build for the best performance.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/Dipak080/DocumentManagmentSystem/issues).

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).

<div align="center">
  <p>Made with ❤️ by the open-source community.</p>
</div>
