const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Always store uploads inside backend/uploads (not depending on where node is started)
const uploadDir = path.join(__dirname, "..", "uploads");

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Ensure uploads folder exists
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(
      null,
      Date.now() + path.extname(file.originalname)
    );
  },
});

// File filter (only images allowed)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const isValid = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  if (isValid) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, JPEG, PNG images allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
});

module.exports = upload;
