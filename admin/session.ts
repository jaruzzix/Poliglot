import mongoose from "mongoose";
import MongoStore from "connect-mongo";

export const createSessionStore = () => {
    return MongoStore.create({
        client: mongoose.connection.getClient(),
        collectionName: "adminjs_sessions",
        stringify: false,
        autoRemove: "interval",
        autoRemoveInterval: 10,
        ttl: 14 * 24 * 60 * 60,
    });
};
