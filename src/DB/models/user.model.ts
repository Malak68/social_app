import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { VIRTUAL } from "sequelize";
import { date, minLength, string } from "zod";
import { required } from "zod/v4/core/util.cjs";

export enum GenderEnum {
  MALE = "MALE",
  FEMALE = "FEMALE",
}

export enum RoleEnum {
  USER = "USER",
  ADMIN = "ADMIN",
}

export interface IUser {
  _id: Types.ObjectId;
  username?:string;

  firstName: string;
  lastName: string;

  email: string;
  confirmEmailOTP?: string;
  confirmedAt?: Date;
  ChangedCredentialsTime:Date,

  password: string;
  resetPasswordOTP?: string;

  phone?: string;
  address?: string;
  gender:GenderEnum,
  role:RoleEnum,
  createdat:Date,
  updatedat?:Date,
}

export const userSchema=new Schema<IUser>(
    {
        firstName : {Type:String,required:true,minLength:2,maxLength:25},
        lastName:{Type:String,required:true,minLength:2,maxLength:25},
        email:{Type:String,required:true,unique:true},
        confirmEmailOTP:String,
        confirmedAt:Date,
        ChangedCredentialsTime:Date,
        password:{Type:String,required:true},
        resetPasswordOTP:String,
         phone:String,
          address:String,
          gender:{type:String,enum:Object.values(GenderEnum),
          default:GenderEnum.MALE},
          role:{type:String,enum:Object.values(RoleEnum),
          default:RoleEnum.USER},

    },
    {
        timestamps:true,toJSON:{virtuals:true},toObject:{virtuals:true}
    }
);

userSchema.virtual("username").set(function(value:string){
    const[firstName,lastName]=value.split(" ") ||[];
    this.set({firstName,lastName})
}).get(function(){
    return `${this.firstName} ${this.lastName}`;
})
export const usermodel=models.USER || model("user",userSchema)
export type HuserDocument=HydratedDocument<IUser>
