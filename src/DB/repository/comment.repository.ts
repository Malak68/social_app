import { DatabaseRepository } from "./DB.repository";
import { Model } from "mongoose";
import { IComment } from "../models/comment.models";

export class CommentRepository extends DatabaseRepository<IComment> {
  constructor(protected override readonly model: Model<IComment>) {
    super(model);
  }
}