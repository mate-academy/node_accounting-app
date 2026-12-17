'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_PATH = path.resolve(__dirname, '..', '..', 'data', 'expenses.json');

async function read() {
  try {
    const content = await fs.readFile(DATA_PATH, 'utf8');

    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function write(expenses) {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(expenses, null, 2));
}

function filter(expenses, { user, categories, from, to }) {
  return expenses.filter(expense => {
    const spentAt = new Date(expense.date);

    if (user && expense.user !== user) {
      return false;
    }

    if (categories.length && !categories.includes(expense.category)) {
      return false;
    }

    if (from && spentAt < from) {
      return false;
    }

    if (to && spentAt > to) {
      return false;
    }

    return true;
  });
}

async function getAll(filters) {
  const expenses = await read();

  return filter(expenses, filters);
}

async function getById(id) {
  const expenses = await read();

  return expenses.find(expense => expense.id === id) || null;
}

async function create(data) {
  const expenses = await read();
  const expense = {
    id: crypto.randomUUID(),
    ...data,
  };

  await write([...expenses, expense]);

  return expense;
}

async function update(id, data) {
  const expenses = await read();
  const index = expenses.findIndex(expense => expense.id === id);

  if (index === -1) {
    return null;
  }

  const updatedExpense = {
    ...expenses[index],
    ...data,
  };

  await write(expenses.map((expense, i) => (
    i === index ? updatedExpense : expense
  )));

  return updatedExpense;
}

async function remove(id) {
  const expenses = await read();
  const rest = expenses.filter(expense => expense.id !== id);

  if (rest.length === expenses.length) {
    return false;
  }

  await write(rest);

  return true;
}

async function getStats(filters) {
  const expenses = await getAll(filters);
  const byCategory = {};
  let total = 0;

  expenses.forEach(({ category, amount }) => {
    byCategory[category] = (byCategory[category] || 0) + amount;
    total += amount;
  });

  return {
    count: expenses.length,
    total,
    byCategory,
  };
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  getStats,
};
