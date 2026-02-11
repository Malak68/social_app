import { Model } from "mongoose";
import { DatabaseRepository } from "./DB.repository";
import { IfriendRequest } from "../models/friendRequest.modee;";
export class friendrepository extends DatabaseRepository<IfriendRequest>
{
    constructor(protected override readonly model:Model<IfriendRequest>)
    {
        super(model);
    }
}