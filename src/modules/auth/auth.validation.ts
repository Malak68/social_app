import * as z from"zod";
import { generalfields } from "../../middelwares/validation.middleware";

export const loginschema={
    body:z.strictObject({
       email:generalfields.email,
         password:generalfields.password,
       
    })};
    export const confirmEmailSchema={
    body:z.strictObject({
       email:generalfields.email,
         otp:generalfields.otp,
       
    })};


export const signupschema={
    body:loginschema.body.extend({ username:generalfields.username,
     confirmpassword:generalfields.confirmpassword,})
     
    .superRefine((data,ctx)=>{
        if(data.password!==data.confirmpassword)
        {
            ctx.addIssue({code:"custom",path:["confirmpassword"],message:"missmatch password"})
        }
        if(data.username?.split(" ").length !=2)
        {
                        ctx.addIssue({code:"custom",path:["username"],message:"username must be 2 words"})

        }
    })
    //.refine((data)=>data.password===data.confirmpassword,{message:"password missmatch"})
}

