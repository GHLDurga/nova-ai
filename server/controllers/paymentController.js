const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/User");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PLANS = {
  basic: {
    name: "Basic",
    price: 199,
    credits: 500,
  },

  premium: {
    name: "Premium",
    price: 499,
    credits: 2000,
  },
};

// ======================================================
// CREATE RAZORPAY ORDER
// ======================================================
const createOrder = async (req, res) => {
  try {
    const { plan } = req.body;

    // Validate plan
    if (!plan || !PLANS[plan]) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan",
      });
    }

    const selectedPlan = PLANS[plan];

    // Create Razorpay order
    const options = {
      amount: selectedPlan.price * 100,
      currency: "INR",

      receipt: `nova_${Date.now()}`,

      notes: {
        userId: req.user._id.toString(),
        plan: plan,
      },
    };

    const order = await razorpay.orders.create(options);

    console.log("Razorpay order created:", order.id);

    return res.status(200).json({
      success: true,

      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },

      plan: {
        name: selectedPlan.name,
        price: selectedPlan.price,
        credits: selectedPlan.credits,
        type: plan,
      },

      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create payment order",
    });
  }
};

// ======================================================
// VERIFY PAYMENT
// ======================================================
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      plan,
    } = req.body;

    // --------------------------------------------------
    // 1. Validate request
    // --------------------------------------------------
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !plan
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment details",
      });
    }

    // --------------------------------------------------
    // 2. Validate plan
    // --------------------------------------------------
    if (!PLANS[plan]) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan",
      });
    }

    const selectedPlan = PLANS[plan];

    // --------------------------------------------------
    // 3. Generate expected Razorpay signature
    // --------------------------------------------------
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        `${razorpay_order_id}|${razorpay_payment_id}`
      )
      .digest("hex");

    // --------------------------------------------------
    // 4. Compare signatures
    // --------------------------------------------------
    const signaturesMatch = crypto.timingSafeEqual(
      Buffer.from(generatedSignature),
      Buffer.from(razorpay_signature)
    );

    if (!signaturesMatch) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      });
    }

    // --------------------------------------------------
    // 5. Fetch Razorpay order from Razorpay
    // --------------------------------------------------
    const order = await razorpay.orders.fetch(
      razorpay_order_id
    );

    if (!order) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order not found",
      });
    }

    // --------------------------------------------------
    // 6. Verify order belongs to current user
    // --------------------------------------------------
    const orderUserId = order.notes?.userId;

    if (
      !orderUserId ||
      orderUserId !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Payment order does not belong to this user",
      });
    }

    // --------------------------------------------------
    // 7. Verify plan stored in Razorpay order
    // --------------------------------------------------
    const orderPlan = order.notes?.plan;

    if (orderPlan !== plan) {
      return res.status(400).json({
        success: false,
        message: "Payment plan mismatch",
      });
    }

    // --------------------------------------------------
    // 8. Verify amount
    // --------------------------------------------------
    const expectedAmount = selectedPlan.price * 100;

    if (Number(order.amount) !== expectedAmount) {
      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch",
      });
    }

    // --------------------------------------------------
    // 9. Verify currency
    // --------------------------------------------------
    if (order.currency !== "INR") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment currency",
      });
    }

    // --------------------------------------------------
    // 10. Fetch payment from Razorpay
    // --------------------------------------------------
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (!payment) {
      return res.status(400).json({
        success: false,
        message: "Payment not found",
      });
    }

    // --------------------------------------------------
    // 11. Verify payment belongs to this order
    // --------------------------------------------------
    if (payment.order_id !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Payment does not belong to this order",
      });
    }

    // --------------------------------------------------
    // 12. Verify payment amount
    // --------------------------------------------------
    if (Number(payment.amount) !== expectedAmount) {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match plan price",
      });
    }

    // --------------------------------------------------
    // 13. Verify payment status
    // --------------------------------------------------
    if (payment.status !== "captured") {
      return res.status(400).json({
        success: false,
        message: `Payment is not captured. Current status: ${payment.status}`,
      });
    }

    // --------------------------------------------------
    // 14. Find user
    // --------------------------------------------------
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // --------------------------------------------------
    // 15. Upgrade user
    // --------------------------------------------------
    user.plan = plan;
    user.credits = selectedPlan.credits;
    user.creditsUsed = 0;

    await user.save();

    console.log(
      `User ${user.email} upgraded to ${selectedPlan.name}`
    );

    // --------------------------------------------------
    // 16. Success response
    // --------------------------------------------------
    return res.status(200).json({
      success: true,

      message: `Payment successful. You are now on the ${selectedPlan.name} plan.`,

      plan: {
        name: selectedPlan.name,
        type: plan,
        price: selectedPlan.price,
        credits: selectedPlan.credits,
      },
    });
  } catch (error) {
    console.error("Verify payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};