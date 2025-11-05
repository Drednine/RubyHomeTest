/**
 * Утилиты для оптимизации обработчиков событий
 */

/**
 * Debounce функция - задержка выполнения функции
 * @param {Function} func - Функция для выполнения
 * @param {number} wait - Время задержки в миллисекундах
 * @returns {Function} Обёрнутая функция с debounce
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle функция - ограничение частоты выполнения функции
 * @param {Function} func - Функция для выполнения
 * @param {number} limit - Лимит времени в миллисекундах
 * @returns {Function} Обёрнутая функция с throttle
 */
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

