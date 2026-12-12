import * as fs from "node:fs/promises";
import { z } from "zod";

const COURSES_PATH = "courses/courses.json";

// * Базовая схема категории
const CategorySchema = z.object({
    name: z.string(),
    description: z.array(z.string()),
    price: z.number().optional(),
    discount: z.number().optional(),
    background: z.string().optional(),
    get categories() {
        return z.array(CategorySchema).optional();
    },
});

// * Схема объекта курса
const CoursesItemSchema = z.object({
    title: z.string(),
    categories: z.array(CategorySchema).optional(),
});

// * Схема JSON объекта
const CoursesJSONSchema = z.object({
    items: z.array(CoursesItemSchema),
});

type Category = z.infer<typeof CategorySchema>;
type CoursesItem = z.infer<typeof CoursesItemSchema>;
type CoursesJSON = z.infer<typeof CoursesJSONSchema>;

// * Функция чтения JSON файла
async function readCoursesFile(): Promise<CoursesJSON> {
    const raw: unknown = JSON.parse(await fs.readFile(COURSES_PATH, "utf-8"));
    return CoursesJSONSchema.parse(raw);
}

// * Функция записи в JSON файл
async function writeCourseFile(data: CoursesJSON) {
    await fs.writeFile(COURSES_PATH, JSON.stringify(data, null, 4));
}

// * Функция для добавления курса
async function addCourse(data: CoursesItem) {
    const courses: CoursesJSON = await readCoursesFile();
    const validatedData: CoursesItem = CoursesItemSchema.parse(data);

    courses.items = [...courses.items, validatedData];

    await writeCourseFile(courses);
}

// * Функция для удаления курса
async function removeCourse(idx: number | number[]) {
    const inputIdx = Array.isArray(idx) ? [...idx] : [idx];
    const courses: CoursesJSON = await readCoursesFile();
    const items: CoursesItem[] = courses.items;

    if (!inputIdx.every(Number.isInteger)) {
        throw new TypeError("Индексы должны быть целыми числами типа Number");
    }

    if (inputIdx.some((i) => i < 0 || i >= items.length)) {
        throw new RangeError("Индекс вне диапазона");
    }

    const idxSet = new Set(inputIdx);
    courses.items = items.filter((_, i) => !idxSet.has(i));

    await writeCourseFile(courses);
}
