import { print } from "graphql";
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { join, dirname } from "path";
import { mergeTypeDefs } from "@graphql-tools/merge";
import { loadFilesSync } from "@graphql-tools/load-files";

// Create equivalents for __dirname and __filename in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const typesArray = loadFilesSync(join(__dirname, "appsync/schemas"), {
  extensions: ["graphql"],
});
const typeDefs = mergeTypeDefs(typesArray);

const typeDefsString = print(typeDefs);

writeFileSync(join(__dirname, "appsync/schema.graphql"), typeDefsString);
console.log("Schema merged successfully!");
