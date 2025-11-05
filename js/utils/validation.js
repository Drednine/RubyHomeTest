/**
 * Утилиты для валидации форм
 */

/**
 * Валидация email
 * @param {string} email - Email для валидации
 * @returns {{isValid: boolean, message: string}}
 */
export const validateEmail = (email) => {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return { isValid: true, message: '' }; // Email не обязателен
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { isValid: false, message: 'Please enter a valid email address' };
  }

  return { isValid: true, message: '' };
};

/**
 * Валидация имени (кириллица, латиница, максимум 1 спецсимвол)
 * @param {string} name - Имя для валидации
 * @returns {{isValid: boolean, message: string}}
 */
export const validateName = (name) => {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return { isValid: false, message: 'Name is required' };
  }

  // Проверка на кириллицу и латиницу
  const validCharsRegex = /^[а-яА-ЯёЁa-zA-Z\s'-]+$/;
  if (!validCharsRegex.test(trimmedName)) {
    return { isValid: false, message: 'Name can only contain letters and one special character' };
  }

  // Подсчет спецсимволов
  const specialChars = trimmedName.match(/['-]/g);
  if (specialChars && specialChars.length > 1) {
    return { isValid: false, message: 'Name can contain only one special character' };
  }

  return { isValid: true, message: '' };
};

/**
 * Маска для телефона +7 (999) 999-99-99
 * @param {string} value - Значение телефона
 * @returns {string} Отформатированный телефон
 */
export const formatPhone = (value) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 0) return '';
  
  let formatted = '+7';
  if (digits.length > 1) {
    formatted += ' (' + digits.slice(1, 4);
    if (digits.length >= 5) {
      formatted += ') ' + digits.slice(4, 7);
      if (digits.length >= 8) {
        formatted += '-' + digits.slice(7, 9);
        if (digits.length >= 10) {
          formatted += '-' + digits.slice(9, 11);
        }
      }
    } else {
      formatted += ')';
    }
  }
  return formatted;
};

/**
 * Валидация телефона
 * @param {string} phone - Телефон для валидации
 * @returns {{isValid: boolean, message: string}}
 */
export const validatePhone = (phone) => {
  const trimmedPhone = phone.trim();
  if (!trimmedPhone) {
    return { isValid: false, message: 'Phone is required' };
  }

  const digits = trimmedPhone.replace(/\D/g, '');
  if (digits.length !== 11 || !digits.startsWith('7')) {
    return { isValid: false, message: 'Please enter a valid phone number' };
  }

  return { isValid: true, message: '' };
};

