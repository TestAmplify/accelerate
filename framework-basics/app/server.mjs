import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const html = await readFile(new URL("./index.html", import.meta.url));
createServer((_request, response) => {
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  response.end(html);
}).listen(4174, "127.0.0.1");
