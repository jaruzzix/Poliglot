import mongoose, { model, Schema, InferSchemaType, Types } from "mongoose";
import { EditCourse, ViewCourse } from "../config/types.js";
import { EditCourseSchema, ViewCourseSchema } from "../config/schemas.js";
import { z } from "zod";

const uri = "mongodb://localhost:27017/PoliglotDB";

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

const CourseSchema = new Schema(
    {
        title: { type: String, required: true },
        categories: [CategorySchema],
    },
    { optimisticConcurrency: true },
);

type CourseDoc = InferSchemaType<typeof CourseSchema> & {
    _id: Types.ObjectId;
    __v: number;
};

const CourseModel = model("courses", CourseSchema);

// * Для просмотра
function toView(doc: CourseDoc): ViewCourse {
    return ViewCourseSchema.parse({
        title: doc.title,
        categories: doc.categories,
    });
}

// * Для редактирования
function toEdit(doc: CourseDoc): EditCourse {
    return EditCourseSchema.parse({
        id: doc._id.toString(),
        title: doc.title,
        categories: doc.categories,
        version: doc.__v,
    });
}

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
export async function addCourse(
    data: EditCourse | EditCourse[],
): Promise<void> {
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

// * Чтение всех записей
export async function fetchAllCourses(): Promise<CourseDoc[]> {
    console.log("Сбор данных...");
    const courses = await CourseModel.find();

    console.log("Данные успешно получены");
    return courses;
}

// * Поиск по id
export async function fetchCourseById(idx: string): Promise<CourseDoc | null> {
    console.log("Поиск записи ...");
    const course = await CourseModel.findById(idx);
    return course;
}

// * Обновление данных
export async function updateData(data: EditCourse): Promise<void> {
    const { id, version, ...fieldsToUpdate } = data;

    console.log("Обновление документа ...");
    const updated = await CourseModel.findOneAndUpdate(
        { _id: id, __v: version },
        { $set: fieldsToUpdate, $inc: { __v: 1 } },
        { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
        throw new Error("Конфликт версий: запись уже была изменена");
    }
    console.log("Документ обновлен успешно");
}

export async function deleteData(id: string | string[]): Promise<void> {
    const currentIdArr = Array.isArray(id) ? [...id] : [id];
    let deletedCount = 0;
    let notFound = 0;

    console.log(`Удаление ${currentIdArr.length} записей ...`);
    for (let idx of currentIdArr) {
        const deleted = await CourseModel.findByIdAndDelete(idx);
        if (deleted !== null) {
            deletedCount++;
        }
    }

    console.log(`Успешно удалено ${deletedCount} записей`);
}

connectDB()
    .then(() => {
        return deleteData("6b27e42d46659ff5eaa0a98e");

        // const data: EditCourse = {
        //     id: "6b271f93f502d9a4ac7e4f8c",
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
        //     ],
        //     version: 2,
        // };
        // return updateData(data).catch((err) => console.log(err));

        // fetchCourseById("6b271f93f502d9a4ac7e4f8c").then((data) =>
        //     console.log(data !== null ? toEdit(data) : null),
        // );

        // fetchAllCourses().then((data) => {
        //     const n = data.map((c) => toView(c));
        //     console.log(n[0]);
        // });

        const data: EditCourse = {
            title: "Курс английского для детей",
            categories: [
                {
                    name: "Базовый",
                    description: [
                        "Для детей возрастом от 3 до 7 лет",
                        "Игровой формат обучения",
                    ],
                    categories: [
                        {
                            name: "Групповой",
                            description: ["В группах до 20 детей"],
                            price: 1680,
                            discount: 25,
                            background: "1.webp",
                        },
                        {
                            name: "Индивидуальный",
                            description: [
                                "Преподаватель работает лично с ребенком",
                            ],
                            price: 1920,
                            discount: 25,
                            background: "2.webp",
                        },
                    ],
                },
                {
                    name: "Продвинутый",
                    description: [
                        "Для детей возрастом от 7 до 11 лет",
                        "Полное погружение в язык",
                        "Чтение книг, просмотр фильмов",
                    ],
                    categories: [
                        {
                            name: "Групповой",
                            description: ["В группах до 20 детей"],
                            price: 2210,
                            discount: 25,
                            background: "3.webp",
                        },
                        {
                            name: "Индивидуальный",
                            description: [
                                "Преподаватель работает лично с ребенком",
                            ],
                            price: 2460,
                            discount: 25,
                            background: "4.webp",
                        },
                    ],
                },
            ],
        };
        return addCourse(data);
    })
    .then(() => destroyConnection());
