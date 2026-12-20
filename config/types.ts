import {
    BaseCategorySchema,
    ViewCourseSchema,
    EditCourseSchema,
} from "./schemas.js";
import { z } from "zod";

export type Category = z.infer<typeof BaseCategorySchema>;
export type ViewCourse = z.infer<typeof ViewCourseSchema>;
export type EditCourse = z.infer<typeof EditCourseSchema>;
