const express   = require("express");
const dotenv    = require("dotenv");
const cors      = require("cors");
const connectDB = require("./src/config/db");
const Booking   = require("./src/models/Booking");
const { sendBookingEmails } = require("./mailer");

dotenv.config();

// TEMP DEBUG
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS);
const app = express();

// ── Middleware ──────────────────────────────
app.use(cors());
app.use(express.json());

// ── DB Connect ──────────────────────────────
connectDB();

// ── Routes ──────────────────────────────────
app.get("/", (req, res) => {
  res.send("Pooja Travels Backend Running ✅");
});

app.post("/api/booking", async (req, res) => {
  try {
    console.log("📦 Body received:", req.body) // ADD THIS

    const {
      empName, cellNo, employeeEmail,
      pickupAddress, pickupDateTime,
      dropAddress, dropDate,
      carType, remarks
    } = req.body;

    const booking = new Booking({
      empName, cellNo, employeeEmail,
      pickupAddress, pickupDateTime,
      dropAddress, dropDate,
      carType, remarks
    });
    await booking.save();
    console.log("✅ Saved to MongoDB")  // ADD THIS

    await sendBookingEmails({
      empName, cellNo, employeeEmail,
      pickupAddress, pickupDateTime,
      dropAddress, dropDate,
      carType, remarks
    });
    console.log("✅ Emails sent")  // ADD THIS

    res.status(201).json({ success: true, message: "Booking saved and emails sent!" });

  } catch (err) {
    console.error("❌ FULL ERROR:", err) // ADD THIS — shows full error
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Start Server ────────────────────────────
app.listen(process.env.PORT || 3000, () => {
  console.log(`🚀 Server running on port ${process.env.PORT || 3000}`);
});