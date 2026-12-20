import { z } from "zod";

// * Базовая схема категории
export const BaseCategorySchema = z.object({
    name: z.string(),
    description: z.array(z.string()),
    price: z.number().optional(),
    discount: z.number().optional(),
    background: z.string().optional(),
    get categories() {
        return z.array(BaseCategorySchema).optional();
    },
});

// * Схема объекта курса
const BaseCourseSchema = z.object({
    title: z.string(),
    categories: z.array(BaseCategorySchema).optional(),
});

export const ViewCourseSchema = BaseCourseSchema;
export const EditCourseSchema = BaseCourseSchema.extend({
    id: z.string().optional(),
    version: z.number().int().nonnegative().optional(),
});
