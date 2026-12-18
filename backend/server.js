const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(DB_PATH);

// products tablosunda "category" sütunu başta yok, UNION hedefi için ekliyoruz.
// Sütun zaten varsa hata verir, db.run callback'i bu hatayı yutar -> sorun değil.
db.run(`ALTER TABLE products ADD COLUMN category TEXT DEFAULT 'genel'`, () => { });

// --- ENDPOINTS (SKELETONS FOR PHASE 1) ---

// 1. Login Endpoint (Classic SQLi via POST)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // GROUND-TRUTH: SQLI-01
    // Classic SQLi: Direct string concatenation allows bypassing password check
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    db.get(query, [], (err, row) => {
        if (err) return res.status(500).json({ error: "Database error", details: err.message, sql_syntax: query });
        if (row) {
            res.json({ success: true, token: "fake-jwt-token-for-" + row.username, user: row });
        } else {
            res.status(401).json({ success: false, message: "Invalid credentials" });
        }
    });
});

// 2. Search/Filter Endpoint (SQLi via GET parameter)
app.get('/api/search', (req, res) => {
    const queryTerm = req.query.q || '';
    // GROUND-TRUTH: SQLI-02
    // Search SQLi: GET parameter directly injected into query
    const query = `SELECT * FROM products WHERE name LIKE '%${queryTerm}%'`;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error", details: err.message, sql_syntax: query });
        res.json({ results: rows });
    });
});

// 3. Dynamic Private Endpoint (Requires Login State)
app.get('/api/private/report', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer fake-jwt-token-")) {
        return res.status(401).json({ error: "Unauthorized. Login required." });
    }
    const sortBy = req.query.sort || 'id';
    // GROUND-TRUTH: SQLI-03
    // Dynamic Endpoint SQLi: Only reachable if authenticated, vulnerable via ORDER BY
    const query = `SELECT * FROM users ORDER BY ${sortBy}`;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error", details: err.message, sql_syntax: query });
        // Sadece hashlenmiş şifreler dönmeli normalde, zafiyet olduğu için hepsini dönüyoruz
        res.json({ report: rows });
    });
});

// 4. Products List Endpoint
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ results: rows });
    });
});

// 4b. Kategoriye göre filtreleme - UNION-based SQLi hedefi
// GROUND-TRUTH: SQLI-04
//
// KRİTİK: Bu route, /api/products/:id'DEN ÖNCE tanımlanmak zorunda.
// Express route'ları KAYIT SIRASINA göre eşleştirir; /api/products/:id
// önce tanımlıysa, /api/products/filter isteğini "id=filter" olarak
// yakalar ve bu route'a hiç ulaşılmaz.
//
// Tasarım gerekçesi:
// - Gerçek SQL hatalarında 500 DEĞİL 400 dönüyoruz -> hata tabanlı test
//   (sadece HTTP 500'e bakan) bunu asla yakalamaz.
// - Dashboard.jsx'teki useEffect, "zz-none-zz" değeriyle bu endpoint'i
//   tetikliyor -> hiçbir ürün bu kategoride olmadığı için baseline HER
//   ZAMAN 0 satır döner. TRUE/FALSE boolean testleri de (ikisi de 0 satır
//   döneceği için) ayırt edemez -> tespit sadece UNION-based testle
//   mümkün olur.
app.get('/api/products/filter', (req, res) => {
    const category = req.query.category || '';
    const query = `SELECT id, name, price FROM products WHERE category = '${category}'`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: "Invalid filter" });
        }
        res.json({ results: rows });
    });
});

// 5. Product Detail Endpoint
app.get('/api/products/:id', (req, res) => {
    db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ result: row });
    });
});

// 6. Comments Endpoint (GET) - Stored XSS sink'i frontend'de innerHTML ile tetiklenecek
// Gerçek şema (init script'ten doğrulandı): id, product_id, username, content
// -> "author" ve "created_at" sütunları YOK, bu yüzden kullanılmıyor.
app.get('/api/comments/:productId', (req, res) => {
    db.all(
        "SELECT id, product_id, username, content FROM comments WHERE product_id = ? ORDER BY id DESC",
        [req.params.productId],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ results: rows });
        }
    );
});

// 7. Comments Endpoint (POST)
// GROUND-TRUTH: XSS-02 (stored) — içerik hiç sanitize edilmeden yazılıyor.
app.post('/api/comments', (req, res) => {
    const { productId, username, content } = req.body;
    db.run(
        "INSERT INTO comments (product_id, username, content) VALUES (?, ?, ?)",
        [productId || 1, username || "Anonim", content || ""],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Comment added", id: this.lastID });
        }
    );
});

// 8. Safe Control Group Endpoint
app.get('/api/safe-search', (req, res) => {
    const queryTerm = req.query.q || '';
    // Parameterized query control group scenario
    const query = `SELECT * FROM products WHERE name LIKE ?`;
    db.all(query, [`%${queryTerm}%`], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ results: rows });
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});