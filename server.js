require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;

// 🔥 Main SMS API route
app.post("/send-sms", async (req, res) => {
  try {
    const order = req.body;

    const mobile = order.customer?.phone || "9999999999";
    const name = order.customer?.first_name || "Customer";
    const order_id = order.name || "1234";
    const status = "order_created";

    if (!mobile) {
      return res.status(400).json({ error: "Mobile number missing" });
    }

    let template_id = "";
    let message = "";

    // 🎯 Status based message
    if (status === "design_done") {
      message = `Hello ${name}, your order #${order_id} design is completed. - NextPrint`;
    } else if (status === "printing_done") {
      message = `Hello ${name}, your order #${order_id} printing is completed. - NextPrint`;
    } else if (status === "stitching_done") {
      message = `Hello ${name}, your order #${order_id} stitching is completed. - NextPrint`;
    } else if (status === "shipped") {
      message = `Hello ${name}, your order #${order_id} has been shipped. - NextPrint`;
    } else {
      message = `Hello ${name}, your order #${order_id} status updated. - NextPrint`;
    }

    // 📲 MSG91 API call
    const response = await axios.post(
      "https://api.msg91.com/api/v5/flow/",
      {
        sender: process.env.MSG91_SENDER_ID,
        route: "4",
        country: "91",
        sms: [
          {
            message: message,
            to: [mobile]
          }
        ]
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_KEY,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("SMS Sent:", response.data);

    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error("SMS Error:", error.response?.data || error.message);
    res.status(500).json({ error: "SMS failed" });
  }
});

// 🧪 Test route
app.get("/", (req, res) => {
  res.send("SMS Server Running 🚀");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});