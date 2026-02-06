import { Router } from "express";
import { authentication } from "../../middelwares/authentication.middleware";
import { tokentypeEnum } from "../../utils/security/token";
import { RoleEnum } from "../../DB/models/user.model";
import { validation } from "../../middelwares/validation.middleware";
import { createpostSchema } from "./post.validation";
import {postservice}from "./post.service"
const router:Router=Router();
router.post("/",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),validation(createpostSchema),
postservice.createpostSchema);

router.patch("/:postId/like",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),validation(likepostSchema),
postservice.likepost);
router.get("/",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),
postservice.getAllposts);

export default router;