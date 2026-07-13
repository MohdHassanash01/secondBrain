

import mongoose  from "mongoose";

enum contentTypes {
    Youtube = "youtube",
    Twitter = "twitter",   
}

const contentSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true,
        trim: true,
        index: true
    },
    link: {
        type: String,
        required: true
    },

    type:{
         type: String,
         required:true,
         enum: Object.values(contentTypes)
    },

    tags:[{type: mongoose.Schema.Types.ObjectId, ref:"tags"}],

    userId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
        index: true
    },

       reminderAt: {
      type: Date,
      default: null
    },

    reminderSent: {
      type: Boolean,
      default: false,
    },

}, {
    timestamps:true
})


export const contentModel = mongoose.model("content",contentSchema)

