import { Model } from "mongoose";
import { DatabaseRepository } from "./DB.repository";
import { Ipost } from "../models/post.models";
export class postRepository extends DatabaseRepository<Ipost>
{
    constructor(protected override readonly model:Model<Ipost>)
    {
        super(model);
    }
}