import express from "express"
import { contentModel } from "../models/content.model.js"
import { userMiddleware } from "../middlewares/userMiddleware.js"
import { TagModel } from "../models/tags.model.js"
import { userModel } from "../models/user.model.js"
import { EMAIL_QUEUE, emailQueue } from "../queues/email.queue.js"
import { connection } from "../config/redis.js"

export const contentRouter = express.Router()

async function clearUserCache(userId: string) {
    await connection.del(
        `content:${userId}`,
        `youtube:${userId}`,
        `twitter:${userId}`
    );
}




contentRouter.post("/",userMiddleware,async function(req,res){

    console.log(req.method);
    
    const { title, link, type, tags, reminderAt } = req.body

    // console.log({ title, link, type, tags, reminderAt });

     const youtubePattern = /(youtube\.com|youtu\.be)/i;
    const twitterPattern = /(twitter\.com|x\.com)/i;

    if (type === "youtube" && !youtubePattern.test(link)) {
        return res.status(400).send({
            success: false,
            message: "Invalid link: does not match Youtube content type"
        });
    }

    if (type === "twitter" && !twitterPattern.test(link)) {
        return res.status(400).send({
            success: false,
            message: "Invalid link: does not match Twitter content type"
        });
    }
    

    try {
        const content = await contentModel.create({
            title,
            link,
            type,
            // @ts-ignore
            userId: req.userId,
            reminderAt
        })

        // console.log("tagss : ",tags);
        
           if (typeof tags === "string" && tags.trim() !== "") {
            let tag = await TagModel.findOne({ title: tags });

            if (!tag) {
                tag = await TagModel.create({ title: tags });
            }

            content.tags.push(tag._id);
            await content.save();
        }

        if (reminderAt) {
            //@ts-ignore
        const user = await userModel.findById( req.userId);

if (!user) {
    return res.status(404).json({
        message: "User not found"
    });
}

 const delay = new Date(reminderAt).getTime() - Date.now();

  console.log("Delay calculated (ms):", delay, "| Delay in minutes:", delay / 60000)  // ✅ NAYA - 3


await emailQueue.add(EMAIL_QUEUE, {
    videoId: content._id.toString(),
    email: user.email,
    title: content.title,
    link: content.link
}, {
    delay
});

console.log("Job added to queue successfully!")

        }
   
        if (content) {

            // @ts-ignore
           await clearUserCache(req.userId);

            res.status(201).send({
                success: true,
                message: "content is successfully created...",
                content
            })
        } else {
            res.send({
                message: "course is not created...",
            })
        }
    } catch (error) {
        res.status(500).send({
            message: "Internal server error",
            //@ts-ignore
            error: error.message
        })
    }
})




contentRouter.get("/allData",userMiddleware,async function(req,res){

    // console.log(req);

    try {

    // @ts-ignore
    const cacheKey = `content:${req.userId}`;
    

        // Check Redis first
        const cachedData = await connection.get(cacheKey);

        // console.log(cachedData);
        
        if (cachedData) {
            // console.log("✅ Cache Hit");

            return res.status(200).json({
                source: "redis",
                contents: JSON.parse(cachedData)
            });
        }

        // console.log("❌ Cache Miss");

        // fetch from mongoDB

        const contents = await contentModel.find({
            //@ts-ignore
            userId: req.userId
        }).populate("tags")
          .populate("userId")

   
            // 3. No content found
    if (contents.length === 0) {
      return res.status(404).json({
        message: "No content found for this user.",
      });
    }


  // Save in Redis for 5 minutes
        await connection.set(
            cacheKey,
            JSON.stringify(contents),
            "EX",
            300
        );

          return  res.status(200).send({
                message: "All content here",
                source: "mongoDb",
                contents
            })
    
    
    } catch (error:any) {
        return res.status(500).send({
            message: "Internal server error",
            error: error.message
        })
    }
})





contentRouter.delete("/:id",userMiddleware,async function(req,res){

    // console.log("request recivied");
    
     const id = req.params.id 
    try {
        
    const content = await contentModel.findOneAndDelete({
        _id: id, 
         //@ts-ignore
        userId: req.userId
    })

    if (content) {

          // @ts-ignore
           await clearUserCache(req.userId);

       return res.status(200).send({
            message: "content deleted successfully",
            content,
            success:true
        })
    }else{

       return res.status(404).send({
           message: "content not found or you are not authorized to delete it"
        })
    }


    } catch (error: any) {

        return res.status(500).send({
            message:"Internal server error",
            error: error.message
        })
        
    }

})



contentRouter.patch("/:id",userMiddleware,async function(req,res){

     const id = req.params.id 
      const { title, link,  type } = req.body

    try {
        
    const content = await contentModel.findOneAndUpdate({
        _id: id, 
         //@ts-ignore
        userId: req.userId
    },{
       title, link,  type 
    },{new : true}).populate("tags")

    if (content) {

          // @ts-ignore
           await clearUserCache(req.userId);

      return  res.status(200).send({
        success: true,
            message: "content updated successfully",
            content
        })
    }else{

       return res.status(404).send({
           message: "content not found or you are not authorized to update it"
        })
    }

    } catch (error: any) {

        res.status(500).send({
            message:"Internal server error",
            error: error.message
        })
        
    }

})



contentRouter.get("/type/:type",userMiddleware,async function(req,res){
    
    
     const type = req.params.type as string
    console.log(type);

    if (!type) {
        return res.status(400).send({
            message:"type is required"
        })
    }

    const allowedTypes = ["youtube", "twitter"];

if (!allowedTypes.includes(type)) {
    return res.status(400).json({
        message: "Invalid content type"
    });
}

    // @ts-ignore
    const cacheKey = `${type}:${req.userId}`;

    try {

        const cached = await connection.get(cacheKey);

if (cached) {

    // console.log("✅ Cache Hit");

    return res.status(200).json({
        hello: "hassan",
        source: "redis",
        contents: JSON.parse(cached)
    });

}
    // console.log("❌ Cache Miss");

        // Fetch from MongoDB
    const contents = await contentModel.find({
        type,
        //@ts-ignore
        userId: req.userId
    }).populate("tags")
          .populate("userId")

         // no content
          if(contents.length === 0){
             return res.status(200).json({
                source: "mongodb",
                message: "content not found",
                contents: []
            });
          }


    await connection.set(
    cacheKey,
    JSON.stringify(contents),
    "EX",
    300
     );

//   console.log("💾 Cached in Redis");

       return res.status(200).send({
        test: "123234545",
            source: "mongoDb",
            message:"data fetch successflly",
            contents
        })
    



    } catch (error:any) {
        
        res.status(500).send({
            message: "Internal server error",
            error: error.message as unknown
        })
    }


})



contentRouter.get("/:id",userMiddleware,async function(req,res){

    const id = req.params.id

try {
    const content = await contentModel.findOne({
        _id:id,
         //@ts-ignore
        userId: req.userId
    }).populate("tags")

    if (content) {
         res.status(200).send({
            message:"your content here",
            content
        })
    }else{

         res.status(200).send({
            message:"no content found for this user."
        })
    }

} catch (error:any) {
    res.status(500).send({
        message:"Internal server error",
        error: error.message
    })
}

})

