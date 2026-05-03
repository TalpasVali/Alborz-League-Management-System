const http = require('http');

const data = JSON.stringify({
    email: 'admin@liga.com',
    password: 'Parola123!'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/auth/signin',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    console.log(`Status Code: ${res.statusCode}`);
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => console.log('Body:', body));
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
