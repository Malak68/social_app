import { CreateOptions,Model } from "mongoose";
import { IUser } from "../models/user.model";
import { DatabaseRepository } from "./DB.repository";
import { BadRequestException } from "../../utils/response/err.response";
import { HydratedDocument } from "mongoose";

export class UserRepository extends DatabaseRepository<IUser>{

    constructor(protected override readonly model:Model<IUser>)
        {
            super(model);
        }

        async createuser({
            data=[],
            options={},
          }: {
            data: Partial<IUser>[];
            options?: CreateOptions;
          }):Promise<HydratedDocument<IUser>> {
           const[user] =( await this.create({data , options}))||[];
           if(!user) {throw new BadRequestException("fail to signup");}
           return user;
          }
    
}