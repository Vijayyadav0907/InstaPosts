import express from "express";
import morgan from "morgan";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import InstaPostRoutes from "./routes/InstaPost.routes.js";
import cors from "cors";

const app = express();
connectDB();


// middlewares

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));


//cors

app.use(cors({
    origin:[
        "https://my-project-myproject.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    methods:["GET","POST","PUT","PATCH","DELETE"],
    credentials:true
}));


// routes
app.use("/api/v1", InstaPostRoutes);



app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
