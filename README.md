# Project Management System

A full-stack project management application built with the MERN stack and TypeScript. It allows users to create and manage projects, assign owners and contributors, track project progress, and maintain an activity history.

## Features

- **Authentication:** User registration, login, JWT authentication, refresh token rotation, and session restoration.
- **Project Management:** Create, view, update, and delete projects with configurable priorities and due dates.
- **Team Collaboration:** Assign one owner and multiple contributors to each project.
- **Role-Based Access Control:** Different permissions for owners and contributors, enforced on the backend.
- **Project Tracking:** Manage project statuses (Planning, Active, On Hold, Completed, Cancelled) and priorities (Low, Medium, High, Urgent).
- **Activity History:** Record project descriptions and status changes, including the user and timestamp.
- **Dashboard:** Overview of project statistics and accessible projects.
- **Search & Filtering:** Search projects and filter by status and priority.
- **Pagination:** Server-side pagination with configurable page sizes.
- **Validation & Error Handling:** Zod-based request validation and centralized API error handling.

## Tech Stack

| Frontend | Backend | Database |
|---|---|---|
| React | Node.js | MongoDB |
| TypeScript | Express.js | Mongoose |
| Vite | TypeScript | |
| Redux Toolkit | JWT | |
| Tailwind CSS | Zod | |
| Axios | bcrypt | |
| Lucide React | | |

## Project Structure

```text
project-management-system/
├── frontend/
│   └── src/
├── backend/
│   └── src/
└── README.md
```

## Database Design

The application uses four primary MongoDB collections:

| Collection | Description |
|---|---|
| User | Stores user account information. |
| Project | Stores project details, status, priority, and dates. |
| ProjectMember | Manages project owners and contributors. |
| ProjectUpdate | Maintains project activity and status history. |

Each project has exactly one owner and can have multiple contributors. Project membership is maintained separately from project details.

## Getting Started

### Prerequisites

- Node.js v22.21.0
- npm
- MongoDB (local replica set or MongoDB Atlas)
- Git

**Note:** MongoDB transactions require a replica set. MongoDB Atlas supports this by default.

### 1. Clone the repository

```bash
git clone https://github.com/MohamedSinanP/project-management-system.git
cd project-management-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
CLIENT_URL=http://localhost:5173
```

Update the environment variable names and values according to the backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Update the URL to match your backend API configuration.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite (typically `http://localhost:5173`).

## Authorization Rules

| Action | Owner | Contributor |
|---|---|---|
| View project | Yes | Yes |
| Edit project details | Yes | No |
| Manage assignments | Yes | No |
| Add project updates | Yes | Yes |
| Change status to Planning, Active, or On Hold | Yes | Yes |
| Mark as Completed or Cancelled | Yes | No |
| Delete project | Yes | No |

All project-level authorization rules are validated on the backend.

## Security

- Passwords are hashed using bcrypt.
- Access and refresh tokens are used for authentication.
- Refresh tokens are stored in HTTP-only cookies.
- Refresh token hashes are maintained in the database.
- Refresh token rotation prevents reuse of previously issued refresh tokens.
- Protected routes enforce authentication and authorization.
- Zod validates incoming request data.

## Live Demo

Frontend (Vercel): https://project-management-system-chi-one.vercel.app/login

Backend API (Render): https://project-management-system-a4th.onrender.com

## Author

**Mohammed Sinan P**

Full Stack Developer