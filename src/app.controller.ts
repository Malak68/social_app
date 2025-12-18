import express ,{Express, NextFunction}from "express";
import{Response,Request} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from"express-rate-limit";
import {config} from"dotenv";
import path from"node:path";
import { GlobalErrorHandler } from "./utils/response/err.response";

config({path:path.resolve("./config/.env.dev")});
import authRouter from"./modules/auth/auth.controller";
import connectDB from "./DB/connection";
const limiter=rateLimit({
    windowMs:15*60*1000,
    limit:100,
    message:{
        status:429,
        message:"too many requests,please try again later",
    }

});

export const bootstrap=()=>{
    const app:Express=express();
    const port:number=Number( process.env.PORT )|| 6000;
    app.use(cors(),express.json(),helmet());
    app.use(limiter);
    await connectDB();
    app.get("/",(req:Request,res:Response)=>
    {
        res.status(200).json({message:"welcome to social media app"})
    })
    app.use("/api/v1/auth",authRouter)
      app.use("{/*dummy}",(req:Request,res:Response)=>
    {
        res.status(404).json({message:"not found handler"})
    })
    app.use(GlobalErrorHandler);

    app.listen(port,()=>{
        console.log("server is running");
    })
}
export default bootstrap();