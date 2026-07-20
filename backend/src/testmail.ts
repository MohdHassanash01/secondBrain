// testMail.ts
import { transporter, emailServer } from "./config/nodemailer.js";

await emailServer(); // verify() call karega

// agar verify pass ho jaye, direct email bhejne ki koshish karo:
const info = await transporter.sendMail({
  from: `"SecondBrain" <${process.env.SMTP_USER}>`,
  to: process.env.SMTP_USER,
  subject: "Test email",
  text: "Testing SMTP directly"
});
console.log("Sent:", info.messageId);