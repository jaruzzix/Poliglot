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

type ModelDoc<TSchema extends Schema> = InferSchemaType<TSchema> & {
    _id: Types.ObjectId;
    __v: number;
};
export class DBModel {
    private dbModel: Model<any>;
    readonly schema: Schema;

    constructor(modelName: string, schema: Schema) {
        this.schema = schema;
        this.dbModel = model(modelName, schema);
    }

    // * Добавить новую запись(и)
    async add(data: unknown | unknown[]): Promise<void> {
        const correctData = Array.isArray(data) ? [...data] : [data];

        console.log("Создание записи ...");
        const cleanData = correctData.map((entryData) =>
            Object.fromEntries(
                Object.entries(entryData).filter(([, v]) => v !== undefined),
            ),
        );
        await this.dbModel.insertMany(cleanData);
        console.log("Запись успешно создана");
    }

    // * Чтение всех записей
    async fetchAll(): Promise<ModelDoc<typeof this.schema>[]> {
        console.log("Сбор данных...");
        const docs = await this.dbModel.find();

        console.log("Данные успешно получены");
        return docs;
    }

    // * Поиск по id
    async fetchById(idx: string): Promise<ModelDoc<typeof this.schema> | null> {
        console.log("Поиск записи ...");
        const doc = await this.dbModel.findById(idx);
        return doc;
    }

    // * Обновление данных
    async update(data: EditCourse): Promise<void> {
        const { id, version, ...fieldsToUpdate } = data;

        console.log("Обновление документа ...");
        const updated = await this.dbModel.findOneAndUpdate(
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
    async delete(id: string | string[]): Promise<void> {
        const currentIdArr = Array.isArray(id) ? [...id] : [id];
        let deletedCount = 0;

        console.log(`Удаление ${currentIdArr.length} записей ...`);
        for (let idx of currentIdArr) {
            const deleted = await this.dbModel.findByIdAndDelete(idx);
            if (deleted !== null) {
                deletedCount++;
            }
        }

        console.log(`Успешно удалено ${deletedCount} записей`);
    }
}

export class DataBaseConnection {
    private uri: string;
    [key: string]: string | DBModel | ((...ars: any[]) => any);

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

// схема категорий и подкатегорий курсов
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
const CourseSchema = new Schema(
    {
        title: { type: String, required: true },
        categories: [CategorySchema],
    },
    { optimisticConcurrency: true },
);

// * Схема для коллекции админов в бд
const AdminSchema = new Schema({
    login: { type: String, required: true },
    password: { type: String, required: true },
});

// * Для просмотра
function toView<TSchema extends Schema>(doc: ModelDoc<TSchema>): ViewCourse {
    return ViewCourseSchema.parse({
        title: doc.title,
        categories: doc.categories,
    });
}

// * Для редактирования
function toEdit<TSchema extends Schema>(doc: ModelDoc<TSchema>): EditCourse {
    return EditCourseSchema.parse({
        id: doc._id.toString(),
        title: doc.title,
        categories: doc.categories,
        version: doc.__v,
    });
}

// const courses = new DBModel("courses", CourseSchema);
// const admins = new DBModel("admins", AdminSchema);

// const db_connection = new DataBaseConnection(uri);
// db_connection.courses = courses;
// db_connection.admins = admins;

// db_connection.admins
//     .update("6b2822a96bdf90147ed8a438")
//     .then((data) => console.log(data))
//     .then(() => db_connection.destroyConnection());
