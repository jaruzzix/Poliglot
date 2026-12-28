import { authenticate } from "../scripts/security.js";
import AdminJSExpress from "@adminjs/express";
import AdminJS from "adminjs";
import session from "express-session";
import dotenv from "dotenv";

dotenv.config();

const sessionSecret = process.env.ADMIN_SESSION_SECRET!;

export const createAdminRouter = (
    admin: AdminJS,
    sessionStore: session.Store,
) => {
    return AdminJSExpress.buildAuthenticatedRouter(
        admin,
        {
            authenticate,
            cookieName: "adminjs_auth",
            cookiePassword: sessionSecret,
        },
        null,
        {
            store: sessionStore,
            resave: false,
            saveUninitialized: false,
            secret: sessionSecret,
            cookie: {
                httpOnly: process.env.NODE_ENV === "production",
                secure: process.env.NODE_ENV === "production",
            },
            name: "adminjs.sid",
        },
    );
};
