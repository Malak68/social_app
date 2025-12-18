import { Router } from "express";
import authService from "./auth.service";
import { signupschema } from "./auth.validation";
import { validation } from "../../middelwares/validation.middleware";

const router:Router=Router();
router.get("/signup",validation(signupschema),authService.signup);
router.get("/login",authService.login);

export default router;