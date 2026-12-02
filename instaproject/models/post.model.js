import mongoose from "mongoose";


const postSchema = new mongoose.Schema({

    image:{
        type:String,
        required:true
    },

      imageFileId: {
            type: String,
            required: true
        },

    caption:{
        type:String,


    }
},
{
    timestamps:true
    }
);

const Post = mongoose.model("Post",postSchema);
export default Post