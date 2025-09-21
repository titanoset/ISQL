/**
 * Safely converts a value to a string for display in React components
 * @param {any} value - The value to convert
 * @param {string} fallback - Fallback value if conversion fails
 * @returns {string} - Safe string representation
 */
export const safeDisplay = (value, fallback = 'N/A') => {
  if (value === null || value === undefined) {
    return fallback;
  }
  
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  
  if (typeof value === 'object') {
    // For objects, try to extract meaningful information
    if (value.version && typeof value.version === 'string') {
      return value.version;
    }
    
    if (value.name && typeof value.name === 'string') {
      return value.name;
    }
    
    if (value.value && typeof value.value === 'string') {
      return value.value;
    }
    
    // If it's an array, join the elements
    if (Array.isArray(value)) {
      return value.map(item => safeDisplay(item, '')).filter(Boolean).join(', ');
    }
    
    // For other objects, return a JSON string (truncated if too long)
    const jsonStr = JSON.stringify(value);
    return jsonStr.length > 100 ? jsonStr.substring(0, 100) + '...' : jsonStr;
  }
  
  return fallback;
};

/**
 * Safely formats a number with appropriate units
 * @param {number} value - The number to format
 * @param {string} unit - The unit (e.g., 'ms', 'MB', '%')
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted string
 */
export const formatNumber = (value, unit = '', decimals = 0) => {
  if (typeof value !== 'number' || isNaN(value)) {
    return 'N/A';
  }
  
  const formatted = value.toFixed(decimals);
  return unit ? `${formatted}${unit}` : formatted;
};

/**
 * Safely formats a percentage value
 * @param {number} value - The percentage value
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted percentage
 */
export const formatPercentage = (value, decimals = 1) => {
  return formatNumber(value, '%', decimals);
};

/**
 * Safely formats a file size in bytes
 * @param {number} bytes - Size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (typeof bytes !== 'number' || isNaN(bytes)) {
    return 'N/A';
  }
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

/**
 * Safely formats a duration in seconds
 * @param {number} seconds - Duration in seconds
 * @returns {string} - Formatted duration
 */
export const formatDuration = (seconds) => {
  if (typeof seconds !== 'number' || isNaN(seconds)) {
    return 'N/A';
  }
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
};
