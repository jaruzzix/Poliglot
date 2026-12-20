import mongoose, {
    model,
    Schema,
    InferSchemaType,
    Types,
    Model,
} from "mongoose";
import { EditCourse, ViewCourse } from "../config/types.js";
import { EditCourseSchema, ViewCourseSchema } from "../config/schemas.js";

const uri = "mongodb://localhost:27017/PoliglotDB";

export class DBModel<T> {
    constructor(private model: Model<T>) {
        this.model = model;
    }
}

export class DataBaseConnection {
    uri: string;
    [key: string]: string | DBModel<any> | ((...ars: any[]) => any);

    constructor(uri: string) {
        this.uri = uri;
        this.connectDB();
    }

    // * Подключение к БД
    private async connectDB(): Promise<void> {
        try {
            await mongoose.connect(this.uri);
            console.log("MongoDB подключена");
        } catch (err) {
            throw new Error(`Ошибка подключения: ${err}`);
        }
    }

    // * Отключение от БД
    async destroyConnection(): Promise<void> {
        await mongoose.disconnect();
        console.log("Подключение к БД прервано");
    }
}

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

// * Удаление записей
export async function deleteData(id: string | string[]): Promise<void> {
    const currentIdArr = Array.isArray(id) ? [...id] : [id];
    let deletedCount = 0;

    console.log(`Удаление ${currentIdArr.length} записей ...`);
    for (let idx of currentIdArr) {
        const deleted = await CourseModel.findByIdAndDelete(idx);
        if (deleted !== null) {
            deletedCount++;
        }
    }

    console.log(`Успешно удалено ${deletedCount} записей`);
}
