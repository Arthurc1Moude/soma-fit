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
// Use distinct paths, since older installed workers match only pathnames.
const prefix='/static-'+hash
for(const [path,[mime,encoded]] of Object.entries(assets)){
 if(path!=='/index.html'&&!path.endsWith('.js'))continue
 let source=Buffer.from(encoded,'base64').toString()
 if(path==='/index.html')source=source.replace(/(src|href)="\//g,'$1="'+prefix+'/')
 else if(path.startsWith('/assets/'))source=source.replace(/(from\s*")\//g,'$1'+prefix+'/')
 assets[path]=[mime,Buffer.from(source).toString('base64')]
}
const paths=Object.keys(assets).map(p=>p==='/index.html'||p.endsWith('.jpg')?p:prefix+p)
const script=template.replace('CONTENT_HASH',hash).replace('FILE_LIST',JSON.stringify(paths))
assets['/sw.js']=['text/javascript',Buffer.from(script).toString('base64')]
fs.mkdirSync("dist/.openai", { recursive: true });
fs.mkdirSync("dist/server", { recursive: true });
fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
fs.cpSync("drizzle", "dist/drizzle", {recursive:true});
fs.writeFileSync(
  "dist/server/index.js",
  "const prefix="+JSON.stringify(prefix)+";const assets=" +
    JSON.stringify(assets) +
    ";\n" +
    fs.readFileSync("client/products.js","utf8").split("export async function lookupProducts")[0].replaceAll("export function","function") + "\n" +
    fs.readFileSync("worker/products.mjs", "utf8") + "\n" +
    fs.readFileSync("worker/account.mjs","utf8") + "\n" +
    fs.readFileSync("worker/handler.mjs", "utf8"),
);
