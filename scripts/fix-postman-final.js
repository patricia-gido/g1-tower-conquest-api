const fs = require('fs');
const path = 'postman/Tower Conquest.postman_collection.json';
const col = JSON.parse(fs.readFileSync(path, 'utf8'));

function walk(items, fn) {
  for (const it of items) {
    fn(it);
    if (it.item) walk(it.item, fn);
  }
}

// 1. Ayusin lahat ng URL: localhost:3001 -> {{baseUrl}}
walk(col.item, (it) => {
  if (it.request && it.request.url) {
    let raw = typeof it.request.url === 'string' ? it.request.url : it.request.url.raw;
    if (raw && raw.includes('localhost:3001')) {
      raw = raw.replace('http://localhost:3001', '{{baseUrl}}');
      if (typeof it.request.url === 'string') it.request.url = raw;
      else {
        it.request.url.raw = raw;
        it.request.url.host = ['{{baseUrl}}'];
        // tanggalin yung port na hardcoded
        delete it.request.url.port;
      }
      console.log('FIXED URL:', it.name, '->', raw);
    }
  }
});

// 2. Ayusin yung 3 login gamit yung totoong users sa DB mo
const creds = {
  'LOGIN AS ADMIN': { school_id: '2024-9999', password: 'password123' },
  'LOGIN AS PLAYER': { school_id: '2024-1001', password: 'password123' },
  'LOGIN AS HOST': { school_id: '2024-2001', password: 'password123' },
};
walk(col.item, (it) => {
  if (creds[it.name]) {
    const c = creds[it.name];
    it.request.body = {
      mode: 'raw',
      raw: JSON.stringify(c, null, 2),
      options: { raw: { language: 'json' } }
    };
    it.request.header = [{ key: 'Content-Type', value: 'application/json' }];
    const tokenName = it.name === 'LOGIN AS ADMIN' ? 'adminToken' : it.name === 'LOGIN AS PLAYER' ? 'playerToken' : 'hostToken';
    it.event = [{
      listen: 'test',
      script: { type: 'text/javascript', exec: [
        'pm.test("200", () => pm.response.to.have.status(200));',
        `pm.collectionVariables.set("${tokenName}", pm.response.json().token);`
      ]}
    }];
    console.log('FIXED LOGIN:', it.name, c.school_id);
  }
});

let count = 0;
walk(col.item, () => count++);
console.log('TOTAL REQUESTS:', count);
if (count < 45) console.log('KULANG KA PA NG', 45 - count, 'REQUEST. Mag-add ka pa ng Me 401 sa Postman app.');

fs.writeFileSync(path, JSON.stringify(col, null, 2));
console.log('SAVED!');