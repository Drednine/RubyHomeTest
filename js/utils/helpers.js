/**
 * Вспомогательные утилиты
 */

/**
 * Проверка существования элемента перед использованием
 * @param {HTMLElement|null} element - Элемент для проверки
 * @param {string} elementName - Имя элемента для сообщения об ошибке
 * @returns {boolean} true если элемент существует
 */
export const checkElementExists = (element, elementName = 'Element') => {
  if (!element) {
    console.warn(`${elementName} not found in DOM`);
    return false;
  }
  return true;
};

/**
 * Проверка загрузки внешней библиотеки
 * @param {string} libraryName - Имя библиотеки (например, 'Swiper', 'AOS')
 * @param {Function} callback - Функция для выполнения после проверки
 * @param {number} maxAttempts - Максимальное количество попыток
 * @param {number} delay - Задержка между попытками в миллисекундах
 */
export const waitForLibrary = (libraryName, callback, maxAttempts = 10, delay = 100) => {
  let attempts = 0;
  
  const checkLibrary = () => {
    attempts++;
    
    if (typeof window[libraryName] !== 'undefined') {
      try {
        callback(true);
      } catch (error) {
        console.error(`Error initializing ${libraryName}:`, error);
        // Показываем предупреждение пользователю, если это критичная библиотека
        if (libraryName === 'Swiper' || libraryName === 'AOS') {
          console.warn(`Some features may not work properly due to ${libraryName} initialization error.`);
        }
      }
      return;
    }
    
    if (attempts < maxAttempts) {
      setTimeout(checkLibrary, delay);
    } else {
      console.warn(`${libraryName} library not loaded after ${maxAttempts} attempts. Some features may be unavailable.`);
      // Вызываем callback с флагом ошибки, чтобы модуль мог обработать отсутствие библиотеки
      try {
        if (callback && typeof callback === 'function') {
          callback(false);
        }
      } catch (error) {
        console.error(`Error in fallback for ${libraryName}:`, error);
      }
    }
  };
  
  checkLibrary();
};

