'use strict';
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

// TODO (step B1): call connectDB() from ./config/db before app.listen

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
