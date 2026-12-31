import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { brotliDecompressSync } from "node:zlib";

const encodedPath = new URL("./site-payload.br.b64", import.meta.url);
const archivePath = "/tmp/tecking-site-payload.tar";
const encoded = readFileSync(encodedPath, "utf8").trim();
const archive = brotliDecompressSync(Buffer.from(encoded, "base64"));
writeFileSync(archivePath, archive);
execFileSync("tar", ["-xf", archivePath, "-C", process.cwd()]);
unlinkSync(archivePath);
console.log("TECKING.DEV static files prepared in dist/.");
