import * as z from"zod";
import { confirmEmailSchema, loginschema, signupschema } from "./auth.validation";


export type ISignupDto=z.infer<typeof signupschema.body>;
export type ILogindto=z.infer<typeof loginschema.body>;
export type IconfirmEmaildto=z.infer<typeof confirmEmailSchema.body>;

    