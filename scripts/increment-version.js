import fs from "fs";
import pkg from "../package.json" assert { type: "json" };

const tag = process.env.GITHUB_REF_NAME || "v1.0.0";
const version = tag.replace("v", "");

pkg.version = version;

fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2));

console.log("Version set to", version);
