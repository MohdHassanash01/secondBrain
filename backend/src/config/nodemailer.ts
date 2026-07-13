
import nodemailer from "nodemailer"

import dotenv from "dotenv"

dotenv.config()


// Create a transporter using SMTP
export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});



export async function emailServer(){
    try {
  await transporter.verify();
  console.log("Server is ready to take our messages");
} catch (err) {
  console.error("Verification failed:", err);
}
}
