# LabTracker - Computer Lab Management System

WAD Project by Shaikh Abbu Zaid (Roll No. 311) and Sarvesh Shinde (Roll No. 307)
Department of CSE, MGM's College of Engineering, Nanded

## Requirements

- Node.js
- MySQL (or XAMPP with MySQL running)

## How to Run

1. Start MySQL (if you are using XAMPP, open XAMPP Control Panel and start MySQL).

2. Create the `labtracker` database using `database.sql`:
   - In phpMyAdmin: go to **Import**, select `database.sql`, and click **Go**.
   - Or in terminal:
     ```bash
     mysql -u root < database.sql
     ```
     (Add `-p` if your MySQL root user has a password.)

3. Check the MySQL settings at the top of `server.js`:
   - `host`: `"localhost"`
   - `user`: `"root"`
   - `password`: `""` (enter your MySQL password here if you have one)
   - `database`: `"labtracker"`

4. Open terminal inside the `06-final-nodejs-mysql` folder. If `node_modules` is missing, run:
   ```bash
   npm install
   ```

5. Start the server:
   ```bash
   npm start
   ```
   (or `node server.js`)

6. Open in browser:
   ```
   http://localhost:3000
   ```

## Pages

- `index.html` - Home page and lab overview
- `maintenance.html` - View, filter, add, update, and delete maintenance issues
- `about.html` - Department info and lab hardware details
- `signup.html` - Staff registration
- `login.html` - Staff login
