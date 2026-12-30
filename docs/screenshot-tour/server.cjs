// Optional preview for browser IDEs. Local copies can just open index.html.
const {createServer} = require('node:http');
const {readFile} = require('node:fs/promises');
const {join} = require('node:path');
const types = new Map([
  ['index.html','text/html; charset=utf-8'],
  ['player.js','text/javascript; charset=utf-8'],
  ['sample.js','text/javascript; charset=utf-8'],
  ['editor.js','text/javascript; charset=utf-8'],
  ['wordmark.png','image/png']
]);
createServer(async (req,res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  if (!['GET','HEAD'].includes(req.method) || !types.has(name)) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const data = await readFile(join(__dirname,name));
    res.writeHead(200,{'Content-Type': types.get(name),'X-Content-Type-Options':'nosniff'});
    res.end(data);
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(Number(process.env.PORT) || 3000, '127.0.0.1', function () {
  console.log(`Screenshot Tour on http://127.0.0.1:${this.address().port}/`);
});
