import { useState } from "react";
import { Check, Zap, Crown, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "/month",
    credits: 100,
    description: "Perfect for trying Nova AI",
    icon: Sparkles,
    features: [
      "100 AI credits",
      "Chat Assistant",
      "Image Generation",
      "Code Generation",
      "Email Generator",
      "Blog Generator",
      "Summarizer",
      "History",
    ],
    button: "Current Plan",
    type: "free",
  },
  {
    name: "Basic",
    price: "₹199",
    period: "/month",
    credits: 500,
    description: "For regular AI users",
    icon: Zap,
    features: [
      "500 AI credits",
      "Everything in Free",
      "Higher usage limits",
      "Priority AI processing",
      "Extended history",
      "Faster generation",
    ],
    button: "Upgrade to Basic",
    type: "basic",
  },
  {
    name: "Premium",
    price: "₹499",
    period: "/month",
    credits: 2000,
    description: "For heavy AI users",
    icon: Crown,
    features: [
      "2,000 AI credits",
      "Everything in Basic",
      "Highest usage limits",
      "Priority processing",
      "Premium support",
      "Early access to new features",
    ],
    button: "Upgrade to Premium",
    type: "premium",
    popular: true,
  },
];

const Pricing = () => {
  const { user, token, refreshUser } = useAuth();

  const [loadingPlan, setLoadingPlan] = useState("");
  const [message, setMessage] = useState("");

  // =====================================
  // HANDLE PLAN UPGRADE
  // =====================================

  const handleUpgrade = async (plan) => {
    if (plan === "free") return;

    setLoadingPlan(plan);
    setMessage("");

    try {
      // =====================================
      // CREATE RAZORPAY ORDER
      // =====================================

      const response = await fetch(
        `${API_URL}/payment/create-order`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            plan,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to create payment order"
        );
      }

      // =====================================
      // CHECK RAZORPAY SCRIPT
      // =====================================

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout is not loaded. Please refresh the page."
        );
      }

      // =====================================
      // RAZORPAY OPTIONS
      // =====================================

      const options = {
        key: data.key,

        amount: data.order.amount,

        currency: data.order.currency,

        name: "Nova AI",

        description: `${data.plan.name} Plan`,

        order_id: data.order.id,

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },

        theme: {
          color: "#6366f1",
        },

        // =====================================
        // PAYMENT SUCCESS
        // =====================================

        handler: async function (paymentResponse) {
          try {
            console.log(
              "Razorpay payment successful:",
              paymentResponse
            );

            // =====================================
            // VERIFY PAYMENT
            // =====================================

            const verifyResponse = await fetch(
              `${API_URL}/payment/verify`,
              {
                method: "POST",

                headers: {
                  "Content-Type": "application/json",

                  Authorization: `Bearer ${token}`,
                },

                body: JSON.stringify({
                  razorpay_order_id:
                    paymentResponse.razorpay_order_id,

                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,

                  razorpay_signature:
                    paymentResponse.razorpay_signature,

                  plan,
                }),
              }
            );

            const verifyData =
              await verifyResponse.json();

            // =====================================
            // VERIFY RESPONSE
            // =====================================

            if (
              !verifyResponse.ok ||
              !verifyData.success
            ) {
              throw new Error(
                verifyData.message ||
                  "Payment verification failed"
              );
            }

            // =====================================
            // REFRESH USER
            // =====================================

            await refreshUser();

            // =====================================
            // SUCCESS MESSAGE
            // =====================================

            setMessage(
              `🎉 Payment successful! You are now on the ${data.plan.name} plan.`
            );
          } catch (error) {
            console.error(
              "Payment verification error:",
              error
            );

            setMessage(
              error.message ||
                "Payment verification failed."
            );
          }
        },

        // =====================================
        // PAYMENT MODAL DISMISSED
        // =====================================

        modal: {
          ondismiss: function () {
            setMessage("Payment cancelled.");
          },
        },
      };

      // =====================================
      // CREATE RAZORPAY INSTANCE
      // =====================================

      const razorpay =
        new window.Razorpay(options);

      // =====================================
      // PAYMENT FAILED
      // =====================================

      razorpay.on(
        "payment.failed",
        function (response) {
          console.log(
            "========== RAZORPAY PAYMENT FAILED =========="
          );

          console.log(
            "Code:",
            response.error?.code
          );

          console.log(
            "Description:",
            response.error?.description
          );

          console.log(
            "Reason:",
            response.error?.reason
          );

          console.log(
            "Source:",
            response.error?.source
          );

          console.log(
            "Step:",
            response.error?.step
          );

          console.log(
            "Full Razorpay Error:",
            JSON.stringify(
              response.error,
              null,
              2
            )
          );

          console.log(
            "=============================================="
          );

          setMessage(
            response.error?.description ||
              "Payment failed."
          );
        }
      );

      // =====================================
      // OPEN RAZORPAY
      // =====================================

      razorpay.open();
    } catch (error) {
      console.error(
        "Payment error:",
        error
      );

      setMessage(
        error.message ||
          "Unable to start payment."
      );
    } finally {
      setLoadingPlan("");
    }
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div style={styles.page}>

      {/* =====================================
          HEADER
      ===================================== */}

      <div style={styles.header}>

        <div>
          <h1 style={styles.title}>
            Choose Your Plan
          </h1>

          <p style={styles.subtitle}>
            Upgrade your Nova AI experience with
            more credits and features.
          </p>
        </div>

        {/* CURRENT PLAN */}

        <div style={styles.currentPlan}>

          <span style={styles.currentLabel}>
            Current Plan
          </span>

          <strong>
            {user?.plan
              ? user.plan.charAt(0).toUpperCase() +
                user.plan.slice(1)
              : "Free"}
          </strong>

        </div>
      </div>

      {/* =====================================
          MESSAGE
      ===================================== */}

      {message && (
        <div style={styles.message}>
          {message}
        </div>
      )}

      {/* =====================================
          PLANS
      ===================================== */}

      <div style={styles.plans}>

        {plans.map((plan) => {

          const Icon = plan.icon;

          const isCurrent =
            (user?.plan || "free").toLowerCase() ===
            plan.type;

          return (
            <div
              key={plan.name}
              style={{
                ...styles.card,

                ...(plan.popular
                  ? styles.popularCard
                  : {}),
              }}
            >

              {/* POPULAR BADGE */}

              {plan.popular && (
                <div style={styles.popularBadge}>
                  MOST POPULAR
                </div>
              )}

              {/* ICON */}

              <div style={styles.iconWrapper}>
                <Icon size={26} />
              </div>

              {/* PLAN NAME */}

              <h2 style={styles.planName}>
                {plan.name}
              </h2>

              {/* DESCRIPTION */}

              <p style={styles.description}>
                {plan.description}
              </p>

              {/* PRICE */}

              <div style={styles.price}>

                {plan.price}

                <span style={styles.priceSpan}>
                  {plan.period}
                </span>

              </div>

              {/* CREDITS */}

              <div style={styles.credits}>

                <Zap size={18} />

                <strong>
                  {plan.credits.toLocaleString()}
                </strong>

                <span>
                  AI credits
                </span>

              </div>

              {/* BUTTON */}

              <button
                disabled={
                  isCurrent ||
                  loadingPlan === plan.type
                }

                onClick={() =>
                  handleUpgrade(plan.type)
                }

                style={{
                  ...styles.button,

                  ...(isCurrent
                    ? styles.currentButton
                    : {}),

                  ...(plan.popular &&
                  !isCurrent
                    ? styles.popularButton
                    : {}),
                }}
              >
                {loadingPlan === plan.type
                  ? "Processing..."
                  : isCurrent
                  ? "Current Plan"
                  : plan.button}
              </button>

              {/* FEATURES */}

              <div style={styles.featureList}>

                {plan.features.map(
                  (feature) => (
                    <div
                      key={feature}
                      style={styles.feature}
                    >

                      <Check size={18} />

                      <span>
                        {feature}
                      </span>

                    </div>
                  )
                )}

              </div>

            </div>
          );
        })}

      </div>

      {/* =====================================
          CREDIT INFORMATION
      ===================================== */}

      <div style={styles.infoBox}>

        <Zap size={22} />

        <div>

          <strong>
            How AI Credits Work
          </strong>

          <p>
            Different AI tools consume different
            amounts of credits. Chat and
            summarization use 1 credit, code and
            blog generation use more, while image
            generation uses 5 credits.
          </p>

        </div>

      </div>

    </div>
  );
};

// =====================================
// STYLES
// =====================================

const styles = {
  page: {
    minHeight: "100vh",
    padding: "40px",
    background: "#f8fafc",
  },

  header: {
    maxWidth: "1150px",
    margin: "0 auto 35px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },

  title: {
    margin: 0,
    fontSize: "32px",
    fontWeight: "750",
    color: "#0f172a",
  },

  subtitle: {
    marginTop: "8px",
    color: "#64748b",
    fontSize: "15px",
  },

  currentPlan: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "14px 20px",
    minWidth: "150px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  currentLabel: {
    fontSize: "12px",
    color: "#94a3b8",
  },

  message: {
    maxWidth: "1150px",
    margin: "0 auto 25px",
    padding: "14px 18px",
    background: "#eef2ff",
    color: "#4338ca",
    borderRadius: "10px",
    border: "1px solid #c7d2fe",
  },

  plans: {
    maxWidth: "1150px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "24px",
    alignItems: "stretch",
  },

  card: {
    position: "relative",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "18px",
    padding: "30px",
    boxShadow:
      "0 8px 25px rgba(15, 23, 42, 0.05)",
  },

  popularCard: {
    border: "2px solid #6366f1",
    transform: "translateY(-8px)",
  },

  popularBadge: {
    position: "absolute",
    top: "-13px",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#6366f1",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: "700",
    padding: "6px 14px",
    borderRadius: "20px",
    whiteSpace: "nowrap",
  },

  iconWrapper: {
    width: "50px",
    height: "50px",
    borderRadius: "12px",
    background: "#eef2ff",
    color: "#4f46e5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "18px",
  },

  planName: {
    margin: 0,
    fontSize: "23px",
    color: "#0f172a",
  },

  description: {
    color: "#64748b",
    fontSize: "14px",
    minHeight: "42px",
  },

  price: {
    marginTop: "20px",
    fontSize: "36px",
    fontWeight: "750",
    color: "#0f172a",
  },

  priceSpan: {
    fontSize: "14px",
    fontWeight: "400",
    color: "#64748b",
    marginLeft: "4px",
  },

  credits: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    margin: "18px 0",
    color: "#4f46e5",
    fontSize: "14px",
  },

  button: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "10px",
    background: "#0f172a",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "650",
    cursor: "pointer",
  },

  popularButton: {
    background: "#6366f1",
  },

  currentButton: {
    background: "#e2e8f0",
    color: "#64748b",
    cursor: "not-allowed",
  },

  featureList: {
    marginTop: "25px",
    display: "flex",
    flexDirection: "column",
    gap: "13px",
  },

  feature: {
    display: "flex",
    alignItems: "flex-start",
    gap: "9px",
    fontSize: "14px",
    color: "#475569",
  },

  infoBox: {
    maxWidth: "1150px",
    margin: "35px auto 0",
    padding: "20px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    display: "flex",
    gap: "14px",
    color: "#4f46e5",
  },
};

export default Pricing;