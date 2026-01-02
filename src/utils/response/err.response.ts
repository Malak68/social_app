 
import { Request,Response,NextFunction } from "express";
export interface IError extends Error{
    statusCode:number;
};
export class ApplicationException extends Error{
    constructor(message:string,
        public StatusCode:number=400,
        options?:ErrorOptions){
            super(message,options);
        }
}
export class BadRequestException extends ApplicationException{
    constructor(message:string,options?:ErrorOptions){
        super(message,400,options)
    }
}
export class NotFoundException extends ApplicationException{
    constructor(message:string,options?:ErrorOptions){
        super(message,404,options)
    }
}
export class ConfligException extends ApplicationException{
    constructor(message:string,options?:ErrorOptions){
        super(message,409,options)
    }
}
export class unauthorizedException extends ApplicationException{
    constructor(message:string,options?:ErrorOptions){
        super(message,401,options)
    }}

export class forbiddenException extends ApplicationException{
    constructor(message:string,options?:ErrorOptions){
        super(message,403,options)
    }
}
export const GlobalErrorHandler=(err:IError,req:Request,res:Response,next:NextFunction)=>{
        return res.status(err.statusCode || 500)
        .json({message:err.message ||"something went wrong",
            stack:process.env.MODE==="DEV"?err.stack:undefined,
            cause:err.cause});}