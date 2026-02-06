import { HydratedDocument, Types } from "mongoose";
import { Schema } from "mongoose";
import { object, string } from "zod";
import { model,models } from "mongoose";


  


  export enum Allowcomments{
    ALLOW="ALLOW",
    DENY="DENY",
  }
  export enum Availability{
    PUBLIC="PUBLIC",
    FRIENDS="FRIENDS",
    ONLYME="ONLYME",


  };
   export enum LikeUnlikeEnum{
    UNLIKE="UNLIKE",
    LIKE="LIKE",
  


  }
  export interface Ipost{
    content?:string;
    attachment?:string[];
    allowcomments:Allowcomments;
    availability:Availability;
    assetPostfolderId?:string,


    tags?:Types.ObjectId[];
    likes?:Types.ObjectId[];

    createdBy:Types.ObjectId;
    freezedBy?:Types.ObjectId;
    freezedAt?:Date;
    restoredBY?:Types.ObjectId;
    restoredAt?:Date;

     createdat:Date,
  updatedat?:Date,
  };
  export type HPostDocument=HydratedDocument<Ipost>;
  export const postschema=new Schema<Ipost>({
    content:{
        type:String,
        minLength:2,
        maxLength:5000000,
        required:function(){
            return !this.attachments?.length;
        },
    },assetPostfolderId:String,
    attachment:[string],
    allowcomments:{
        type:String,
        enum:Object.values(Allowcomments),
        default:Allowcomments.ALLOW

    },
    availability:{
         type:String,
          enum:Object.values(Availability),
           default:Availability.PUBLIC

    },
    likes:
        [{ type:Schema.Types.ObjectId,ref:"user"}],

        tags:
        [{ type:Schema.Types.ObjectId,ref:"user"}],
        createdBy:{
        type:Schema.Types.ObjectId,
        required:true,ref:"user"},
          freezedBy:{
        type:Schema.Types.ObjectId
        ,ref:"user"},
         freezedAt:Date,
         restoredBY:{
        type:Schema.Types.ObjectId
        ,ref:"user"},
        restoredAt:Date,
   

    
  },
    {timestamps:true}

  );
  export const postModel=models.post ||model <Ipost>("post",postschema)