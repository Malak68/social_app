import { Router } from "express";
import { authentication } from "../../middelwares/authentication.middleware";
import userService from "./user.service";
import { tokentypeEnum } from "../../utils/security/token";
import { RoleEnum } from "../../DB/models/user.model";
import { cloudFileUpload, fileValidation, storageEnum } from "../../utils/multer/cloud.multer";
import { array } from "zod";

const router:Router=Router();
router.get("/profile",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),userService.getprofile);

router.post("/logout",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),userService.logout);
router.post("/profile_image",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),cloudFileUpload({
    validation:[...fileValidation.images],storageApproach:storageEnum.MEMORY,maxsizeMB:3,
}).single("attachments"),userService.profileImage
);

router.post("/convert_image",authentication(tokentypeEnum.ACCESS,[RoleEnum.USER]),cloudFileUpload({
    validation:[...fileValidation.images],storageApproach:storageEnum.MEMORY,maxsizeMB:3,
}).single("attachments"),array.convertImage
);
router.get("/userId:friend-request",authentication(tokentypeEnum.ACCESS),userService.getprofile);


export default router;