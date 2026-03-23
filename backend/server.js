const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const adminRoutes = require("./routes/adminRoutes");
const staffRoutes = require("./routes/staffRoutes");
const notificationRoutes = require("./routes/notificationRoutes");


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/authority", staffRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", require("./routes/complaintRoutes"));
app.use("/api/notifications", notificationRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Return JSON errors for upload/multer failures instead of crashing nodemon
app.use((err, req, res, next) => {
  if (!err) return next();
  const isMulter =
    err instanceof multer.MulterError ||
    String(err.message || "").toLowerCase().includes("only jpg");
  res.status(isMulter ? 400 : 500).json({ message: err.message || "Server error" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.log(err));
