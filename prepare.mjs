import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { brotliDecompressSync } from "node:zlib";

const chunks = [
  "site-payload.br.b64",
  "site-payload-02.b64",
  "site-payload-03.b64",
  "site-payload-04.b64",
  "site-payload-05.b64",
  "site-payload-06.b64",
  "site-payload-08.b64",
  "site-payload-07.b64"
];
const encoded = chunks.map((name) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8").trim()).join("");
const archive = brotliDecompressSync(Buffer.from(encoded, "base64"));
const archivePath = "/tmp/tecking-site-payload.tar";
writeFileSync(archivePath, archive);
execFileSync("tar", ["-xf", archivePath, "-C", process.cwd()]);
console.log("TECKING.DEV static files prepared.");
