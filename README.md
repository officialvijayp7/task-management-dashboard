# Role-Based Task Management Dashboard

A responsive Task Management Dashboard built using Angular for the frontend and Node.js with SQL Server for the backend architecture. This application supports user authentication, protected routing, and full CRUD operations for managing tasks across multiple statuses and priority levels.

## Sample User Credentials
As required by the assignment, use these two sample user accounts to test the dashboard and its role-based features:

* **Admin Account:** * **Username:** `admin`
    * **Password:** `Admin@123`
* **Standard User Account:** * **Username:** `john`
    * **Password:** `John@123`

---

##  Local Setup Instructions

Follow these steps to set up and run both the backend API and the frontend application on your machine.

### 1. Prerequisites
Ensure you have the following installed:
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [Angular CLI](https://angular.dev/cli) (`npm install -g @angular/cli`)
* Microsoft SQL Server & SQL Server Management Studio (SSMS)

### 2. Database Setup
1. Open SSMS and ensure your SQL Server instance is running in **Mixed Mode Authentication** (SQL Server and Windows Authentication).
2. Create a new database named `TaskManagementDB`.
3. Update the database configuration details (server name, user, and password) inside the `Backend/db.js` file to match your local SQL Server instance.

### 3. Backend Setup & Run
Open your terminal, navigate to the backend folder, install dependencies, and start the API server:
```bash
cd Backend
npm install
node server.js