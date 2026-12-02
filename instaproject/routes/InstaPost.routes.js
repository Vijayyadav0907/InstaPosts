import express from "express";
import upload from "../middleware/multer.js";
import { createPost, deletePost, getAllPosts, updatePost } from "../controller/InstaPost.controller.js";

const router = express.Router();


router.post("/create-post",upload.single("image"), createPost);
router.get("/get-posts", getAllPosts);
router.delete("/delete-post/:id", deletePost);
router.patch("/update-post/:id",upload.single("image"), updatePost);



export default router;