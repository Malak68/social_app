import { Availability, LikeUnlikeEnum, postModel } from "../../DB/models/post.models";
import { HuserDocument, usermodel } from "../../DB/models/user.model";
import { postRepository } from "../../DB/repository/post.repository";
import { UserRepository } from "../../DB/repository/user.repository";
import { Request,Response } from "express";
import { BadRequestException, NotFoundException } from "../../utils/response/err.response";
import { uploadfile } from "../../utils/multer/s3.config";
import {v4 as uuid} from"uuid";
import { UpdateQuery } from "mongoose";
class postservice{
    private _userModel=new UserRepository(usermodel);
    private _postmodel= new postRepository(postModel);
constructor(){}


createpost=async (req:Request,res:Response)=>{
      if(req.body.tags?.length&&(
        await this._userModel.find({
        filter:{_id:req.body.tags}
        }).length!==req.body.tags.length
      ))
        
{
  throw new NotFoundException("some mentioned user does not exists")

      }
      let attachments:string[]=[];
      let assetfolder=undefined;
      let assetPostfolderId=uuid();
      if(req.files?.length){
        attachments=await uploadfile({files:req.files as Express.Multer.File[],path:`users/${req.user?.-id}/post/${assetPostfolderId}`})
        assetfolder=assetPostfolderId;
      }
      const[post]=await this._postmodel.create({
        data:[{...req.body,attachments,assetPostfolderId:assetPostfolderId,
          createdBy:req.user?._id,
        }]
      })|| [];
      if(!post) throw new BadRequestException("failed to create post")
        return res.status(201).json({message:"post created"},post)
};
likepost=async(req:Request,res:Response)=>{
  const {postId}=req.params as unknown as{postId:string};
  const {action}=req.query as unknown as{action:string};
  let update:UpdateQuery<HuserDocument>={
    $addToset:{likes:req.user?._id}
  };
  if(action===LikeUnlikeEnum)
  {
    update={$pull:{likes:req.user?._id}}
  }
  const post=await this._postmodel.findoneAndUpdate({
    filter:{id:postId,availability:Availability.PUBLIC},
    update,
  });
  if(!post)throw new BadRequestException("post does not exists")
    return res.status(200).json({message:"Done"})
};
getAllposts=async(req:Request,res:Response)=>{
  let{page,size}=req.query as unknown as {page:number,size:number};
  const posts=await this._postmodel.paginate({
    filter:{availability:Availability.PUBLIC},page,size

  });
  return res.status(200).json({message:"posts fetched successfully"})
}


}

export default new postservice();

