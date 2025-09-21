const SQLString = require('sqlstring');

class QueryBuilder {
  static buildSelectQuery(tableName, options = {}) {
    const {
      select = '*',
      where = {},
      orderBy = [],
      limit = null,
      offset = 0,
      joins = [],
      groupBy = [],
      having = {}
    } = options;

    let query = `SELECT ${select} FROM ${tableName}`;
    const params = [];

    if (joins.length > 0) {
      joins.forEach(join => {
        query += ` ${join.type || 'INNER'} JOIN ${join.table} ON ${join.condition}`;
      });
    }

    if (Object.keys(where).length > 0) {
      const whereClause = this.buildWhereClause(where, params);
      query += ` WHERE ${whereClause}`;
    }

    if (groupBy.length > 0) {
      query += ` GROUP BY ${groupBy.join(', ')}`;
    }

    if (Object.keys(having).length > 0) {
      const havingClause = this.buildWhereClause(having, params);
      query += ` HAVING ${havingClause}`;
    }

    if (orderBy.length > 0) {
      const orderClause = orderBy.map(order => {
        const direction = order.direction || 'ASC';
        return `${order.column} ${direction}`;
      }).join(', ');
      query += ` ORDER BY ${orderClause}`;
    }

    if (limit !== null) {
      query += ` LIMIT ${limit}`;
      if (offset > 0) {
        query += ` OFFSET ${offset}`;
      }
    }

    return { query, params };
  }

  static buildWhereClause(conditions, params) {
    const clauses = [];

    Object.entries(conditions).forEach(([key, value]) => {
      if (value === null) {
        clauses.push(`${key} IS NULL`);
      } else if (Array.isArray(value)) {
        const placeholders = value.map(() => '?').join(', ');
        clauses.push(`${key} IN (${placeholders})`);
        params.push(...value);
      } else if (typeof value === 'object' && value.operator) {
        clauses.push(`${key} ${value.operator} ?`);
        params.push(value.value);
      } else {
        clauses.push(`${key} = ?`);
        params.push(value);
      }
    });

    return clauses.join(' AND ');
  }

  static buildInsertQuery(tableName, data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map(() => '?').join(', ');

    const query = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
    return { query, params: values };
  }

  static buildUpdateQuery(tableName, data, where) {
    const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const params = Object.values(data);

    let query = `UPDATE ${tableName} SET ${setClause}`;

    if (Object.keys(where).length > 0) {
      const whereClause = this.buildWhereClause(where, params);
      query += ` WHERE ${whereClause}`;
    }

    return { query, params };
  }

  static buildDeleteQuery(tableName, where) {
    const params = [];
    let query = `DELETE FROM ${tableName}`;

    if (Object.keys(where).length > 0) {
      const whereClause = this.buildWhereClause(where, params);
      query += ` WHERE ${whereClause}`;
    }

    return { query, params };
  }

  static parseQueryParams(queryString) {
    const params = new URLSearchParams(queryString);
    const result = {
      select: params.get('select') || '*',
      where: {},
      orderBy: [],
      limit: null,
      offset: 0,
      joins: []
    };

    params.forEach((value, key) => {
      if (key.startsWith('filter.')) {
        const column = key.replace('filter.', '');
        result.where[column] = value;
      } else if (key === 'order') {
        const orders = value.split(',');
        result.orderBy = orders.map(order => {
          const [column, direction] = order.split('.');
          return { column, direction: direction?.toUpperCase() || 'ASC' };
        });
      } else if (key === 'limit') {
        result.limit = parseInt(value);
      } else if (key === 'offset') {
        result.offset = parseInt(value);
      }
    });

    return result;
  }

  static escapeValue(value) {
    return SQLString.escape(value);
  }

  static escapeId(identifier) {
    return SQLString.escapeId(identifier);
  }
}

module.exports = QueryBuilder;
