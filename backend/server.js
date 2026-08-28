require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes =
  require("./routes/authRoutes");

const postRoutes =
  require("./routes/postRoutes");

const userRoutes =
  require("./routes/userRoutes");

const notificationRoutes =
  require("./routes/notificationRoutes");

const chatRoutes =
  require("./routes/chatRoutes");

// ==========================================
// STORIES
// ==========================================

const storyRoutes =
  require("./routes/storyRoutes");


const app = express();

const PORT =
  process.env.PORT || 5000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);


// ==========================================
// INCREASE REQUEST SIZE LIMIT
// ==========================================

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);


// ==========================================
// TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message: "camPUs API is running",
  });
});


// ==========================================
// API ROUTES
// ==========================================


// AUTH

app.use(
  "/api/auth",
  authRoutes
);


// POSTS

app.use(
  "/api/posts",
  postRoutes
);


// USERS

app.use(
  "/api/users",
  userRoutes
);


// NOTIFICATIONS

app.use(
  "/api/notifications",
  notificationRoutes
);


// CHAT

app.use(
  "/api/chats",
  chatRoutes
);


// ==========================================
// STORIES
// ==========================================

app.use(
  "/api/stories",
  storyRoutes
);


// ==========================================
// ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    message:
      `Route not found: ${req.method} ${req.originalUrl}`,
  });
});


// ==========================================
// DATABASE + SERVER
// ==========================================

mongoose
  .connect(
    process.env.MONGO_URI
  )
  .then(() => {

    console.log(
      "MongoDB Connected Successfully 🍃"
    );

    app.listen(
      PORT,
      () => {

        console.log(
          `Server running at http://localhost:${PORT}`
        );

      }
    );

  })
  .catch((error) => {

    console.error(
      "MongoDB connection error:",
      error.message
    );

  });