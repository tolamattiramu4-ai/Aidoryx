import React, { useState } from "react";
import "../App.css";

const API_BASE_URL = "http://localhost:8000";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function RazorpayPayment() {
  const [amount, setAmount] = useState(49);
  const [purpose, setPurpose] = useState("Aidoryx Citizen Support");
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("");

  const handlePayment = async () => {
    try {
      setLoading(true);
      setPaymentStatus("");

      if (!amount || Number(amount) < 1) {
        setPaymentStatus("❌ Please enter a valid amount.");
        setLoading(false);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setPaymentStatus("❌ Razorpay SDK failed to load. Check internet.");
        setLoading(false);
        return;
      }

      const orderResponse = await fetch(
        `${API_BASE_URL}/api/razorpay/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Number(amount),
            purpose,
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(orderData.detail || "Failed to create Razorpay order.");
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Aidoryx",
        description: purpose,
        order_id: orderData.order_id,
        image: "/civixlogo.png",

        handler: async function (response) {
          try {
            const verifyResponse = await fetch(
              `${API_BASE_URL}/api/razorpay/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.detail || "Payment verification failed.");
            }

            setPaymentStatus(
              `✅ Payment successful. Payment ID: ${verifyData.payment_id}`
            );
          } catch (error) {
            setPaymentStatus(`❌ ${error.message}`);
          }
        },

        prefill: {
          name: "Aidoryx User",
          email: "user@example.com",
          contact: "9999999999",
        },

        notes: {
          project: "Aidoryx",
          purpose,
        },

        theme: {
          color: "#0ea5e9",
        },

        modal: {
          ondismiss: function () {
            setPaymentStatus("Payment popup closed.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setPaymentStatus(
          `❌ Payment failed: ${
            response.error.description || "Please try again."
          }`
        );
      });

      razorpay.open();
    } catch (error) {
      setPaymentStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="razorpay-page">
      <section className="razorpay-hero-card">
        <div className="razorpay-badge">💳 Secure Payment Gateway</div>

        <h1>
          Aidoryx <span>Payments</span>
        </h1>

        <p>
          Add secure Razorpay payments for citizen support, premium AI guidance,
          report downloads, donations, service charges, and NGO/civic support.
        </p>
      </section>

      <section className="razorpay-layout">
        <div className="razorpay-payment-card">
          <div className="payment-icon">💳</div>

          <h2>Make Payment</h2>

          <p className="payment-subtitle">
            Use Razorpay test mode first. After testing, replace test keys with
            live keys after Razorpay account activation.
          </p>

          <label>Payment Purpose</label>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Example: Aidoryx Citizen Support"
          />

          <label>Amount in ₹</label>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
          />

          <button onClick={handlePayment} disabled={loading}>
            {loading ? "Processing..." : `Pay ₹${amount}`}
          </button>

          {paymentStatus && <div className="payment-status">{paymentStatus}</div>}
        </div>

        <div className="razorpay-info-card">
          <h2>Payment Use Cases</h2>

          <div className="payment-use-item">
            <span>🤖</span>
            <div>
              <h4>Premium AI Guidance</h4>
              <p>Charge for advanced AI-based citizen assistance.</p>
            </div>
          </div>

          <div className="payment-use-item">
            <span>📄</span>
            <div>
              <h4>PDF Report Download</h4>
              <p>Allow payment before downloading reports or service documents.</p>
            </div>
          </div>

          <div className="payment-use-item">
            <span>❤️</span>
            <div>
              <h4>Donations</h4>
              <p>Accept public donations for citizen support initiatives.</p>
            </div>
          </div>

          <div className="payment-use-item">
            <span>🏢</span>
            <div>
              <h4>Service Access</h4>
              <p>Enable paid access to selected premium platform features.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default RazorpayPayment;