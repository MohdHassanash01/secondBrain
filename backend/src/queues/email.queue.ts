
import { Queue } from "bullmq";
import {connection} from "../config/redis.js"

export const EMAIL_QUEUE = "emailQueue"

export const emailQueue = new Queue(EMAIL_QUEUE,{connection})