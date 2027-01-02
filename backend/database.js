require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const connectionSettings = require('./database/connection');

const pool = mysql.createPool({
  ...connectionSettings,
  // Return DECIMAL prices as numbers instead of strings like "749.00"
  decimalNumbers: true,
});

module.exports = pool;
