import mongoose, { model, Schema, InferSchemaType } from "mongoose";
import { z } from "zod";

const uri = "mongodb://localhost:27017/PoliglotDB";

// * Базовая схема категории
const CategoryZodSchema = z.object({
    name: z.string(),
    description: z.array(z.string()),
    price: z.number().optional(),
    discount: z.number().optional(),
    background: z.string().optional(),
    get categories() {
        return z.array(CategoryZodSchema).optional();
    },
});

// * Схема объекта курса
const CourseZodSchema = z.object({
    title: z.string(),
    categories: z.array(CategoryZodSchema).optional(),
});

const CategorySchema = new Schema({
    name: { type: String, required: true },
    description: [String],
    price: Number,
    discount: Number,
    background: String,
});
CategorySchema.add({
    categories: [CategorySchema],
});

const CourseSchema = new Schema({
    title: { type: String, required: true },
    categories: [CategorySchema],
});

type Category = z.infer<typeof CategoryZodSchema>;
type Course = z.infer<typeof CourseZodSchema>;

type CourseDoc = InferSchemaType<typeof CourseSchema>;

const CourseModel = model("courses", CourseSchema);

// * Подключение к БД
export async function connectDB(): Promise<void> {
    try {
        await mongoose.connect(uri);
        console.log("MongoDB подключена");
    } catch (err) {
        console.error("Ошибка подключения:", err);
        process.exit(1);
    }
}

// * Отключение от БД
export async function destroyConnection(): Promise<void> {
    await mongoose.disconnect();
    console.log("Подключение к БД прервано");
}

// * Добавить курс(ы)
export async function addCourse(data: Course | Course[]): Promise<void> {
    const correctData = Array.isArray(data) ? [...data] : [data];

    console.log("Создание записи ...");
    const cleanData = correctData.map((entryData) =>
        Object.fromEntries(
            Object.entries(entryData).filter(([, v]) => v !== undefined),
        ),
    );
    await CourseModel.insertMany(cleanData);
    console.log("Запись успешно создана");
}

export async function fetchAllCourses(): Promise<CourseDoc[]> {
    console.log("Сбор данных...");
    const courses = await CourseModel.find();

    console.log("Данные успешно получены");
    return courses;
}

connectDB()
    .then(() => {
        fetchAllCourses().then((data) => console.log(data));
        // const data: Course = {
        //     title: "Курс английского для детей",
        //     categories: [
        //         {
        //             name: "Базовый",
        //             description: [
        //                 "Для детей возрастом от 3 до 7 лет",
        //                 "Игровой формат обучения",
        //             ],
        //             categories: [
        //                 {
        //                     name: "Групповой",
        //                     description: ["В группах до 20 детей"],
        //                     price: 1680,
        //                     discount: 25,
        //                     background: "1.webp",
        //                 },
        //                 {
        //                     name: "Индивидуальный",
        //                     description: [
        //                         "Преподаватель работает лично с ребенком",
        //                     ],
        //                     price: 1920,
        //                     discount: 25,
        //                     background: "2.webp",
        //                 },
        //             ],
        //         },
        //         {
        //             name: "Продвинутый",
        //             description: [
        //                 "Для детей возрастом от 7 до 11 лет",
        //                 "Полное погружение в язык",
        //                 "Чтение книг, просмотр фильмов",
        //             ],
        //             categories: [
        //                 {
        //                     name: "Групповой",
        //                     description: ["В группах до 20 детей"],
        //                     price: 2210,
        //                     discount: 25,
        //                     background: "3.webp",
        //                 },
        //                 {
        //                     name: "Индивидуальный",
        //                     description: [
        //                         "Преподаватель работает лично с ребенком",
        //                     ],
        //                     price: 2460,
        //                     discount: 25,
        //                     background: "4.webp",
        //                 },
        //             ],
        //         },
        //     ],
        // };
        // return addCourse(data);
    })
    .then(() => destroyConnection());
