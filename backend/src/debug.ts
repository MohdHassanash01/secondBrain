// debug.ts
import { emailQueue } from "./queues/email.queue.js";

const delayed = await emailQueue.getDelayed();
const waiting = await emailQueue.getWaiting();
const active = await emailQueue.getActive();

console.log("Delayed:", delayed.map(j => ({id: j.id, data: j.data})));
console.log("Waiting:", waiting.length);
console.log("Active:", active.length);


const completed = await emailQueue.getCompleted();
const failed = await emailQueue.getFailed();

console.log("Completed:", completed.map(j => ({id: j.id, data: j.data})));


console.log("Failed:", failed.map(j => ({id: j.id, data: j.data, reason: j.failedReason})));



completed.forEach(j => {
    console.log({
        id: j.id,
        finishedOn: j.finishedOn ? new Date(j.finishedOn).toLocaleString() : null,
        processedOn: j.processedOn ? new Date(j.processedOn).toLocaleString() : null,
        returnvalue: j.returnvalue,
        data: j.data
    });
});

const delayedJobs = await emailQueue.getDelayed();
for (const j of delayedJobs) {
    const delay = j.opts.delay || 0;
    const dueTime = new Date(j.timestamp + delay);
    console.log(`Job ${j.id} due at:`, dueTime.toLocaleString());
}