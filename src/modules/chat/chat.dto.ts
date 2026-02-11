import z from "zod";
import { IAuthSocket } from "../gateway/gateway.dto";
import { creategroupchatschema, getChatSchema, getgroupchatschema } from "./chat.validation";
import { Server } from "socket.io";

export interface ISayHiDto {
  message: string;
  socket: IAuthSocket;
  callback: any;
  io :Server

}
export interface ISendMessageDto {
  content: string;
  socket: IAuthSocket;
  sendTo: string;
  io :Server
}

export type getChatSDto = z.infer<typeof getChatSchema.params>
export type creategroupchatDto = z.infer<typeof creategroupchatschema.body>
export type getgropuchatDto = z.infer<typeof getgroupchatschema.params>