import { createHash } from "node:crypto";
import { BaseAdminSchema } from "./schemas.js";
import { db } from "../db/connection.js";

export function sha256(input: string): string {
    return createHash("sha256").update(input, "utf8").digest("hex");
}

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
