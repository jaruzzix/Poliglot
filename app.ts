import AdminJS from "adminjs";
import express from "express";
import * as AdminJSMongoose from "@adminjs/mongoose";

import { db } from "./db/connection.js";
import { createSessionStore } from "./admin/session.js";
import { createAdminRouter } from "./admin/router.js";

import dotenv from "dotenv";
dotenv.config();

const app = express();

AdminJS.registerAdapter({
    Resource: AdminJSMongoose.Resource,
    Database: AdminJSMongoose.Database,
});

await db.connect();
const admin = new AdminJS({
    rootPath: "/admin",
});

const sessionStore = createSessionStore();
const adminRouter = createAdminRouter(admin, sessionStore);

app.use(admin.options.rootPath, adminRouter);
app.use(express.static("public"));

app.listen(3000, () => {
    console.log("Сервер запущен на http://localhost:3000");
});
