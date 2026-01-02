import { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../DB/models/user.model";
import { decodedtoken, tokentypeEnum } from "../utils/security/token";
import {
  BadRequestException,
  forbiddenException,
} from "../utils/response/err.response";
import { HydratedDocument } from "mongoose";
import{JwtPayload} from"jsonwebtoken";



export interface IAuthrequest extends Request{
    user:HydratedDocument,
    decoded:JwtPayload;
}

export const authentication = (
  tokenType: tokentypeEnum = tokentypeEnum.ACCESS,
  accessRoles: RoleEnum[] = [],
) => {
  return async (req: IAuthrequest, res: Response, next: NextFunction) => {
    if (!req.headers.authorization)
      throw new BadRequestException("Missing Authorization Header");

    const { decoded, user } = await decodedtoken({
      authorization: req.headers.authorization,
      tokenType
    });

    if (!accessRoles.includes(user.role))
      throw new forbiddenException(
        "You are not authorized to access this route"
      );

       req.user=user;
       req.decoded=decoded;
       return next();

  };
};

