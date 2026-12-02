import Post from "../models/post.model.js";
import imagekit from "../config/Imagekit.js";
import { toFile } from "@imagekit/nodejs/index.js";


export const createPost = async (req, res)=>{
    try {

        const {caption} = req.body;
        const image = req.file;

        if(!image){
            return res.status(400).json({
                success:false,
                message:"Image is required"
            })
        }

        if(!caption){
            return res.status(400).json({
                success:false,
                message:"Caption is required"
            })


        }

        const file = await toFile(image.buffer, image.originalname);


        const result = await imagekit.files.upload({
            file,
            fileName:image.originalname,
            folder:"/instaproject",
            useUniqueFileName:true

        })

        console.log(result);
        

        const post = await Post.create({
            image:result.url,
            imageFileId:result.fileId,
            caption

        })

        return res.status(201).json({
            success:true,
            message:"Post created successfully",
            post
        })


        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error in creating post",
            error:error.message
        })
        
    }
}



export const getAllPosts = async (req, res)=>{
    try {

        const posts = await Post.find().sort({createdAt:-1});

        if(!posts){
            return res.status(404).json({
                success:false,
                message:"No posts found"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Posts fetched successfully",
            posts
        })
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error in getting posts",
            error:error.message
        })
        
    }
}


export const deletePost = async (req, res)=>{
    try {
        const {id} = req.params;
        const post = await Post.findById(id);

        if(!post){
            return res.status(404).json({
                success:false,
                message:"Post not found"
            })
        }

        await imagekit.files.delete(post.imageFileId);
        await Post.findByIdAndDelete(id);

        return res.status(200).json({
            success:true,
            message:"Post deleted successfully",
            post
        })
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error in deleting post",
            error:error.message
        })
    }
}


export const updatePost = async (req, res)=>{
    try {
        const {id} = req.params;
        const {caption} = req.body;
        const image = req.file;

        if(!image){
            return res.status(400).json({
                success:false,
                message:"Image is required"
            })
        }

        if(!caption){
            return res.status(400).json({
                success:false,
                message:"Caption is required"
            })
        }

        const post = await Post.findById(id);

        if(!post){
            return res.status(404).json({
                success:false,
                message:"Post not found"
            })
        }

        await imagekit.files.delete(post.imageFileId);

        const file = await toFile(image.buffer, image.originalname);

        const result = await imagekit.files.upload({
            file,
            fileName:image.originalname,
            folder:"/instaproject",
            useUniqueFileName:true

        })

        post.image = result.url;
        post.imageFileId = result.fileId;
        post.caption = caption;

        await post.save();

        return res.status(200).json({
            success:true,
            message:"Post updated successfully",
            post
        })
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error in updating post",
            error:error.message
        })
        
    }
        }
