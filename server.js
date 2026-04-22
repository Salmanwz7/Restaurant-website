const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/HTML', express.static(path.join(__dirname, '..', 'html')));
app.use('/CSS', express.static(path.join(__dirname, '..', 'css')));
app.use('/JS', express.static(path.join(__dirname, '..', 'js')));
app.use('/Media', express.static(path.join(__dirname, '..', 'media')));

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "restaurant",
  port: 3306
});

db.connect(err => {
  if(err) {
      console.error("DB Connection Error:", err);
  } else {
      console.log("Connected to MySQL database");
  }
});

app.post('/reserve', (req, res) => {
  const { firstName, lastName, phone, date, time, guests } = req.body;
  const checkQuery = "SELECT * FROM reservations WHERE date=? AND time=?";

  db.query(checkQuery, [date, time], (err, results) => {
    if(err) return res.status(500).send("Database error");
    if(results.length > 0) return res.status(400).send("This time slot is already reserved");

    const insertQuery = "INSERT INTO reservations (firstName,lastName,phone,date,time,guests) VALUES (?,?,?,?,?,?)";
    db.query(insertQuery, [firstName,lastName,phone,date,time,guests], (err, result) => {
      if(err) return res.status(500).send("Failed to save reservation");
      res.send(`
        <h1>Reservation Successful!</h1>
        <p>Thank you ${firstName}, your table is booked for ${date} at ${time}.</p>
        <a href="/HTML/index.html">Return to Home</a>
      `);
    });
  });
});

app.post('/contact', (req, res) => {
    const { firstName, lastName, gender, mobile, dob, email, language, message } = req.body;

    const sql = `INSERT INTO messages (firstName, lastName, gender, mobile, dob, email, language, message) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const values = [firstName, lastName, gender, mobile, dob, email, language, message];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error sending message.");
        }
        res.send(`
            <h1>Thank you ${firstName}</h1>
            <p>We have received your message and will contact you soon.</p>
            <a href="/HTML/index.html">Return to Home</a>
        `);
    });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'HTML', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});