import mongoose, { model, Schema, Model } from "mongoose";

import { CourseSchema, AdminSchema } from "./schemas.js";
import { BaseSchemaType, EditBaseSchemaType } from "../config/types.js";
import { ModelDoc } from "./types.js";

import dotenv from "dotenv";
dotenv.config();

const uri = process.env.MONGODB_URI!;

export class DBModel {
    dbModel: Model<any>;
    readonly schema: Schema;

    constructor(modelName: string, schema: Schema) {
        this.schema = schema;
        this.dbModel = model(modelName, schema);
    }

    // * Добавить новую запись(и)
    async add(data: BaseSchemaType | BaseSchemaType[]): Promise<void> {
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
    async fetch(
        findBy: BaseSchemaType,
    ): Promise<ModelDoc<typeof this.schema> | null> {
        console.log("Поиск записи ...");
        const doc = await this.dbModel.findOne(findBy);
        return doc;
    }

    // * Обновление данных
    async update(data: EditBaseSchemaType): Promise<void> {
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

    constructor(uri: string) {
        this.uri = uri;
    }

    // * Подключение к БД
    async connect(): Promise<typeof mongoose> {
        try {
            const connection = await mongoose.connect(this.uri);
            console.log("MongoDB подключена");

            return connection;
        } catch (err) {
            throw new Error(`Ошибка подключения: ${err}`);
        }
    }

    // * Отключение от БД
    async disconnect(): Promise<void> {
        await mongoose.disconnect();
        console.log("Подключение к БД прервано");
    }
}

export const db = Object.assign(new DataBaseConnection(uri), {
    courses: new DBModel("courses", CourseSchema),
    admins: new DBModel("admins", AdminSchema),
});
