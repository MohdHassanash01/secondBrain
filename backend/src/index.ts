
import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { userRouter } from "./routes/user.js"
import { contentRouter } from "./routes/content.js"
import { shareRouter } from "./routes/sharebrain.js"
import { dbConnection } from "./config/config.js"
import { filterRouter } from "./routes/filter.js"
import { userMiddleware } from "./middlewares/userMiddleware.js"
import { userInfo } from "./routes/userInfo.js"
import { LinkRouter } from "./routes/link.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const MONGODB_URL = process.env.MONGODB_URI as string

import path, { dirname } from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// console.log({port:process.env.PORT,
//  MONGODB_URL : process.env.MONGODB_URI as string

// });

// app.use((req, res, next) => {
//   console.log("Incoming Request =>", {
//     method: req.method,
//     url: req.url,
//     headers: req.headers,
//     body: req.body
//   });
//   next();
// });

app.use(cors({
  origin: "*", 
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(express.static(path.join(__dirname,"public")))

app.use("/api/v1",userRouter)

app.use("/api/v1/profile",userMiddleware,userInfo)

app.use("/api/v1/content",userMiddleware,contentRouter)

app.use("/api/v1/links", userMiddleware ,LinkRouter)

app.use("/api/v1/brain", shareRouter)

app.use("/api/v1/filter",userMiddleware,filterRouter)

console.log(__dirname);


app.get("/*splat", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})


app.listen(PORT, function(){
    dbConnection(MONGODB_URL)
    console.log(`server is running on PORT ${PORT}`);
    
})