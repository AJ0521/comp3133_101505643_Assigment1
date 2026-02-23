# Employee Management System – GraphQL API

COMP3133 Assignment 1 – Backend using **Node.js**, **Express**, **GraphQL** (Apollo Server), and **MongoDB**.

## Features

- **Signup** (Mutation) – Create new user account
- **Login** (Query) – Login with username or email and password
- **Get all employees** (Query)
- **Add employee** (Mutation) – With optional profile picture upload to Cloudinary
- **Get employee by ID** (Query)
- **Update employee by ID** (Mutation)
- **Delete employee by ID** (Mutation)
- **Search employees by designation or department** (Query)

Validation via `express-validator`; passwords hashed with bcrypt; optional JWT on login.

---

## Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (local or MongoDB Atlas)
- **Cloudinary** account (for employee photos)

---

## Setup

### 1. Clone / open project and install dependencies

```bash
cd Assingment-1
npm install
```

### 2. MongoDB

**Option A – Local MongoDB**

- Install MongoDB and start the service.
- Create database (happens automatically on first use):  
  Name: `comp3133_StudentID_Assigment1`  
  (Replace `StudentID` with your student ID.)

**Option B – MongoDB Atlas**

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and sign up / log in.
2. Create a free cluster.
3. **Database Access** → Add Database User (username + password).
4. **Network Access** → Add IP Address → allow `0.0.0.0` (or your IP) for development.
5. **Database** → Connect → “Connect your application” → copy connection string.
6. In the URI, replace `<password>` with your user password and set the database name to:  
   `comp3133_StudentID_Assigment1`  
   Example:  
   `mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/comp3133_StudentID_Assigment1?retryWrites=true&w=majority`

### 3. Cloudinary (for employee profile pictures)

1. Sign up at [https://cloudinary.com](https://cloudinary.com).
2. Dashboard → **Account Details** (or **API Keys**).
3. Note: **Cloud name**, **API Key**, **API Secret**.

### 4. Environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

- `MONGODB_URI` – your MongoDB connection string (with DB name `comp3133_StudentID_Assigment1`).
- `JWT_SECRET` – any long random string (for login token).
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` – from Cloudinary dashboard.

If Cloudinary keys are missing, the app still runs; only employee photo upload will fail until they are set.

### 5. Run the server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

Server runs at `http://localhost:4000`.  
GraphQL endpoint: `http://localhost:4000/graphql`.

---

## Testing with Postman

1. **Method:** POST  
   **URL:** `http://localhost:4000/graphql`  
   **Headers:** `Content-Type: application/json`

2. **Body (raw JSON)** – example for **Signup**:

```json
{
  "query": "mutation Signup($input: SignupInput!) { signup(input: $input) { success message user { _id username email created_at updated_at } errors { field message } } }",
  "variables": {
    "input": {
      "username": "testuser",
      "email": "test@example.com",
      "password": "password123"
    }
  }
}
```

3. **Login** (Query):

```json
{
  "query": "query Login($input: LoginInput!) { login(input: $input) { success message user { _id username email } token } }",
  "variables": {
    "input": {
      "usernameOrEmail": "testuser",
      "password": "password123"
    }
  }
}
```

4. **Get all employees:**

```json
{
  "query": "query { getAllEmployees { success message count employees { _id first_name last_name email designation department salary date_of_joining employee_photo } } }"
}
```

5. **Add employee** (no photo):

```json
{
  "query": "mutation AddEmployee($input: AddEmployeeInput!) { addEmployee(input: $input) { success message employee { _id first_name last_name email } errors { field message } } }",
  "variables": {
    "input": {
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@company.com",
      "gender": "Male",
      "designation": "Developer",
      "salary": 5000,
      "date_of_joining": "2025-01-15",
      "department": "Engineering"
    }
  }
}
```

Use the same pattern for **getEmployeeByEid**, **updateEmployeeByEid**, **deleteEmployeeByEid**, and **getEmployeesByDesignationOrDepartment** with the appropriate query/variables (see `src/graphql/typeDefs.js`).

Save all requests in a Postman collection and take screenshots of each test for your submission.

---

## GraphiQL

Open in browser: `http://localhost:4000/graphql`  
(GET request shows Apollo Sandbox / GraphiQL if enabled.)

---

## Submission checklist (from assignment)

- [ ] MongoDB console screenshots (collections)
- [ ] Postman collection exported and included
- [ ] Screenshots of each API test and response
- [ ] Project ZIP (without `node_modules`)
- [ ] GitHub repo link: `COMP3133_StudentID_Assignment1`
- [ ] Sample user details for login (e.g. username/password)
- [ ] Optional: hosting URL (Vercel, Render, etc.) if deployed

---

## Sample user for testing

After running **Signup** once, you can use:

- **Username:** `testuser`  
- **Email:** `test@example.com`  
- **Password:** `password123`

Use either username or email in the **Login** query with this password.

---

## Project structure

```
src/
  config/db.js         – MongoDB connection
  models/User.js       – User schema
  models/Employee.js   – Employee schema
  graphql/typeDefs.js – GraphQL schema
  graphql/resolvers.js – GraphQL resolvers
  utils/validation.js – express-validator rules
  utils/cloudinary.js  – Cloudinary upload helper
  index.js             – Express + Apollo server entry
```

---

## License

ISC (or as required by your course).
