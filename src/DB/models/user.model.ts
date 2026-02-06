import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { VIRTUAL } from "sequelize";
import { date, minLength, string } from "zod";
import { required } from "zod/v4/core/util.cjs";
import { BadRequestException } from "../../utils/response/err.response";
import { generateHash } from "../../utils/security/hash";
import { emailEvent } from "../../utils/events/email.events";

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
  slug:string;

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
           slug : {Type:String,required:true,minLength:2,maxLength:51},

    },
    {
        timestamps:true,toJSON:{virtuals:true},toObject:{virtuals:true}
    }
);

userSchema.virtual("username").set(function(value:string){
    const[firstName,lastName]=value.split(" ") ||[];
    this.set({firstName,lastName,slug:value.replaceAll(/\s+/g,"-")})
}).get(function(){
    return `${this.firstName} ${this.lastName}`;
})
/*
userSchema.pre("validate", function(next){
  console.log("pre hock",this)
  if(!this.slug?.includes("-"))
    throw new BadRequestException("slug is required and must hold - like ex:first-name-last-name")
  next();
});
userSchema.pre("save",async function(this:HuserDocument &{WasNew:boolean},next){
  this.WasNew=this.isNew;
  if(this.isModified("password"))
  this.password=await generateHash(this.password)
  next();
});
userSchema.post("save", function(doc,next){
  const that=this as HuserDocument &{WasNew:boolean};
  console.log(that.WasNew);
  if(this.isNew)
  emailEvent.emit("confirmemail",{to:this.email,otp:6764586})
  
});
userSchema.pre("updateOne",{document:true,query:false},async function(next){
  console.log({this:this});
  next();
});
userSchema.pre("deleteOne",{document:true,query:false},async function(next){
  console.log({this:this});
  next();
});

userSchema.pre("findOne",async function(next){
  console.log({this:this,query:this.getQuery()});
  const query=this.getQuery();
  this.setQuery({...query,freezedAt:{$exists:true}});
  next();
});*/
userSchema.pre("insertMany",async function(next,docs){
  for(const doc of docs)
  {
    doc.password=await generateHash(doc.password);
  }
});

userSchema.pre("save", async function(this:HuserDocument &{wasNew:boolean;confirmEmailplainOTP?:string},next){
  this.wasNew=this.isNew;
  
  if(this.isModified("password"))
  {
    this.password=await generateHash(this.password);
  };
  if(this.isModified("confirmEmailOTP"))
  { this.confirmEmailplainOTP=this.confirmEmailOTP as string;
    this.confirmEmailOTP=await generateHash(this.confirmEmailOTP as string);
  }
  
});
userSchema.post("save", async function(doc,next){
  const that =this as HuserDocument&{
    wasNew:boolean;confirmEmailplainOTP?:string
  };
  if(that.wasNew && that.confirmEmailplainOTP){
  emailEvent.emit("confirmemail",{to:this.email,username:this.username,otp:that.confirmEmailplainOTP})}
});
export const usermodel=models.USER || model("user",userSchema)
export type HuserDocument=HydratedDocument<IUser>
