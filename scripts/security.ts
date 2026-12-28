import { createHash } from "node:crypto";
import { Schema } from "mongoose";

import { BaseAdminSchema } from "../config/schemas.js";
import { db } from "../db/connection.js";
import { ModelDoc } from "../db/types.js";
import { BaseSchemaType, EditBaseSchemaType } from "../config/types.js";

// * Получение хэша
export function sha256(input: string): string {
    return createHash("sha256").update(input, "utf8").digest("hex");
}

// * аутентификатор
export async function authenticate(login: string, password: string) {
    try {
        const findBy = BaseAdminSchema.parse({
            login: login,
            password: password,
        });

        const data = await db.admins.fetch(findBy);
        if (data) {
            console.log("Аутентификация прошла успешно");
            console.log(`Вход учетной записи ${findBy.login}`);
            return { login: data?.login, password: data?.password };
        } else {
            console.log("Учетная запись не найдена");
            return null;
        }
    } catch (err) {
        console.log("Ошибка валидации: ", err);
        return null;
    }
}

// ? Для просмотра
export function toView<TSchema extends Schema>(
    doc: ModelDoc<TSchema>,
): BaseSchemaType {
    const { _id, __v, ...rest } = JSON.parse(JSON.stringify(doc));
    return rest as BaseSchemaType;
}

// ? Для редактирования
export function toEdit<TSchema extends Schema>(
    doc: ModelDoc<TSchema>,
): EditBaseSchemaType {
    return JSON.parse(JSON.stringify(doc)) as EditBaseSchemaType;
}
