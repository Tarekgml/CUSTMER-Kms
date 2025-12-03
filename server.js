const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000; // المنفذ الذي سيعمل عليه الخادم

// Middlewares
app.use(cors()); // السماح بالطلبات من أي مصدر
app.use(express.json({ limit: '10mb' })); // تحليل البيانات القادمة بصيغة JSON وزيادة الحد الأقصى للحجم

// الاتصال بقاعدة البيانات (سيتم إنشاء ملف database.db تلقائيًا)
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        return console.error('Error connecting to database:', err.message);
    }
    console.log('Connected to the SQLite database successfully.');
});

// إنشاء جدول العملاء إذا لم يكن موجودًا
db.run(`CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    phone TEXT,
    address TEXT,
    location TEXT,
    type TEXT DEFAULT 'فرد',
    notes TEXT,
    paymentType TEXT DEFAULT 'كاش',
    createdAt INTEGER
)`, (err) => {
    if (err) {
        console.error("Error creating table:", err.message);
    }
});

// --- واجهة برمجة التطبيقات (API Endpoints) ---

// 1. جلب جميع العملاء (Read)
app.get('/api/clients', (req, res) => {
    db.all("SELECT * FROM clients ORDER BY createdAt DESC", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 2. إضافة عميل جديد (Create)
app.post('/api/clients', (req, res) => {
    const { name, code, phone, address, location, type, notes, paymentType } = req.body;
    if (!name || !code) {
        return res.status(400).json({ error: "Name and Code are required." });
    }
    const createdAt = Date.now();
    const sql = `INSERT INTO clients (name, code, phone, address, location, type, notes, paymentType, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [name, code, phone, address, location, type, notes, paymentType, createdAt], function(err) {
        if (err) {
            // خطأ بسبب تكرار "كود العميل"
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: `كود العميل '${code}' موجود بالفعل.` });
            }
            return res.status(400).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, createdAt, ...req.body });
    });
});

// 3. تحديث عميل (Update)
app.put('/api/clients/:id', (req, res) => {
    const { name, code, phone, address, location, type, notes, paymentType } = req.body;
    const sql = `UPDATE clients SET name = ?, code = ?, phone = ?, address = ?, location = ?, type = ?, notes = ?, paymentType = ? WHERE id = ?`;
    db.run(sql, [name, code, phone, address, location, type, notes, paymentType, req.params.id], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: `كود العميل '${code}' موجود بالفعل.` });
            }
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Client not found." });
        }
        res.json({ message: "Client updated successfully." });
    });
});

// 4. حذف عميل (Delete)
app.delete('/api/clients/:id', (req, res) => {
    db.run(`DELETE FROM clients WHERE id = ?`, req.params.id, function(err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Client not found." });
        }
        res.json({ message: "Client deleted successfully." });
    });
});

// تشغيل الخادم
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});