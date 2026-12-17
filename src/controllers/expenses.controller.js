'use strict';

const expensesService = require('../services/expenses.service');
const {
  validateExpense,
  validateExpenseUpdate,
  parseFilters,
} = require('../utils/validation');

const NOT_FOUND = { message: 'Expense not found' };

async function getAll(req, res) {
  const { filters, errors } = parseFilters(req.query);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  res.send(await expensesService.getAll(filters));
}

async function getStats(req, res) {
  const { filters, errors } = parseFilters(req.query);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  res.send(await expensesService.getStats(filters));
}

async function getOne(req, res) {
  const expense = await expensesService.getById(req.params.id);

  if (!expense) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.send(expense);
}

async function create(req, res) {
  const { data, errors } = validateExpense(req.body);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  res.status(201).send(await expensesService.create(data));
}

async function update(req, res) {
  const { data, errors } = validateExpenseUpdate(req.body);

  if (errors.length) {
    res.status(400).send({ errors });

    return;
  }

  const expense = await expensesService.update(req.params.id, data);

  if (!expense) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.send(expense);
}

async function remove(req, res) {
  const isRemoved = await expensesService.remove(req.params.id);

  if (!isRemoved) {
    res.status(404).send(NOT_FOUND);

    return;
  }

  res.sendStatus(204);
}

module.exports = {
  getAll,
  getStats,
  getOne,
  create,
  update,
  remove,
};
