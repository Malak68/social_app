import { Server } from "socket.io";
import { IAuthSocket } from "../gateway/gateway.dto";
import chatService from "./chat.service";


export class ChatEvent {
  private _chatService = chatService;
  constructor() {}

  sayHi = (socket: IAuthSocket,io:Server) => {
    return socket.on("SayHi", (message, callback) => {
      this._chatService.sayHi({ message, socket, callback,io });
    });
  };

  sendMessage = (socket: IAuthSocket,io:Server) => {
    return socket.on(
      "sendMessage",
      (data: { content: string; sendTo: string }) => {
        this._chatService.sendMessage({ ...data, socket,io });
      },
    );
  };
}