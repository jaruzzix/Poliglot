import { bundle } from "@adminjs/bundler";
import { componentLoader } from "../admin/components.js";

await bundle({
    destinationDir: "dist/public",
    componentLoader,
});
