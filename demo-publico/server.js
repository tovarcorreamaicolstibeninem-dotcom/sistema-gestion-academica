const path = require('node:path');
const express = require('express');
const jsonServer = require('json-server');

const server = jsonServer.create();
const root = __dirname;

server.disable('x-powered-by');
server.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});
server.get('/', (_request, response) => {
  response.sendFile(path.join(root, 'index.html'));
});
server.use('/js', express.static(path.join(root, 'js')));
server.use('/srs', express.static(path.join(root, 'srs')));
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(jsonServer.router(path.join(root, 'db-demo.json')));

const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => {
  console.log(`Demo server listening on port ${port}`);
});
