import { Request,Response } from "express";
import { ILogindto, ISignupDto } from "./auth.dto";
import * as validators from"./auth.validation"
import { BadRequestException } from "../../utils/response/err.response";
import { json } from "zod";
import { Json } from "sequelize/types/utils";
import { promises } from "node:dns";

class AuthenticationService{
    
constructor(){}
signup=async(req:Request,res:Response): Promise<Response>=>{
   
const {username,email,password,confirmpassword}:ISignupDto=req.body;
/*try{
validators.signupschema.body.parse({username,email,password})
}catch(error){
  throw new BadRequestException("invalid request data",{cause:JSON.parse(error as string)})
}*/

    /* try{
         await validators.signupschema.body.parseAsync({username,email,password})
     }catch(error){
  throw new BadRequestException("invalid request data",{cause:JSON.parse(error as string)})
}*/

const results=validators.signupschema.body.safeParse({username,email,password,confirmpassword});
if(!results.success){
     throw new BadRequestException("invalid request data",{cause:JSON.parse(results.error as unknown as string)})

}
   return res.status(201).json({message:"hello from signup"});
}
login=(req:Request,res:Response)=>{
  const{email,password}:ILogindto=req.body;
  console.log({email,password});

   res.status(200).json({message:"hello from login"});
}


}
export default new AuthenticationService;