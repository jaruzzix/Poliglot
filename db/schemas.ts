import mongoose, { Schema } from "mongoose";
import { required } from "zod/mini";

// * схема категорий и подкатегорий курсов
const CategorySchema = new Schema(
    {
        name: { type: String, required: true },
        description: [String],
        price: Number,
        discount: Number,
        background: Buffer,
    },
    { _id: false },
);
CategorySchema.add({
    categories: [CategorySchema],
});

// * Схема для коллекции курсов в бд
export const CourseSchema = new Schema(
    {
        title: { type: String, required: true },
        categories: [mongoose.Schema.Types.Mixed],
    },
    { optimisticConcurrency: true },
);

// * Схема для коллекции админов в бд
export const AdminSchema = new Schema({
    login: { type: String, required: true },
    password: { type: String, required: true },
});
