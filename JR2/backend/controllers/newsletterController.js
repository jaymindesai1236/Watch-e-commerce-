const NewsletterSubscriber = require("../models/NewsletterSubscriber");

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const subscribe = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      return res.json({ success: true, message: "You are already subscribed." });
    }

    await NewsletterSubscriber.create({ email });
    return res.status(201).json({ success: true, message: "Subscribed successfully." });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to subscribe.",
    });
  }
};

module.exports = { subscribe };

