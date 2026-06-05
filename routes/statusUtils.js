const ACTIVE_STATUS = 'Active';
const VALID_STATUSES = ['Active', 'Inactive', 'Left'];

function resolveStatus(status, defaultToActive) {
  if (status === undefined || status === null || String(status).trim() === '') {
    return defaultToActive
      ? { value: ACTIVE_STATUS }
      : { error: 'status is required' };
  }

  const value = String(status).trim();
  if (!VALID_STATUSES.includes(value)) {
    return {
      error: `status must be one of: ${VALID_STATUSES.join(', ')}`,
    };
  }

  return { value };
}

// status is the only field used for Active/Inactive/Left filtering (not is_active)
function buildListQuery(tableName, idColumn, statusParam) {
  const status =
    statusParam === undefined || statusParam === null || String(statusParam).trim() === ''
      ? ACTIVE_STATUS
      : String(statusParam).trim();

  if (status === 'all') {
    return {
      text: `SELECT * FROM ${tableName} ORDER BY ${idColumn}`,
      values: [],
    };
  }

  if (status === 'inactive') {
    return {
      text: `SELECT * FROM ${tableName} WHERE status IS DISTINCT FROM $1 ORDER BY ${idColumn}`,
      values: [ACTIVE_STATUS],
    };
  }

  return {
    text: `SELECT * FROM ${tableName} WHERE status = $1 ORDER BY ${idColumn}`,
    values: [status],
  };
}

module.exports = {
  ACTIVE_STATUS,
  VALID_STATUSES,
  resolveStatus,
  buildListQuery,
};
