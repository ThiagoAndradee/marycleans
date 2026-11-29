// Armazenamento dos pedidos (só servidor). Em produção: Vercel Blob privado (precisa de BLOB_READ_WRITE_TOKEN).
// Sem token, ou com MC_STORE_DIR definido: ficheiros numa pasta local (testes e dev).
// Pastas: pedidos/<nr>.json + pedidos/index.json, clientes/<id>.json + clientes/index.json,
// fotos/<nr>/<n>.jpg, config/disponibilidade.json.
import fs from "fs";
import path from "path";

const LOCAL = process.env.MC_STORE_DIR || (!process.env.BLOB_READ_WRITE_TOKEN ? path.join(process.cwd(), ".dados-exp") : null);

function local() {
  const root = path.resolve(LOCAL);
  const ab = (p) => { const x = path.resolve(root, p); if (!x.startsWith(root + path.sep)) throw new Error("caminho"); return x; };
  return {
    tipo: "local",
    async readBuffer(p) { try { return fs.readFileSync(ab(p)); } catch { return null; } },
    async readJSON(p, fb) { try { return JSON.parse(fs.readFileSync(ab(p), "utf8")); } catch { return fb; } },
    async writeJSON(p, d) { fs.mkdirSync(path.dirname(ab(p)), { recursive: true }); fs.writeFileSync(ab(p), JSON.stringify(d, null, 2)); },
    async writeBuffer(p, b) { fs.mkdirSync(path.dirname(ab(p)), { recursive: true }); fs.writeFileSync(ab(p), b); },
    async remove(p) { try { fs.unlinkSync(ab(p)); } catch {} },
  };
}

function blob() {
  const B = require("@vercel/blob");
  const ACCESS = "private";
  const readBuffer = async (p) => {
    try {
      const r = await B.get(p, { access: ACCESS, useCache: false });
      if (!r || r.statusCode !== 200) return null;
      return Buffer.from(await new Response(r.stream).arrayBuffer());
    } catch { return null; }
  };
  return {
    tipo: "blob",
    readBuffer,
    async readJSON(p, fb) { const b = await readBuffer(p); try { return b ? JSON.parse(b.toString("utf8")) : fb; } catch { return fb; } },
    writeJSON: (p, d) => B.put(p, JSON.stringify(d, null, 2), { access: ACCESS, addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 60 }),
    writeBuffer: (p, b, ct) => B.put(p, b, { access: ACCESS, addRandomSuffix: false, allowOverwrite: true, contentType: ct || "application/octet-stream" }),
    remove: (p) => B.del(p),
  };
}

const store = LOCAL ? local() : blob();
export default store;
