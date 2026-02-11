import { Router } from "express";
import { authentication } from "../../Middlewares/authentaication.middleware";
import { tokentypeEnum } from "../../Utils/security/token";
import { RoleEnum } from "../../DB/models/user.model";
import { validation } from "../../middlewares/validation.middleware";
import { getChatSchema } from "./chat.validation";
import chatService from "./chat.service";

const router: Router = Router({ mergeParams: true });

router.get(
  "/",
  authentication(endpoint.getChat, [RoleEnum.USER]),
  validation(getChatSchema),
  chatService.getChat,
);
router.post(
  "/group",
  authentication(endpoint.getChat, [RoleEnum.USER]),
  validation(validators.creategroupchatschema),
  chatService.creategroupchat,
);
router.get(
  "/group/:groupId",
  authentication(endpoint.getChat, [RoleEnum.USER]),
  validation(validators.getgroupchatschema),
  chatService.getgroupchat,
);

export default router;