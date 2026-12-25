import { Schema } from "mongoose";

// * схема категорий и подкатегорий курсов
const CategorySchema = new Schema(
    {
        name: { type: String, required: true },
        description: [String],
        price: Number,
        discount: Number,
        background: String,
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
        categories: [CategorySchema],
    },
    { optimisticConcurrency: true },
);

// * Схема для коллекции админов в бд
export const AdminSchema = new Schema({
    login: { type: String, required: true },
    password: { type: String, required: true },
});
