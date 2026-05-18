const http = require('http');

const payload = JSON.stringify({
  model: "gemma4:latest",
  messages: [
    {
      role: "user",
      content: "hola, eres capaz de responder en JSON?",
    }
  ],
  format: {
    type: "object",
    properties: {
      respuesta: { type: "string" }
    },
    required: ["respuesta"]
  },
  stream: false
});

const req = http.request({
  hostname: 'localhost',
  port: 11434,
  path: '/api/chat',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': payload.length
  }
}, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(`STATUS: ${res.statusCode}`);
    console.log(`BODY: ${data}`);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(payload);
req.end();
