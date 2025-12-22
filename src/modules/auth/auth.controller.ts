import { Router } from "express";
import authService from "./auth.service";
import { confirmEmailSchema, signupschema } from "./auth.validation";
import { validation } from "../../middelwares/validation.middleware";

const router:Router=Router();
router.post("/signup",validation(signupschema),authService.signup);
router.post("/login",authService.login);
router.patch("/confrim_email",validation(confirmEmailSchema),authService.confirmemail);

export default router;