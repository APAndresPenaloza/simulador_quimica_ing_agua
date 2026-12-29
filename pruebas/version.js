// node pruebas/version.js   ·   Pone ?v=… a los archivos que carga index.html, según su contenido, para que nadie se quede con una mezcla de archivos viejos y nuevos. Se corre después de cambiar algo de js/, css/ o lib/. Da lo mismo que nuevo_proyecto.py --sincronizar, de la skill.
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');
const RAIZ = path.join(__dirname, '..'), INDEX = path.join(RAIZ, 'index.html'), RE = /((?:src|href)="(?:js|css|lib)\/[^"?]+\.(?:js|css))(?:\?v=\w+)?"/g;
const orden = (a, b) => { for (let i = 0; ; i++) { if (a[i] === b[i]) continue; if (a[i] === undefined) return -1; if (b[i] === undefined) return 1; return a[i] < b[i] ? -1 : 1; } };
const version = () => { const h = createHash('sha1'); for (const c of ['css', 'js', 'lib']) for (const f of fs.readdirSync(path.join(RAIZ, c), { recursive: true }).map((x) => String(x).split(path.sep)).filter((x) => /\.(css|js)$/.test(x.at(-1))).sort(orden)) h.update(fs.readFileSync(path.join(RAIZ, c, ...f))); return h.digest('hex').slice(0, 8); };
module.exports = { version };
if (require.main === module) { const v = version(); fs.writeFileSync(INDEX, fs.readFileSync(INDEX, 'utf8').replace(RE, `$1?v=${v}"`)); console.log(v); }
