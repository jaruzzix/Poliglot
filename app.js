import AdminJS from "adminjs";
import AdminJSExpress from "@adminjs/express";
import express from "express";

const app = express();

const admin = new AdminJS({});
const adminRouter = AdminJSExpress.buildRouter(admin);

app.use(admin.options.rootPath, adminRouter);
app.use(express.static("public"));

app.listen(3000, () => {
    console.log("Сервер запущен на http://localhost:3000");
});
