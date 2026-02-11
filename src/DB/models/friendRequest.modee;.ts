import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { VIRTUAL } from "sequelize";
import { date, minLength, string } from "zod";
import { required } from "zod/v4/core/util.cjs";
import { BadRequestException } from "../../utils/response/err.response";
import { generateHash } from "../../utils/security/hash";
import { emailEvent } from "../../utils/events/email.events";



export interface IfriendRequest {
 createdBy:Types.ObjectId,
        sendTo:Types.ObjectId,
        createdat?:Date,
  updatedat?:Date,
  acceptedAt:Date,
}


export const friendSchema=new Schema<IfriendRequest>(
    { createdBy:{
        type:Schema.Types.ObjectId,
        required:true,
        ref:"user"
    },
    sendTo:{
        type:Schema.Types.ObjectId,
        required:true,
        ref:"user"
    },
    acceptedAt:Date,
       
    },
    {
        timestamps:true,toJSON:{virtuals:true},toObject:{virtuals:true}
    }
);







  


export const friendmodel=models.USER || model("friend",friendSchema)
export type HfriendDocument=HydratedDocument<IfriendRequest>