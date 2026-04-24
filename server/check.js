const { Client } = require('pg');
const client = new Client({user: 'postgres', password: '123456', host: 'localhost', port: 5432, database: 'shopee_ads_mastery'});
client.connect().then(() => {
  client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'").then(res => {
    console.log(res.rows.map(r => r.column_name));
    client.end();
  });
});
