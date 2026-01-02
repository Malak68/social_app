import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { number, string } from "zod/v4/classic/coerce.cjs";


export interface IToken {
    jti:string;
    expiresIn:number;
    userId:Types.ObjectId;

 
}

export const tokenSchema=new Schema<IToken>(
    {
        jti:{
            type:String,
            required:true,
            unique:true,
        },
        expiresIn:{
              
           type:Number,
            required:true,

        },
        userId:{
            type:Schema.Types.ObjectId,
            ref:"user",
            required:true,
        }

    },
    {
        timestamps:true,
    }
);


export const tokenmodel=models.token || model("token",tokenSchema)
export type HtokenDocument=HydratedDocument<IToken>