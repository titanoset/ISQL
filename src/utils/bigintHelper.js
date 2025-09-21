/**
 * Утилиты для работы с BigInt в MariaDB
 */

/**
 * Рекурсивно преобразует все BigInt значения в обычные числа
 * @param {any} obj - Объект для преобразования
 * @returns {any} - Объект с преобразованными значениями
 */
function convertBigIntToNumber(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'bigint') {
    return Number(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(convertBigIntToNumber);
  }
  
  if (typeof obj === 'object') {
    const converted = {};
    for (const [key, value] of Object.entries(obj)) {
      converted[key] = convertBigIntToNumber(value);
    }
    return converted;
  }
  
  return obj;
}

/**
 * Преобразует результат запроса к базе данных
 * @param {Array} results - Результаты запроса
 * @returns {Array} - Преобразованные результаты
 */
function convertQueryResults(results) {
  if (!Array.isArray(results)) {
    return convertBigIntToNumber(results);
  }
  
  return results.map(row => convertBigIntToNumber(row));
}

/**
 * Преобразует один объект результата
 * @param {Object} row - Строка результата
 * @returns {Object} - Преобразованная строка
 */
function convertRow(row) {
  return convertBigIntToNumber(row);
}

module.exports = {
  convertBigIntToNumber,
  convertQueryResults,
  convertRow
};
