import { Request,Response } from "express";
import { ILogindto, ISignupDto } from "./auth.dto";
import * as validators from"./auth.validation"
import { BadRequestException, ConfligException, NotFoundException } from "../../utils/response/err.response";
import { json } from "zod";
import { Json } from "sequelize/types/utils";
import { promises } from "node:dns";
import { HuserDocument, IUser} from "../../DB/models/user.model";
import { Model } from "mongoose";
import { usermodel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import { compareHash, generateHash } from "../../utils/security/hash";
import { generateotp } from "../../utils/generateOtp";
import { emailEvent } from "../../utils/events/email.events";
import { IconfirmEmaildto } from "./auth.dto";
import { generateToken } from "../../utils/security/token";


class AuthenticationService{
    private _Usermodel=new UserRepository(usermodel)
constructor(){}
signup=async(req:Request,res:Response): Promise<Response>=>{
   
const {username,email,password}:ISignupDto=req.body;
const checkuser=await this._Usermodel.findone({
  filter:{email},
  select:"email",
});
if(checkuser) throw new ConfligException("user already exists");
const otp=generateotp();
const [user]=(await this._Usermodel.create({data:[{username,email,password:await generateHash(password),confirmEmailOTP:await generateHash(otp)}]
  ,options:{validateBeforeSave:true}}))||[];
await emailEvent.emit("confirmEmail",
  {
    to:email,
    username,
    otp,
  }
)

   return res.status(201).json({message:"user created successfully",user});
}
login=async (req:Request,res:Response)=>{
  const{email,password}:ILogindto=req.body;
 const user=await this._Usermodel.findone({
  filter:{email},

 });
 if(!user) throw new NotFoundException("user not found");
 if(!user.confirmedAt) throw new BadRequestException("verify your account");
 if(!await compareHash(password,user.password))
  throw new BadRequestException("invalid  password");
const accesstoken =await generateToken({payload:{_id:user.id},
secret:"jhgotrhgikjgo",options:{expiresin:3600}});


const refreshtoken =await generateToken({payload:{_id:user.id},
secret:"uhihgntoii",options:{expiresin:3600}});

   res.status(200).json({message:"user loggedin successfully",data:{accesstoken,refreshtoken}});
}

confirmemail=async(req:Request,res:Response):Promise<Response>=>
{const{email,otp}:IconfirmEmaildto=req.body;

  const user=await this._Usermodel.findone({
    filter:{email,confirmEmailOTP:{$exists:true},
  confirmedAt:{$exists:false}}
  })
  if(!user) throw new NotFoundException("user not found");
  if(!compareHash(otp,user?.confirmEmailOTP as string))
  {
    throw new BadRequestException("inva;id otp");
  }
  await this._Usermodel.updateone({
   filter:{email},
   update:{confirmedAt:new Date(),$unset:{confirmemailotp:true}}
  })
}}
export default new AuthenticationService;