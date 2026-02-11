import z from "zod";
import { generalfields } from "../../middelwares/validation.middleware";

export const getChatSchema = {
  params: z.strictObject({
      userId: generalfields.id,
    }),
  
};

export const getgroupchatschema = {
  params: z.strictObject({
      groupId: generalfields.id,
    }),
  
};
export const creategroupchatschema = {
  params: z.strictObject({
      participants: z.array(generalfields.id).min(1),
      group:z.string().min(1).max(100),
    }).superRefine((data,ctx)=>{
      if(
        data.participants?.length&&
        data.participants.length !==[...new set(data.participants)].length)
      {
        ctx.addIssue({
          code:"custom",
          path:["participants"],
          message:"please provide unique participants"
        })
      }
    })
  
};