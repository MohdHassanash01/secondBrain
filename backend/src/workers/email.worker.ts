import dotenv from "dotenv"
dotenv.config()
import { Worker} from "bullmq"
import { dbConnection } from "../config/config.js";
import { EMAIL_QUEUE } from "../queues/email.queue.js";
import { contentModel } from "../models/content.model.js";
import { transporter } from "../config/nodemailer.js";
import { connection } from "../config/redis.js";

import http from "http";

const PORT = Number(
  process.env.RENDER ? process.env.PORT : process.env.WORKER_PORT
) || 8080;

http
  .createServer((req, res) => {
    res.writeHead(200);
    res.end("worker alive");
  })
  .listen(PORT,"0.0.0.0",() => console.log(`Health server on ${PORT} for backgroud worker`));


dbConnection(process.env.MONGODB_URI as string);

const worker = new Worker(
  EMAIL_QUEUE,
  async (job) => {

    console.log("Processing Job", job.id);

    const { email, title, link, videoId } = job.data;
 
    try {
        
         const info = await transporter.sendMail({
    from: `"SecondBrain" <${process.env.SMTP_USER}>`, // sender address
    to: email, // list of recipients
    subject: `Reminder ${title}`, // subject line
     text: `Hi,\n\nDon't forget to watch: ${title}\n\nWatch here: ${link}\n\n— SecondBrain Team`,

     html: `
          <!DOCTYPE html>
          <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #111;">Video Reminder</h2>
              <p>Hi,</p>
              <p>Don't forget to watch: <strong>${title}</strong></p>
              <a href="${link}" style="display:inline-block; padding:10px 20px; background:#4F46E5; color:#fff; text-decoration:none; border-radius:5px; margin-top:10px;">
                Watch Now
              </a>
              <p style="margin-top: 30px; font-size: 12px; color: #999;">
                You're receiving this because you set a reminder on SecondBrain.
              </p>
            </body>
          </html>
        `,
         headers: {
          "List-Unsubscribe": `<mailto:${process.env.SMTP_USER}>`,
        },
  });


 console.log(info) 
  console.log(info.messageId);


await contentModel.findByIdAndUpdate(videoId, {
  reminderSent: true,
});

    } catch (error:any) {
        console.error("Error while sending mail:", error);

         console.error("Error while sending mail:", error.message);

    console.error("Full error:", JSON.stringify(error, null, 2));
    console.error("Stack:", error.stack);
    }

    
  },
  { connection },
);


worker.on("completed" , (job)=>{
    console.log(`Job ${job.id} completed ✅`)
})


worker.on("failed" , (job , err)=>{
    // @ts-ignore
    console.log(`Job ${job.id} Failed ❌` , err.message)
})

console.log("Worker started...");