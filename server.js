import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const razorpay = new Razorpay({
  key_id: process.env.RZP_KEY_ID,
  key_secret: process.env.RZP_KEY_SECRET,
});

app.post("/create-order", async (req, res) => {
  const { amount, courseId, userId } = req.body;

  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `course_${courseId}_user_${userId}`,
  });

  res.json(order);
});

app.post("/verify", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const sign = razorpay_order_id + "|" + razorpay_payment_id;
  const expected = crypto
    .createHmac("sha256", process.env.RZP_KEY_SECRET)
    .update(sign)
    .digest("hex");

  if (expected === razorpay_signature) {
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false });
  }
});

app.get("/", (req, res) => res.send("Backend running"));

app.listen(process.env.PORT || 3000);
console.log(`Server running on port ${process.env.PORT || 3000}`);