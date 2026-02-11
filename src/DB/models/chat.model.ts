import { models } from "mongoose";
import { HydratedDocument, model, Schema, Types } from "mongoose";
import { string } from "zod";


export interface Imessage{
  content:string;

    createdAt:Date;
     createdBy:  Types.ObjectId
    updatedAt:Date;

};

export interface Ichat {
      participants:  Types.ObjectId[];
      messages:[];
      group ?:String ;
    group_image? : String ;
    roomId ?:string;
    createdAt:Date;
     createdBy:  Types.ObjectId
    updatedAt:Date;
 
}

export type HCommentDocumnet = HydratedDocument<Ichat>;

export const chatschema= new Schema<Ichat>({
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    participants:[{
        type: Schema.Types.ObjectId,
      ref: "User",
      required: true,

    }],
    group:string,
    group_image:string,
    roomId:{
        type:string,
        required:function(){
            return this.roomId;
        }
    },
    messages:[messagechema],
},{timestamps:true});
export const messagechema= new Schema<Imessage>({
    content: {
          type: String,
          minLength: 2,
          maxLength: 50000,
         
        },
        createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

},{timestamps:true});

export const ChatModel = models.Chat || model("chat", chatschema);