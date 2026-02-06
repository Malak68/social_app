import { Router } from "express";
import commentService from "./comment.service";
import { authentication } from "../../middelwares/authentication.middleware";
import { tokentypeEnum } from "../../utils/security/token";
import { RoleEnum } from "../../DB/models/user.model";
import { validation } from "../../middelwares/validation.middleware";
import { createCommentSchema } from "./commnet.validation";
import { fileValidation,cloudFileUpload } from "../../utils/multer/cloud.multer";
  
const router: Router = Router({
  mergeParams: true,
});



router.post(
  "/",
  authentication(tokentypeEnum.ACCESS, [RoleEnum.USER]),
  cloudFileUpload({
    maxSizeMb: 5,
    validation: [...fileValidation.image, ...fileValidation.pdf],
  }).array("attachments", 3),
  validation(createCommentSchema),
  commentService.createComment,
);
export default router;