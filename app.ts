import "dotenv/config";

import AdminJS, { actions } from "adminjs";
import express from "express";
import * as AdminJSMongoose from "@clement_lores/adminjs-mongoose";
import { componentLoader, Components } from "./admin/components.js";

import { db } from "./db/connection.js";
import { createSessionStore } from "./admin/session.js";
import { createAdminRouter } from "./admin/router.js";

const app = express();

AdminJS.registerAdapter({
    Resource: AdminJSMongoose.Resource as any,
    Database: AdminJSMongoose.Database as any,
});

await db.connect();

const admin = new AdminJS({
    resources: [
        {
            resource: db.admins.dbModel,
            options: {
                id: "Администраторы",
                navigation: null,
                listProperties: ["login"],
            },
        },
        {
            resource: db.courses.dbModel,
            options: {
                id: "Курсы",
                navigation: null,
                properties: {
                    categories: {
                        type: "mixed",
                        components: {
                            edit: Components.CoursesEditor,
                            show: Components.CoursesEditor,
                        },
                    },
                },
                actions: {
                    list: { component: Components.CoursesList },
                },
            },
        },
    ],
    componentLoader,
    rootPath: "/admin",
    assets: {
        coreScripts: {
            "app.bundle.js": "/admin-assets/app.bundle.js",
            "components.bundle.js": "/admin-assets/components.bundle.js",
            "design-system.bundle.js": "/admin-assets/design-system.bundle.js",
            "global.bundle.js": "/admin-assets/global.bundle.js",
        },
    },
});

const sessionStore = createSessionStore();
const adminRouter = createAdminRouter(admin, sessionStore);

app.use(express.static("public"));
app.use("/admin-assets", express.static("dist/public"));
app.use(admin.options.rootPath, adminRouter);

app.listen(3000, () => {
    console.log("Сервер запущен на http://localhost:3000");
});
