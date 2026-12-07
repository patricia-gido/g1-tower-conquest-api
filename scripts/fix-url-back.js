const fs = require('fs');
const path = 'postman/Tower Conquest.postman_collection.json';
const col = JSON.parse(fs.readFileSync(path, 'utf8'));

function walk(items, fn) {
  for (const it of items) {
    fn(it);
    if (it.item) walk(it.item, fn);
  }
}

walk(col.item, (it) => {
  if (it.request && it.request.url) {
    let raw = typeof it.request.url === 'string' ? it.request.url : it.request.url.raw;
    if (raw && raw.includes('{{baseUrl}}')) {
      const pathPart = raw.replace('{{baseUrl}}', '').replace(/^\//, '');
      const newRaw = 'http://localhost:3001/' + pathPart;
      const [pathOnly, queryString] = newRaw.split('?');
      const pathSegs = pathOnly.replace('http://localhost:3001/', '').split('/').filter(Boolean);
      const query = [];
      if (queryString) {
        for (const pair of queryString.split('&')) {
          const [k, v] = pair.split('=');
          query.push({ key: k, value: v });
        }
      }
      it.request.url = {
        raw: newRaw,
        protocol: 'http',
        host: ['localhost'],
        port: '3001',
        path: pathSegs,
        query: query
      };
      console.log('REVERTED:', it.name, '->', newRaw);
    }
  }
  const creds = {
    'LOGIN AS ADMIN': { school_id: '2024-9999', password: 'password123' },
    'LOGIN AS PLAYER': { school_id: '2024-1001', password: 'password123' },
    'LOGIN AS HOST': { school_id: '2024-2001', password: 'password123' },
  };
  if (creds[it.name] && it.request) {
    it.request.body = {
      mode: 'raw',
      raw: JSON.stringify(creds[it.name], null, 2),
      options: { raw: { language: 'json' } }
    };
  }
});

fs.writeFileSync(path, JSON.stringify(col, null, 2));
console.log('SAVED - bumalik na sa localhost:3001');