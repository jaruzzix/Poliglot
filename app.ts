import AdminJS from "adminjs";
import AdminJSExpress from "@adminjs/express";
import express from "express";
import { db } from "./db/connection.js";
import { authenticate } from "./config/security.js";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import * as AdminJSMongoose from "@adminjs/mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();

AdminJS.registerAdapter({
    Resource: AdminJSMongoose.Resource,
    Database: AdminJSMongoose.Database,
});

await db.connect();
const admin = new AdminJS({});

const sessionStore = MongoStore.create({
    client: mongoose.connection.getClient(), // переиспользуем клиент Mongoose
    collectionName: "adminjs_sessions",
    stringify: false,
    autoRemove: "interval",
    autoRemoveInterval: 10,
    ttl: 14 * 24 * 60 * 60, // 14 дней
});

const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
    admin,
    {
        authenticate,
        cookieName: "adminjs",
        cookiePassword: process.env.ADMIN_COOKIE_SECRET!,
    },
    null,
    {
        store: sessionStore,
        resave: true,
        saveUninitialized: true,
        secret: "sessionsecret",
        cookie: {
            httpOnly: process.env.NODE_ENV === "production",
            secure: process.env.NODE_ENV === "production",
        },
        name: "adminjs",
    },
);

app.use(admin.options.rootPath, adminRouter);
app.use(express.static("public"));

app.listen(3000, () => {
    console.log("Сервер запущен на http://localhost:3000");
});
