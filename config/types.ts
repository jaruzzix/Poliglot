import {
    BaseCategorySchema,
    ViewCourseSchema,
    EditCourseSchema,
    BaseSchema,
    EditBaseSchema,
    BaseAdminSchema,
    ViewAdminSchema,
    EditAdminSchema,
} from "./schemas.js";
import { z } from "zod";

export type Category = z.infer<typeof BaseCategorySchema>;
export type ViewCourse = z.infer<typeof ViewCourseSchema>;
export type EditCourse = z.infer<typeof EditCourseSchema>;
export type BaseSchemaType = z.infer<typeof BaseSchema>;
export type EditBaseSchemaType = z.infer<typeof EditBaseSchema>;
export type BaseAdmin = z.infer<typeof BaseAdminSchema>;
export type ViewAdmin = z.infer<typeof ViewAdminSchema>;
export type EditAdmin = z.infer<typeof EditAdminSchema>;
