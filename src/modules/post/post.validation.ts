

import z from"zod";
import { generalfields } from "../../middelwares/validation.middleware";
import { fileValidation } from "../../utils/multer/cloud.multer";
import { Allowcomments, Availability, LikeUnlikeEnum } from "../../DB/models/post.models";

export const createpostSchema={
    body:z.strictObject({
        content:z.string().min(2).max(500000).optional(),
        attachments:z.array(generalfields.file(fileValidation.image))
        .max(3)
        .optional(),
        allowcomments:z.enum(Allowcomments).default(Allowcomments.ALLOW),
        availability:z.enum(Availability).default(Availability.PUBLIC),
        likes:z.array(generalfields.id).optional(),
        tags:z.array(generalfields.id).max(20).optional(),

    }).superRefine((data,ctx)=>{
        if(!data.attachments?.length&&!data.content)
        {
            ctx.addIssue({
                code:"custom",
                path:["content"],
                message:"please provide content or attachments",

            })
        };
        if(data.tags?.length&&data.tags.length!==[...new Set(data.tags)].length)
        {
            ctx.addIssue({
                code:"custom",
                path:["tags"],
                message:"please provide unique tags",

            })
        }
    })
};
export const likepostSchema={
    params:z.strictObject({
        postId:generalfields.id,
    });
    query=z.strictObject({
        action:z.enum(LikeUnlikeEnum).default(LikeUnlikeEnum.LIKE)
    })
}