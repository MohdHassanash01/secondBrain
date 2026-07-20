import {Redis} from "ioredis"
import dotenv from "dotenv"

dotenv.config()

export const connection = new Redis(process.env.REDIS_URL! ,
    {maxRetriesPerRequest: null}
);



connection.on("connect", () => {
    console.log("✅ Redis: connected")
})

connection.on("ready", () => {
    console.log("✅ Redis: ready to use")
})

connection.on("error", (err) => {
    console.error("❌ Redis error:", err.message)
})

connection.on("close", () => {
    console.log("⚠️ Redis: connection closed")
})

connection.on("reconnecting", () => {
    console.log("🔄 Redis: reconnecting...")
})
