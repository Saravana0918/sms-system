require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;

// 🔥 MAIN ROUTE (Shopify webhook hit pannum)
app.post("/send-sms", async (req, res) => {
  try {
    console.log("📩 Webhook received:", JSON.stringify(req.body, null, 2));

    const order = req.body;

    let mobile = order.customer?.phone;

    if (!mobile) {
      console.log("❌ No phone number found");
      return res.status(200).json({ message: "No phone number" });
    }

    // 🔧 Clean mobile number (remove +, space, etc)
    mobile = mobile.replace(/\D/g, "");

    const name = order.customer?.first_name || "Customer";
    const order_id = order.name || "1234";

    console.log("📱 Mobile:", mobile);
    console.log("👤 Name:", name);
    console.log("🧾 Order ID:", order_id);

    // 🔥 MSG91 NEW FLOW API CALL
    const response = await axios.post(
      "https://control.msg91.com/api/v5/oneapi/api/flow/order-created-flow/run",
      {
        data: {
          sendTo: [
            {
              to: [
                {
                  mobiles: "91" + mobile, // ✅ IMPORTANT (India format)
                  variables: {
                    var1: {
                      type: "text",
                      value: name
                    },
                    var2: {
                      type: "text",
                      value: order_id
                    }
                  }
                }
              ]
            }
          ]
        }
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_KEY,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("✅ MSG91 Response:", response.data);

    res.json({
      success: true,
      msg91: response.data
    });

  } catch (error) {
    console.error("❌ SMS ERROR:");
    console.error(error.response?.data || error.message);

    res.status(500).json({
      success: false,
      error: error.response?.data || error.message
    });
  }
});

// 🧪 TEST ROUTE
app.get("/", (req, res) => {
  res.send("🚀 SMS Server Running");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});