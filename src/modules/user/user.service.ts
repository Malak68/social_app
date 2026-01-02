import { Request,Response } from "express";

import { IUser, usermodel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import { IAuthrequest } from "../../middelwares/authentication.middleware";
import { logoutdto } from "./user.dto";
import { creatRevokedToken, logoutEnum } from "../../utils/security/token";
import { number } from "zod";
import { UpdateQuery } from "mongoose";
import { uploadfile, uploadfiles, uploadlargefile } from "../../utils/multer/s3.config";

 class Userservice {
    private usermodel=new UserRepository(usermodel);
    constructor() {};
    getprofile=async(req:Request,res:Response):Promise<Response>=>
    {  
        return res.status(200).json({message:"done",data:{user:req.user,decoded:req.decoded}})
    };


     logout=async(req:Request,res:Response):Promise<Response>=>
    {   const {flag}:logoutdto=req.body;
     let statuscode:number=200;
     const update:UpdateQuery<IUser>={};
     switch(flag){
        case logoutEnum.ONLY:
            await creatRevokedToken(req.decoded );
            statuscode=201;
            break;
            case logoutEnum.ALL:
            update.ChangedCredentialsTime=new Date();
            statuscode=200;
            break;
            default:
                break;
     }
     await this._usermodel.updateone(filter:{_id:req.decoded?._id},update)
        return res.status(statuscode).json({message:"done"})
    }


    profileImage=async(req:Request,res:Response):Promise<Response>=>
    {    const key = await uploadfile({path:`users/${req.decoded?.id}`,file:req.file as
    Express.Multer.File});
    const key = await uploadlargefile({path:`users/${req.decoded?.id}`,file:req.file as
    Express.Multer.File})
    await this._userModel.updateone({
        filter:{_id:req.decoded?._id},
        update:{
            profileImage:key,
        },

    });
        return res.status(200).json({message:"done",key})
    }




    convertImage=async(req:Request,res:Response):Promise<Response>=>
    {   const urls= await uploadfiles({
        files:req.files as Express.Multer.File[],
        path:`users/${req.decoded?._id}/cover`,
    })
        return res.status(200).json({message:"done",key})
    }
 }
 export  default new Userservice();