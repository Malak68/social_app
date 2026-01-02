import z from"zod";
import { logoutschema } from "./user.validation";


export type logoutdto=z.infer<typeof logoutschema.body>;