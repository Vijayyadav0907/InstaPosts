import mongoose from "mongoose";
import "dotenv/config";


export const connectDB = async ()=>{
         try{

            const conn = await mongoose.connect(process.env.MONGO_URI);
            console.log(`MongoDB connected: ${conn.connection.host}`);

         }catch(err){
            console.error("Database connection failed:", err.message);
            throw new Error("Database connection failed");
         }
}