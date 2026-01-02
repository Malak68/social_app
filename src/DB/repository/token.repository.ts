import {Model } from "mongoose";

import { DatabaseRepository } from "./DB.repository";

import { IToken } from "../models/token.models";

export class tokenRepository extends DatabaseRepository<IToken>{

    constructor(protected override readonly model:Model<IToken>)
        {
            super(model);
        }

        
    
}