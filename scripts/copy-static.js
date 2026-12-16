const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const outputDirectory = path.join(root, "dist");

fs.mkdirSync(outputDirectory, { recursive: true });

for (const file of ["index.html", "main.js", "projects.js"]) {
  fs.copyFileSync(path.join(root, file), path.join(outputDirectory, file));
}

fs.cpSync(path.join(root, "assets"), path.join(outputDirectory, "assets"), {
  recursive: true,
});
