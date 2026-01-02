import{JwtPayload} from"jsonwebtoken";
import { HuserDocument } from "../../DB/models/user.model";

 declare module "express-serve-static-core"
 {
    interface Request{
        user?:HuserDocument,
        decoded:JwtPayload
    }
 }
