const { Client } = require('pg');
const client = new Client({user: 'postgres', password: '123456', host: 'localhost', port: 5432, database: 'shopee_ads_mastery'});
client.connect().then(() => {
  client.query("UPDATE users SET is_verified = true").then(() => {
    console.log("All users verified");
    client.end();
  });
});
