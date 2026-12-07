/* eslint-disable @typescript-eslint/no-require-imports */
const http = require("http");
const next = require("next");

const dev = false;
const hostname = process.env.HOST || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http
    .createServer((req, res) => {
      handle(req, res);
    })
    .listen(port, hostname, () => {
      console.log(`Elevate at DVT listening on http://${hostname}:${port}`);
    });
});

