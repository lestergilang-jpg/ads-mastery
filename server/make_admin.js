const { Client } = require('pg');
const client = new Client({
  user: 'postgres',
  password: '123456',
  host: 'localhost',
  port: 5432,
  database: 'shopee_ads_mastery'
});

client.connect().then(async () => {
  try {
    await client.query("UPDATE users SET role='admin' WHERE email LIKE '%paytronik%'");
    console.log('Sukses ubah role paytronik ke admin');
  } catch (err) {
    console.error(err);
  } finally {
    client.end();
  }
});
