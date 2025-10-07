// server.js
// express: Web server banata hai
// fs: File system access (read/write JSON)
// path: File paths set karne ke liye
// multer: File uploads (especially image) ke liye

const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const app = express();

// Middleware
// public folder ko static folder bana diya.
// Is folder me HTML, CSS, JS, images accessible ho jaate hain directly from browser (/filename se).
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true })); // HTML form se data read karne ke liye.
app.use(express.json()); //JSON body parse karne ke liye (API requests mein useful).

// Multer setup for image upload
// destination: Uploaded image ko public/images/ folder me save karta hai
// filename: File name = current time + extension (e.g., 16978990293.jpg)
// upload.single("image"): 1 file image name se accept karta hai
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/images"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Custom middleware for logging
// Har incoming request ko log karta hai: Method + URL
// next() ka matlab hai agla middleware/route run karo
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/login.html"));
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  fs.readFile("users.json", "utf8", (err, data) => {
    if (err) return res.status(500).send("Error reading users");
    const users = JSON.parse(data);
    const user = users.find(
      (u) => u.username === username && u.password === password
    );
    if (user) res.redirect("/dashboard.html");
    else res.redirect("/error.html");
  });
});

app.post("/signup", (req, res) => {
  const { username, password } = req.body;
  fs.readFile("users.json", "utf8", (err, data) => {
    const users = JSON.parse(data || "[]");
    const exists = users.find((u) => u.username === username);
    if (exists) {
      res.send('<h2>User already exists!</h2><a href="/">Login</a>');
    } else {
      users.push({ username, password });
      fs.writeFile("users.json", JSON.stringify(users, null, 2), () => {
        res.redirect("/success.html");
      });
    }
  });
});

app.get("/products", (req, res) => {
  fs.readFile("product.json", "utf8", (err, data) => {
    res.json(JSON.parse(data || "[]"));
  });
});

app.get("/view", (req, res) => {
  const id = req.query.id;
  fs.readFile("product.json", "utf8", (err, data) => {
    const products = JSON.parse(data || "[]");
    const product = products.find((p) => p.id == id);
    if (product) {
      res.send(`
        <html>
          <head>
            <title>View Product</title>
            <link rel="stylesheet" href="/style.css">
            <style>
              .card {
                background: #fff;
                padding: 24px;
                border-radius: 16px;
                max-width: 400px;
                margin: 100px auto;
                box-shadow: 0 8px 24px rgba(0,0,0,0.2);
                text-align: center;
              }
              img {
                width: 100%;
                border-radius: 12px;
              }
              h2 {
                margin: 20px 0 10px;
              }
              .back, .logout-btn {
                display: inline-block;
                margin-top: 16px;
                padding: 8px 16px;
                border-radius: 8px;
                text-decoration: none;
                color: white;
              }
              .back {
                background-color: #0288d1;
                margin-right: 10px;
              }
              .logout-btn {
                background-color: #e53935;
              }
              .back:hover {
                background-color: #0277bd;
              }
              .logout-btn:hover {
                background-color: #c62828;
              }
            </style>
          </head>
          <body>
            <div class="card">
              <img src="/${product.image}" alt="product">
              <h2>${product.name}</h2>
              <p><strong>Price:</strong> ₹${product.price}</p>
              <a href="/dashboard.html" class="back">⬅ Back to Dashboard</a>
              <a href="/logout" class="logout-btn">🚪 Logout</a>
            </div>
          </body>
        </html>
      `);
    } else {
      res.send('<h2>Product Not Found</h2><a href="/dashboard.html">Back</a>');
    }
  });
});

app.post("/add", upload.single("image"), (req, res) => {
  const { name, price } = req.body;
  const imagePath = "images/" + req.file.filename;

  fs.readFile("product.json", "utf8", (err, data) => {
    const products = JSON.parse(data || "[]");
    const newProduct = {
      id: Date.now(),
      name,
      price,
      image: imagePath,
    };
    products.push(newProduct);
    fs.writeFile("product.json", JSON.stringify(products, null, 2), () => {
      res.redirect("/dashboard.html");
    });
  });
});

app.post("/multiple", upload.array("images", 5), (req, res) => {
  console.log(req.files);
  const username = req.body.username;
  const imagePaths = req.files.map((file) => "images/" + file.filename);
  fs.readFile("user2.json", "utf8", (err, data) => {
    const users = JSON.parse(data);
    const newUser = {
      username,
      images: imagePaths,
    };
    users.push(newUser);
    fs.writeFile("user2.json", JSON.stringify(users), (err) => {
      // res.send("upload succesfully");
      res.sendFile(path.join(__dirname, "public/userdashboard.html"));
    });
  });
});
app.get("/users", (req, res) => {
  fs.readFile("user2.json", "utf8", (err, data) => {
    res.json(JSON.parse(data));
  });
});
app.get("/logout", (req, res) => {
  res.redirect("/");
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
