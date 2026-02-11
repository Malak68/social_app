import express ,{Express, NextFunction, response}from "express";
import{Response,Request} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from"express-rate-limit";
import {config} from"dotenv";
import path from"node:path";
import { BadRequestException, GlobalErrorHandler } from "./utils/response/err.response";
import { Server}from"socket.io";

config({path:path.resolve("./config/.env.dev")});
import authRouter from"./modules/auth/auth.controller";
import postRouter from"./modules/post/post.controller";
import userRouter from"./modules/user/user.controller";
import connectDB from "./DB/connection";
import { createGetpresignedUrl, deletefile, deletefiles, getFile } from "./utils/multer/s3.config";
import { promisify } from "node:util";
import { pipeline } from "node:stream";
import { GenderEnum, HuserDocument, usermodel, usermodel } from "./DB/models/user.model";
import { UserRepository } from "./DB/repository/user.repository";
import { Socket } from "node:dgram";
import { decodedtoken, tokentypeEnum } from "./utils/security/token";
import{chatRouter} from"./modules/chat/chat.controller";
const createS3writestreampipe=promisify(pipeline);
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
    app.get("/uploads/*path",(req,res)=>{
        const{downloadName}=req.query;
        const path=req.params as unknown as {path:string[]};
        const key=path.join("/");
        const s3Response=await getFile({key});
         if(!s3Response.Body)
        throw new BadRequestException("fail  to fetch asset");
        res.setHeader("content-type",s3Response.ContentType || "application/octet-stream")
        if(downloadName)
            res.setHeader("content-disposition",`attachment;filename="${downloadName}"`);

       return await createS3writestreampipe(s3Response.Body as NodeJS.ReadableStream,res);
       
    });
    app.get("test-s3",async(req:Request,res:Response)=>{
        const{key}=req.query as {key:string};
        const results=await deletefile({key:key as string});
        return res.status(200).json({message:"done",results});

    });
     app.get("test",async(req:Request,res:Response)=>{
       const results= await deletefiles({
        urls:["path"]
       });
       return res.status(200).json({message:"done",results})
    });
    app.use("/api/auth",authRouter);
    app.use("/api/post",postRouter);
    app.use("/api/user",userRouter);
     app.use("/api/chat",chatRouter);
    app.get("/uploads/pre-signed/*path",(req,res)=>{
       
        const path=req.params as unknown as {path:string[]};
        const key=path.join("/");
        const url=await createGetpresignedUrl({key})
       
       return res.status(200).json({url});
       
    })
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

   
   

   const httpserver= app.listen(port,()=>{
        console.log("server is running");
    });
     const io=new Server(httpserver,{cors:{origin:"*"},});

interface IAuthSocket extends Socket{
  credentials?:{
    user:Partial<HuserDocument>;
    decoded:JwtPayload;
  }
  

     };
     const connectedsockets= new Map<string,string>();
     io.use( async(socket:IAuthSocket,next)=>{
        try{ const{user,decoded}=await decodedtoken({authorization:socket.handshake.auth.authorization,
            tokentype:tokentypeEnum.ACCESS
        });
        
        console.log({user,decoded});
        const usertabs=connectedsockets.get(user._id.toString()) || [];
        usertabs.push(socket.id);
        connectedsockets.set(user._id.toString(),socket.id)

        }catch(error:any)
        {  next(error);

        }
       
     });
     io.on("connection",(socket)=>{
        let connectedSocket:String[]=[];
        connectedSocket.push(socket.id);
        // io.to(connectedSockets[connectedSockets.length - 3] as string).emit(
    //   "product",
    //   { id: 1, this: "product1", price: 14451 },
    //   (res: Response) => {
    //     console.log(res);
    //   },
    // );
        console.log(socket);
        socket.on("say hii",(data,callback)=>{
            console.log({data});
            callback("hi from backend i received all data")
        })
        io.emit("product",{id:1,title:"app laptop",price:300000})
        socket.on("disconnect",()=>{console.log(`logout from:${socket.id}`)})
     });
     io.of("/admin").on("connection",(socket)=>{
        console.log("admin connection",socket.id)
     })
}


export default bootstrap();