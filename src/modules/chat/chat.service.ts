import { Request, Response } from "express";
import { creategroupchatDto, getChatSDto, ISayHiDto, ISendMessageDto } from "./chat.dto";
import { ChatModel } from "../../DB/models/chat.model";
import { ChatRepository } from "../../DB/repository/chat.repository";
import { Types } from "mongoose";
import { NotFoundException,BadRequestException } from "../../utils/response/err.response";
import { usermodel } from "../../DB/models/user.model";
import { UserRepository } from "../../DB/repository/user.repository";
import { types } from "node:util";
import{v4 as uuid} from"uuid";
class ChatService {
  private _chatModel = new ChatRepository(ChatModel);
  private _userModel = new UserRepository(usermodel);
  constructor() {}

 

  getChat = async (req: Request, res: Response) => {
    const { userId } = req.params as getChatSDto;
    const chat = await this._chatModel.findOne({
      filter: {
        participants: {
          $all: [
            req.user!._id as Types.ObjectId,
            Types.ObjectId.createFromHexString(userId),
          ],
        },
        group: { $exists: false },
      },
      options: {
        populate: "particiants",
      },
    });
    if (!chat) {
      throw new NotFoundException("Chat Not Found");
    }
    return res.status(200).json({ chat });
  };

 creategroupchat = async (req: Request, res: Response) => {
    const { participants,group } = req.params as creategroupchatDto;
    
    const dbpartcipants=participants.map((participants)=>{
      return Types.ObjectId.createFromHexString(participants);
    });
    const users=await this._userModel.find({
      filter:{
        _id:{$in:dbpartcipants},
        friends:{$in:[req.user.?_id as Types.ObjectId]}
      }
    });
    if(dbpartcipants.length!==users.length){
      throw new BadRequestException("please provide valid dbpartcipants ")
    };
    const roomId=uuid();
    const[newChat]=await this._userModel.create({
      data:[{ createdBy:req.user?._id as Types.ObjectId,

        group,
        roomId
        participants:[...dbpartcipants,req.user?._id as Types.ObjectId]
      }]
    })||[]
    if(!newGroup) throw new BadRequestException("fail to create group chat")
    return res.status(200).json({message:"done",data:{chat}})
  };
  
 getgroupchat = async (req: Request, res: Response) => {
    const { groupId } = req.params as getgropuchatDto;
    
   const chat=await this._chatModel.findOne({
    filter:{
      _id:Types.ObjectId.createFromHexString(groupId),
      group:{$exists:true},
      participants:{$ib:req.user?._id as Types.ObjectId}
    },
    options:{
      populate:"messages.createdBy"
    },
   });
   if(!chat) throw  new BadRequestException("fail to find chat")
    
    return res.status(200).json({message:"done",data:{chat}})
  };


  sayHi = ({ message, socket, callback, io }: ISayHiDto) => {
    try {
      console.log(message);
      callback ? callback("I recived your message") : undefined;
    } catch (error :any) {
      socket.emit("custom_error", {
      message: error?.message || "Something went wrong",
  });
    }
  };

  sendMessage = async ({ content, socket, sendTo, io }: ISendMessageDto) => {
    try {
      const createdBy = socket.credentials?.user?._id as Types.ObjectId;

      const user = await this._userModel.findOne({
        filter: {
          _id: Types.ObjectId.createFromHexString(sendTo),
          friends: { $in: [createdBy] },
        },
      });
      if (!user) throw new NotFoundException("User Not Found");

      let chat = await this._chatModel.findOneAndUpdate({
        filter: {
          particiants: {
            $all: [createdBy, Types.ObjectId.createFromHexString(sendTo)],
          },
          group: { $exists: false },
        },
        update: {
          $addtoset: {
            messages: {
              content,
              createdBy,
            },
          },
        },
        options: { new: true },
      });

      if (!chat) {
        const [newChat] =
          (await this._chatModel.create({
            data: [
              {
                createdBy,
                messages: [{ content, createdBy }],
                participants: [
                  createdBy,
                  Types.ObjectId.createFromHexString(sendTo),
                ],
              },
            ],
          })) || [];

        if (!newChat) throw new BadRequestException("Failed to create chat");
        chat = newChat;
      }

     
      io.emit("successMessage", { content });

      io.emit("newMessage", {
        content,
        from: socket.credentials?.user,
        to: sendTo,
      });
    } catch (error :any) {
      socket.emit("custom_error", {
        message: error?.message || "Something went wrong",
      });
    }
  };
}

export default new ChatService();