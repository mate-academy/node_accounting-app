'use strict';

const express = require('express');
const { expensesRouter } = require('./routes/expenses.router');

function createServer() {
  const app = express();

  app.use(express.json());
  app.use('/expenses', expensesRouter);

  app.use((req, res) => {
    res.status(404).send({ message: 'Not found' });
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      res.status(400).send({ message: 'Request body is not a valid JSON' });

      return;
    }

    res.status(500).send({ message: 'Something went wrong' });
  });

  return app;
}

module.exports = { createServer };
