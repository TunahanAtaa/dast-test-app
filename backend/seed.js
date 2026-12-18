const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const DB_PATH = './database.sqlite';

// Remove existing database to ensure a clean state
if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('Eski veritabanı silindi.');
}

const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
    // 1. Users Table
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, password TEXT, email TEXT)");
    
    // 2. Products Table
    db.run("CREATE TABLE products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, description TEXT, price REAL)");
    
    // 3. Comments Table
    db.run("CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER, username TEXT, content TEXT)");

    // Insert Default Users
    db.run("INSERT INTO users (username, password, email) VALUES ('admin', 'admin123', 'admin@vuln.local')");
    db.run("INSERT INTO users (username, password, email) VALUES ('testuser', 'testpass', 'test@vuln.local')");
    db.run("INSERT INTO users (username, password, email) VALUES ('developer', 'devpass', 'dev@vuln.local')");

    // Insert Default Products
    db.run("INSERT INTO products (name, description, price) VALUES ('Siber Kitap', 'Siber güvenlik temel kavramları', 29.99)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Seyyah Pusula', 'DAST testleri için özel araç', 99.99)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Gelişmiş Tarayıcı', 'Otomatik zafiyet tespit yazılımı', 199.99)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Temel Eğitim Seti', 'React ve Node.js güvenlik prensipleri', 49.99)");
    db.run("INSERT INTO products (name, description, price) VALUES ('Test Ürünü', 'Otomatik tarama testleri için örnek ürün', 9.99)");

    // Insert Default Comments
    db.run("INSERT INTO comments (product_id, username, content) VALUES (1, 'testuser', 'Çok faydalı bir kitap.')");
    db.run("INSERT INTO comments (product_id, username, content) VALUES (2, 'developer', 'Araç tam istediğim gibi çalışıyor.')");
    
    console.log('Veritabanı oluşturuldu ve test verileri başarıyla eklendi.');
});

db.close();
