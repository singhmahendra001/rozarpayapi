// import express from "express";
// import Razorpay from "razorpay";
// import crypto from "crypto";
// import cors from "cors";
// import dotenv from "dotenv";

// dotenv.config();
// const app = express();
// app.use(cors());
// app.use(express.json());

// const razorpay = new Razorpay({
//   key_id: process.env.RZP_KEY_ID,
//   key_secret: process.env.RZP_KEY_SECRET,
// });

// app.post("/create-order", async (req, res) => {
//   const { amount, courseId, userId } = req.body;

//   const order = await razorpay.orders.create({
//     amount,
//     currency: "INR",
//     receipt: `course_${courseId}_user_${userId}`,
//   });

//   res.json(order);
// });

// app.post("/verify", (req, res) => {
//   const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//   const sign = razorpay_order_id + "|" + razorpay_payment_id;
//   const expected = crypto
//     .createHmac("sha256", process.env.RZP_KEY_SECRET)
//     .update(sign)
//     .digest("hex");

//   if (expected === razorpay_signature) {
//     res.json({ success: true });
//   } else {
//     res.status(400).json({ success: false });
//   }
// });

// // app.get("/", (req, res) => res.send("Backend running"));
// app.get("/", (req, res) => {
//   console.log("Root endpoint hit");
//   res.send("Backend running");
// });

// app.listen(process.env.PORT || 3000);
// console.log(`Server running on port ${process.env.PORT || 3000}`);




//---xxxxxxxxxxx--------------xxxxxxxxxxxxx



import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 Validate env at startup
if (!process.env.RZP_KEY_ID || !process.env.RZP_KEY_SECRET) {
  console.error("❌ Razorpay keys missing in .env file");
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id: process.env.RZP_KEY_ID,
  key_secret: process.env.RZP_KEY_SECRET,
});

// 🔹 Create Order API
app.post("/create-order", async (req, res) => {
  try {
    const { amount, courseId, userId } = req.body;

    if (!amount || !courseId || !userId) {
      console.warn("⚠️ Missing fields:", req.body);
      return res.status(400).json({ error: "amount, courseId, userId are required" });
    }

    const order = await razorpay.orders.create({
      amount: amount, // already in paise ideally
      currency: "INR",
      receipt: `course_${courseId}_user_${userId}`,
    });

    console.log("✅ Order created:", order.id);
    res.json(order);

  } catch (err) {
    console.error("❌ Error creating order:", err);
    res.status(500).json({
      error: "Failed to create order",
      message: err.message,
    });
  }
});

// 🔹 Verify Payment API
app.post("/verify", (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      console.warn("⚠️ Missing verify fields:", req.body);
      return res.status(400).json({ error: "Invalid verification data" });
    }

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto
      .createHmac("sha256", process.env.RZP_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expected === razorpay_signature) {
      console.log("✅ Payment verified:", razorpay_payment_id);
      res.json({ success: true });
    } else {
      console.warn("❌ Signature mismatch");
      res.status(400).json({ success: false, error: "Signature mismatch" });
    }

  } catch (err) {
    console.error("❌ Error verifying payment:", err);
    res.status(500).json({ error: "Verification failed", message: err.message });
  }
});

// 🔹 Health Check
// app.get("/", (req, res) => res.send("Backend running"));
app.get("/", (req, res) => {
  console.log("🔥 Root endpoint hit");
  res.send("Backend running 🔥");
});


// 🔹 Global error handler (last middleware)
app.use((err, req, res, next) => {
  console.error("🔥 Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Your Server running on port 🔥 ${PORT}`));
