import { DatabaseRepository } from "./DB.repository";
import { Model } from "mongoose";
import { Ichat } from "../models/chat.model";

export class ChatRepository extends DatabaseRepository<Ichat> {
  constructor(protected override readonly model: Model<Ichat>) {
    super(model);
  }
}