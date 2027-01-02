// Runs one SQL file against the database in .env.
// Usage: node database/run-sql.js database/seed.sql
require('dotenv').config({ quiet: true });
const fs = require('fs');
const mysql = require('mysql2/promise');
const connectionSettings = require('./connection');

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Pass the path of a .sql file');

  const connection = await mysql.createConnection({
    ...connectionSettings,
    multipleStatements: true,
  });
  try {
    await connection.query(fs.readFileSync(file, 'utf8'));
    console.log(`Ran ${file} on ${process.env.DB_NAME}`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
