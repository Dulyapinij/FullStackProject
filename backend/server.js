const https = require('https');
const app = require('./app');
const fs = require('fs');
const path = require('path');

const httpsOptions = {
    key: fs.readFileSync(path.join(__dirname, 'certs', 'key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'certs', 'cert.pem'))
};

const server = https.createServer(httpsOptions, app);
const { API_PORT } = process.env;
const port = process.env.PORT || API_PORT || 4001;

server.listen(port, () => {
    console.log(`Server is running on https://localhost:${port}`);
});