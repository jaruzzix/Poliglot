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
        return data !== null
            ? { login: data?.login, password: data?.password }
            : null;
    } catch (err) {
        console.log("Ошибка валидации: ", err);
        return null;
    }
}
