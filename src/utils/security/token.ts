import { sign, verify, Secret, SignOptions } from "jsonwebtoken";
import { HuserDocument, RoleEnum, usermodel } from "../../DB/models/user.model";
import { string } from "zod";
import { HydratedDocument } from "mongoose";
import{v4 as uuid} from "uuid";
import { BadRequestException, NotFoundException, unauthorizedException } from "../response/err.response";
import { UserRepository } from "../../DB/repository/user.repository";
import { tokenRepository } from "../../DB/repository/token.repository";
import { tokenmodel } from "../../DB/models/token.models";


export enum signatureLevelEnum{
  USER="USER",
  ADMIN="ADMIN"
}
export enum tokentypeEnum{
  ACCESS="ACCESS",
  REFRESH="REFRESH"
}
export enum logoutEnum{
  ONLY="ONLY",
  ALL="ALL"
}

export const generateToken = async ({
  payload,
  secret,
  options,
}: {
  payload: object;
  secret: Secret;
  options: SignOptions;
}): Promise<string> => {
  return await sign(payload, secret, options);
};

export const verifyToken = async ({
  token,
  secret,
  
}: {
  token: string;
  secret: Secret;
 
}): Promise<Jwtpayload> => {
  return (await verify(token, secret)) as Jwtpayload;
};

export const getsignaturelevel=async(role:RoleEnum=RoleEnum.USER)=>{
  let signaturelevel:signatureLevelEnum=signatureLevelEnum.USER;
  switch(role)
  {
    case RoleEnum.ADMIN:
      signaturelevel=signatureLevelEnum.ADMIN;
      break;
      case RoleEnum.USER:
      signaturelevel=signatureLevelEnum.USER;
      break;
      default:
       break;
  }
  return signaturelevel;
};
export const getsignature=async(signaturelevel:signatureLevelEnum=signatureLevelEnum.USER):
Promise<{access_token:string; refresh_token:string}>=>
{
  let signatures:{access_token:string; refresh_token:string}={access_token:" ", refresh_token=" ",};
  switch(signaturelevel)
  {
    case signatureLevelEnum.ADMIN:
      signatures.access_token=process.env.ACCESS_ADMIN_TOKEN_SECRET as string;
      signatures.refresh_token=process.env.REFRESH_ADMIN_TOKEN_SECRET  as string;

      
    case signatureLevelEnum.USER:
      signatures.access_token=process.env.ACCESS_USER_TOKEN_SECRET as string;
      signatures.refresh_token=process.env.REFRESH_USER_TOKEN_SECRET  as string;
      default:
        break;
  }
  return signatures;
};

export const creatlogincredentials=async(user:HuserDocument):Promise<{access_token:string; refresh_token:string}>=>
{
  const signaturelevel=await getsignaturelevel(user.role);
  const signatures= await getsignature(signaturelevel);
  const jwtid=uuid()
  const access_token =await generateToken({payload:{_id:user.id},
secret:signatures.access_token,options:{expiresin:Number(process.env.ACCESS_EXPIRE_IN)},jwtid});


const refresh_token =await generateToken({payload:{_id:user.id},
secret:signatures.refresh_token,options:{expiresin:Number(process.env.REFRESH_EXPIRE_IN)},jwtid});
return {access_token,refresh_token};
}


export const decodedtoken=async({authorization,tokenType=tokentypeEnum.ACCESS}:{
  authorization:string,
  tokenType?:tokentypeEnum
  
})=>
{  const UserModel=new UserRepository(usermodel)
  const tokenModel=new tokenRepository(tokenmodel)
  const[bearer,token]=authorization.split(" ")
  if(!bearer||!token) throw new unauthorizedException("missing token parts")

    const signatures=await getsignature(bearer as signatureLevelEnum)
    const decoded= await verifyToken({token ,secret:tokenType===tokentypeEnum.REFRESH?signatures.refresh_token:
      signatures.access_token
    });
    if(!decoded?._id || !decoded.iat)
      throw new unauthorizedException("invalid token payload")


    if(await tokenModel.findById({id:{jti:decoded.jti}}))
      throw new NotFoundException("invalid or old login credentials")
    const user = await UserModel.findById({id:{_id:decoded._id}});
    if(!user) throw new NotFoundException("user not found")

      if(user.ChangedCredentialsTime?.getTime() ||0>decoded.iat*1000)
        throw new unauthorizedException("loggedout from all devices")
return{user,decoded};
};
export const creatRevokedToken=async(decoded:JwtpPayload)=>{
  const tokenModel=new tokenRepository(tokenmodel)
  const[results]= await tokenModel.create({
    data:[{
      jti:decoded.jti as string,
      expiresIn:decoded.iat as number,
      userId:decoded._id
    }]
  })||[];
  if(!results) throw new BadRequestException("fail to revoke token");


  return results;

}