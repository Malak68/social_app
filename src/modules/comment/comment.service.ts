import { Request, Response } from "express";
import { postModel,Allowcomments,
  Availability, } from "../../DB/models/post.models";



import { postRepository } from "../../DB/repository/post.repository";
import { UserRepository } from "../../DB/repository/user.repository";
import { usermodel } from "../../DB/models/user.model";
import { BadRequestException,NotFoundException } from "../../utils/response/err.response";
 
 
import { deletefiles,uploadfiles } from "../../utils/multer/s3.config";
import { CommentRepository } from "../../DB/repository/comment.repository";
import { CommentModel } from "../../DB/models/comment.models";

class CommentService {
  private _userModel = new UserRepository(usermodel);
  private _postModel = new postRepository(postModel);
  private _commentModel = new CommentRepository(CommentModel);

  constructor() {}

  createComment = async (req: Request, res: Response): Promise<Response> => {
    const { postId } = req.params as unknown as { postId: string };
    const post = await this._postModel.findOne({
      filter: {
        _id: postId,
        allowComments: Allowcomments.ALLOW,
        availability: Availability.PUBLIC,
      },
    });

    if (!post) {
      throw new NotFoundException("Post Not Found");
    }

    if (
      req.body.tags?.length &&
      (await this._userModel.find({ filter: { _id: req.body.tags } }))
        .length !== req.body.tags.length
    ) {
      throw new NotFoundException("some mentioned user done not exists");
    }

    // Attachments
    let Attachments: string[] = [];
    if (req.files?.length) {
      Attachments = await uploadfiles({
        files: req.files as Express.Multer.File[],
        path: `users/${post.createdBy}/post/${post.assetPostFolderId}`,
      });
    }

    const [comment] =
      (await this._commentModel.create({
        data: [
          {
            ...req.body,
            attachments: Attachments,
            postId,
            createdBy: req.user?._id,
          },
        ],
      })) || [];

    if (!comment) {
      if (Attachments.length) {
        await deletefiles({ urls: Attachments });
      }
      throw new BadRequestException("fail to create comment");
    }

    return res.status(200).json({
      message: "Comment created Successfuly",
    });
  };
}

export default new CommentService();