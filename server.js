require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();

const EMAIL_USER = (process.env.EMAIL_USER || "").trim();
// Gmail "App Password" is often shown with spaces; Nodemailer expects the raw value.
const EMAIL_PASS = (process.env.EMAIL_PASS || "").replace(/\s+/g, "");
const PORT = process.env.PORT || 5000;

if (!EMAIL_USER || !EMAIL_PASS) {
  throw new Error(
    'Missing EMAIL_USER / EMAIL_PASS. Ensure you have a ".env" file with both values, and restart the server.'
  );
}

app.use(cors());
app.use(express.json());

// Configure your transporter — swap credentials via env vars
const transporter = nodemailer.createTransport({
  service: "gmail", // or use host/port for custom SMTP
  auth: {
    user: EMAIL_USER, // your Gmail address
    pass: EMAIL_PASS, // App Password (not your Gmail password)
  },
});

app.post("/api/contact", async (req, res) => {
  const { name, email, phone, company, purpose, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  const mailOptions = {
    from: `"Portfolio Contact" <${EMAIL_USER}>`,
    to: EMAIL_USER, // receives the mail
    replyTo: email,
    subject: `New ${purpose || "Inquiry"} from ${name}`,
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #f0f0f0; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); padding: 40px 32px; border-bottom: 1px solid #e94560;">
          <h1 style="margin: 0; font-size: 24px; color: #e94560; letter-spacing: 2px; text-transform: uppercase;">New Message</h1>
          <p style="margin: 8px 0 0; color: #aaa; font-size: 14px;">From your portfolio contact form</p>
        </div>
        <div style="padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; width: 120px;">Name</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #f0f0f0; font-size: 15px;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Email</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #f0f0f0; font-size: 15px;"><a href="mailto:${email}" style="color: #e94560;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Phone</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #f0f0f0; font-size: 15px;">${phone || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Company</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #f0f0f0; font-size: 15px;">${company || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Purpose</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #222; color: #f0f0f0; font-size: 15px;">
                <span style="background: #e94560; color: white; padding: 3px 10px; border-radius: 20px; font-size: 13px;">${purpose || "General"}</span>
              </td>
            </tr>
          </table>
          <div style="margin-top: 24px;">
            <p style="margin: 0 0 12px; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Message</p>
            <div style="background: #111; border: 1px solid #222; border-radius: 8px; padding: 20px; color: #ddd; line-height: 1.7; font-size: 15px; white-space: pre-wrap;">${message}</div>
          </div>
        </div>
        <div style="padding: 20px 32px; background: #111; border-top: 1px solid #222; font-size: 12px; color: #555; text-align: center;">
          Sent via your portfolio contact form • ${new Date().toLocaleString()}
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Message sent successfully!" });
  } catch (err) {
    console.error("Nodemailer error:", err);
    res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
