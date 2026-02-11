import { Socket } from "socket.io";
import { HuserDocumnet } from "../../DB/models/user.model";
import { JwtPayload } from "jsonwebtoken";

export interface IAuthSocket extends Socket {
  credentials?: {
    user: Partial<HuserDocumnet>;
    decoded: JwtPayload;
  };
}