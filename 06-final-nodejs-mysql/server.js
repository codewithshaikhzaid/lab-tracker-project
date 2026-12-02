const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "labtracker",
    dateStrings: true
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: "labtracker_secret_key",
    resave: false,
    saveUninitialized: false
}));

const frontendFiles = [
    "index.html",
    "about.html",
    "login.html",
    "signup.html",
    "maintenance.html",
    "style.css",
    "mgm-logo.png",
    "LabTracker_Computer_Lab_Motion_Deck.mp4"
];

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

frontendFiles.forEach((file) => {
    app.get("/" + file, (req, res) => {
        res.sendFile(path.join(__dirname, file));
    });
});

app.get("/api/labs", async (req, res) => {
    try {
        const sql = `
            SELECT l.*,
            (SELECT COUNT(*) FROM maintenance_issues m WHERE m.lab_name = l.name AND m.status = 'Pending') AS pending_issues
            FROM labs l
            ORDER BY l.id ASC
        `;
        const [rows] = await db.query(sql);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not load labs from database." });
    }
});

app.get("/api/issues", async (req, res) => {
    try {
        let sql = "SELECT * FROM maintenance_issues WHERE 1=1";
        const params = [];

        if (req.query.lab) {
            sql += " AND lab_name = ?";
            params.push(req.query.lab);
        }
        if (req.query.priority) {
            sql += " AND priority = ?";
            params.push(req.query.priority);
        }
        if (req.query.status) {
            sql += " AND status = ?";
            params.push(req.query.status);
        }
        if (req.query.search) {
            sql += " AND (system_no LIKE ? OR issue_desc LIKE ? OR lab_name LIKE ? OR reported_by LIKE ?)";
            const text = "%" + req.query.search + "%";
            params.push(text, text, text, text);
        }

        sql += " ORDER BY id DESC";
        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not load maintenance issues." });
    }
});

app.post("/api/issues", async (req, res) => {
    try {
        const { lab_name, system_no, issue_desc, issue_date, priority, reported_by } = req.body || {};

        if (!lab_name || !system_no || !issue_desc || !issue_date || !reported_by) {
            return res.status(400).json({ message: "Please fill in all fields." });
        }

        const safePriority = priority === "High" ? "High" : "Normal";
        const sql = "INSERT INTO maintenance_issues (lab_name, system_no, issue_desc, issue_date, priority, status, reported_by) VALUES (?, ?, ?, ?, ?, 'Pending', ?)";
        const [result] = await db.query(sql, [
            lab_name.trim(),
            system_no.trim(),
            issue_desc.trim(),
            issue_date,
            safePriority,
            reported_by.trim()
        ]);

        const [rows] = await db.query("SELECT * FROM maintenance_issues WHERE id = ?", [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not save maintenance issue." });
    }
});

app.patch("/api/issues/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (!id) {
            return res.status(400).json({ message: "Invalid issue id." });
        }

        const [existing] = await db.query("SELECT * FROM maintenance_issues WHERE id = ?", [id]);

        if (existing.length === 0) {
            return res.status(404).json({ message: "Issue not found." });
        }

        const nextStatus = existing[0].status === "Pending" ? "Completed" : "Pending";
        await db.query("UPDATE maintenance_issues SET status = ? WHERE id = ?", [nextStatus, id]);

        const [updated] = await db.query("SELECT * FROM maintenance_issues WHERE id = ?", [id]);
        res.json(updated[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not update issue status." });
    }
});

app.delete("/api/issues/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (!id) {
            return res.status(400).json({ message: "Invalid issue id." });
        }

        const [result] = await db.query("DELETE FROM maintenance_issues WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Issue not found." });
        }

        res.json({ message: "Issue deleted." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not delete issue." });
    }
});

app.post("/api/signup", async (req, res) => {
    try {
        const { full_name, email, role, password } = req.body || {};

        if (!full_name || !email || !role || !password) {
            return res.status(400).json({ message: "Please fill in all fields." });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        const allowedRoles = ["Lab Assistant", "Faculty", "Admin"];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ message: "Please select a valid role." });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }

        const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email.trim()]);
        if (existing.length > 0) {
            return res.status(409).json({ message: "This email is already registered." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            "INSERT INTO users (full_name, email, role, password) VALUES (?, ?, ?, ?)",
            [full_name.trim(), email.trim(), role, hashedPassword]
        );

        res.status(201).json({ message: "Account created successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Could not create account." });
    }
});

app.post("/api/login", async (req, res) => {
    try {
        const { email, password, role } = req.body || {};

        if (!email || !password || !role) {
            return res.status(400).json({ message: "Please enter email, password, and role." });
        }

        const [rows] = await db.query(
            "SELECT * FROM users WHERE email = ? OR full_name = ?",
            [email.trim(), email.trim()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        let matchedUser = null;
        for (const u of rows) {
            if (await bcrypt.compare(password, u.password)) {
                matchedUser = u;
                break;
            }
        }

        if (!matchedUser) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        if (matchedUser.role !== role) {
            return res.status(401).json({ message: "Selected role does not match this account." });
        }

        req.session.user = {
            id: matchedUser.id,
            full_name: matchedUser.full_name,
            email: matchedUser.email,
            role: matchedUser.role
        };

        res.json({ message: "Login successful!", user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Login failed." });
    }
});

app.get("/api/me", (req, res) => {
    res.json({ user: req.session.user || null });
});

app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ message: "Logged out." });
    });
});

app.listen(PORT, async () => {
    console.log("Server running on http://localhost:" + PORT);
    try {
        await db.query("SELECT 1");
        console.log("Connected to MySQL database.");
    } catch (err) {
        console.log("MySQL not connected yet:", err.message);
    }
});
