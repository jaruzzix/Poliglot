import { ComponentLoader } from "adminjs";
import path from "node:path";

const componentLoader = new ComponentLoader();

// Регистрируем кастомный компонент для редактирования категорий
const Components = {
    CoursesEditor: componentLoader.add(
        "CoursesEditor",
        path.join(import.meta.dirname, "courses-editor"),
    ),
    CoursesList: componentLoader.add(
        "CoursesList",
        path.join(import.meta.dirname, "courses-list"),
    ),
};

export { componentLoader, Components };
