import { NextFunction, Request, Response } from "express";
import { object, ZodError, ZodType } from "zod";
import { BadRequestException } from "../utils/response/err.response";
import { issue } from "zod/v4/core/util.cjs";
import * as z from"zod";
type keyrequesttype=keyof Request;
type schematype=Partial<Record<keyrequesttype,ZodType>>

export const validation = (schema: schematype) => {
  return (req: Request, res: Response, next: NextFunction): NextFunction => {
    const validationerrors:Array<{key:keyrequesttype,issues:Array<{message:string,path:(string |number|symbol)[]}>}>=[];
    for( const key of Object.keys(schema) as keyrequesttype[])
    {
        if(!schema[key])continue;
        const validationresult=schema[key].safeParse(req[key]);
        if(!validationresult.success)
        {  const errors=validationresult.error as ZodError
           validationerrors.push({key,
            issues:errors.issues.map((issue)=>{
                return{message:issue.message,path:issue.path}
            })}
           )
        }
        if(validationerrors.length>0)
        {
            throw new BadRequestException("validation error",{cause:validationerrors})
        }
    }
    return next() as unknown as NextFunction;
  };
};
export const generalfields={
    username:z.string({error:"username is required"}).min(3,{error:"username must be at least 3 characters"})
        .max(30,{error:"username must be at most 30 characters"}),
        email:z.email({error:"invalid email address"}),
        password:z.string(),
        confirmpassword:z.string(),
        otp:z.string().regex(/^\d{6}$/)
};
