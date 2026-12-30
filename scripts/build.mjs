import fs from "node:fs";
import {createHash} from "node:crypto";
const assets = {};
for (const name of fs.readdirSync("client", { recursive: true })) {
  if (!fs.statSync("client/" + name).isFile()) continue;
  const mime = {
    html: "text/html; charset=utf-8",
    css: "text/css",
    js: "text/javascript",
    png: "image/png",
    jpg: "image/jpeg",
  }[name.split(".").pop()];
  if (!mime) throw Error(name);
  assets["/" + name] = [
    mime,
    fs.readFileSync("client/" + name).toString("base64"),
  ];
}
const template=fs.readFileSync('scripts/cache-worker.txt','utf8')
const hash=createHash('sha256').update(template).update(JSON.stringify(assets)).digest('hex').slice(0,16)
const script=template.replace('CONTENT_HASH',hash).replace('FILE_LIST',JSON.stringify(Object.keys(assets)))
assets['/sw.js']=['text/javascript',Buffer.from(script).toString('base64')]
fs.mkdirSync("dist/.openai", { recursive: true });
fs.mkdirSync("dist/server", { recursive: true });
fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
fs.cpSync("drizzle", "dist/drizzle", {recursive:true});
fs.writeFileSync(
  "dist/server/index.js",
  "const assets=" +
    JSON.stringify(assets) +
    ";\n" +
    fs.readFileSync("client/products.js","utf8").split("export async function lookupProducts")[0].replaceAll("export function","function") + "\n" +
    fs.readFileSync("worker/products.mjs", "utf8") + "\n" +
    fs.readFileSync("worker/feedback.mjs","utf8") + "\n" +
    fs.readFileSync("worker/account.mjs","utf8") + "\n" +
    fs.readFileSync("worker/handler.mjs", "utf8"),
);
