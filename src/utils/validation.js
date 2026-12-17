'use strict';

const REQUIRED_FIELDS = ['user', 'date', 'title', 'amount', 'category'];

const validators = {
  user: value => typeof value === 'string' && value.trim() !== '',
  date: value => typeof value === 'string' && isValidDate(value),
  title: value => typeof value === 'string' && value.trim() !== '',
  amount: value => typeof value === 'number' && Number.isFinite(value)
    && value > 0,
  category: value => typeof value === 'string' && value.trim() !== '',
  note: value => typeof value === 'string',
};

function isValidDate(value) {
  return !Number.isNaN(new Date(value).getTime());
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickExpenseFields(body) {
  const data = {};

  Object.keys(validators).forEach(field => {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  });

  return data;
}

function getInvalidFields(data) {
  return Object.keys(data).filter(field => !validators[field](data[field]));
}

function validateExpense(body) {
  if (!isPlainObject(body)) {
    return { errors: ['Request body should be a JSON object'] };
  }

  const data = pickExpenseFields(body);
  const missingFields = REQUIRED_FIELDS.filter(field => !(field in data));
  const errors = [
    ...missingFields.map(field => `"${field}" is required`),
    ...getInvalidFields(data).map(field => `"${field}" is invalid`),
  ];

  return {
    data,
    errors,
  };
}

function validateExpenseUpdate(body) {
  if (!isPlainObject(body)) {
    return { errors: ['Request body should be a JSON object'] };
  }

  const data = pickExpenseFields(body);
  const errors = getInvalidFields(data)
    .map(field => `"${field}" is invalid`);

  if (!Object.keys(data).length) {
    errors.push('Nothing to update');
  }

  return {
    data,
    errors,
  };
}

function parseFilters(query) {
  const { user, categories = [], from, to } = query;
  const errors = [];

  const categoryList = [].concat(categories)
    .flatMap(category => category.split(','))
    .map(category => category.trim())
    .filter(Boolean);

  if (from && !isValidDate(from)) {
    errors.push('"from" should be a valid date');
  }

  if (to && !isValidDate(to)) {
    errors.push('"to" should be a valid date');
  }

  return {
    errors,
    filters: {
      user,
      categories: categoryList,
      from: from ? new Date(from) : null,
      to: to ? new Date(to) : null,
    },
  };
}

module.exports = {
  validateExpense,
  validateExpenseUpdate,
  parseFilters,
};
