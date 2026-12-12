# Employee Management System

A full-stack **Employee Management System** built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). This application allows administrators to manage employee information through a responsive dashboard.

## Features

- Admin Login and Authentication
- Add New Employees
- View Employee Details
- Edit Employee Information
- Delete Employees
- Automatic Employee ID Generation (EMP001, EMP002, etc.)
- Search Employees
- Filter Employees by Department
- Employee Status Management
- Profile Photo Upload
- Pagination
- Form Validation
- Responsive Design

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Font Awesome

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
Employee_Management_System/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sivasankavi-sripirahas/Employee_Management_System.git
```

### 2. Navigate to the Project

```bash
cd Employee_Management_System
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Admin Login |
| POST | `/api/auth/register` | Register User |

### Employee Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | Get All Employees |
| GET | `/api/employees/:id` | Get Employee by ID |
| POST | `/api/employees` | Add Employee |
| PUT | `/api/employees/:id` | Update Employee |
| DELETE | `/api/employees/:id` | Delete Employee |

**Note:** Employee management endpoints require authentication. Adding, updating, and deleting employees require admin access.

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected routes restrict unauthorized access.
- Environment variables are excluded from Git using `.gitignore`.

## Author

**Sankavi**

## License

This project was developed for educational and internship purposes.

### Demo Admin Login

Email: admin@gmail.com
Password: Provided privately for evaluation.
