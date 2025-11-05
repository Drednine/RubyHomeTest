/**
 * Модуль для работы с формами
 */

import { validateEmail, validateName, validatePhone, formatPhone } from '../utils/validation.js';
import { checkElementExists } from '../utils/helpers.js';
import { debounce } from '../utils/debounce.js';

/**
 * Класс для управления модальной формой
 */
export class ModalForm {
  constructor(modalInstance) {
    this.modal = modalInstance;
    this.form = document.querySelector('#request-form');
    
    if (!checkElementExists(this.form, 'Modal form')) {
      return;
    }

    this.modalNameInput = this.form.querySelector('#modal-name');
    this.modalPhoneInput = this.form.querySelector('#modal-phone');
    this.modalEmailInput = this.form.querySelector('#modal-email');
    this.modalPrivacyCheckbox = this.form.querySelector('#modal-privacy');
    this.modalSubmitButton = this.form.querySelector('.modal__submit');

    this.init();
  }

  /**
   * Инициализация формы
   */
  init() {
    if (!this.form) return;

    // Инициализация полей
    if (this.modalNameInput) {
      this.initNameField();
    }

    if (this.modalPhoneInput) {
      this.initPhoneField();
    }

    if (this.modalEmailInput) {
      this.initEmailField();
    }

    if (this.modalPrivacyCheckbox) {
      this.initPrivacyField();
    }

    // Обработчик отправки формы
    this.form.addEventListener('submit', (event) => this.handleSubmit(event));
  }

  /**
   * Инициализация поля имени
   */
  initNameField() {
    const nameError = document.querySelector('#name-error');
    if (!nameError) return;

    // Debounced validation для input
    const debouncedValidate = debounce(() => {
      if (this.modalNameInput.classList.contains('modal__input--error')) {
        const validation = validateName(this.modalNameInput.value);
        if (validation.isValid) {
          this.hideError(this.modalNameInput, nameError);
        }
      }
    }, 300);

    this.modalNameInput.addEventListener('blur', () => {
      const validation = validateName(this.modalNameInput.value);
      if (validation.isValid) {
        this.hideError(this.modalNameInput, nameError);
      } else {
        this.showError(this.modalNameInput, nameError, validation.message);
      }
    });

    this.modalNameInput.addEventListener('input', debouncedValidate);
  }

  /**
   * Инициализация поля телефона
   */
  initPhoneField() {
    const phoneError = document.querySelector('#phone-error');
    if (!phoneError) return;

    this.modalPhoneInput.addEventListener('input', (event) => {
      const oldValue = event.target.value;
      const oldCursorPosition = event.target.selectionStart;
      const digits = oldValue.replace(/\D/g, '');
      
      // Если начинается не с 7, добавляем 7
      let phoneDigits = digits;
      if (phoneDigits.length > 0 && !phoneDigits.startsWith('7')) {
        if (phoneDigits.startsWith('8')) {
          phoneDigits = '7' + phoneDigits.slice(1);
        } else {
          phoneDigits = '7' + phoneDigits;
        }
      }
      
      // Ограничиваем до 11 цифр
      if (phoneDigits.length > 11) {
        phoneDigits = phoneDigits.slice(0, 11);
      }
      
      const formatted = formatPhone(phoneDigits);
      event.target.value = formatted;
      
      // Пытаемся сохранить позицию курсора
      let newCursorPosition = oldCursorPosition;
      const oldLength = oldValue.length;
      const newLength = formatted.length;
      
      if (oldLength !== newLength) {
        const diff = newLength - oldLength;
        newCursorPosition = Math.max(0, Math.min(oldCursorPosition + diff, formatted.length));
      }
      
      setTimeout(() => {
        event.target.setSelectionRange(newCursorPosition, newCursorPosition);
      }, 0);
      
      if (this.modalPhoneInput.classList.contains('modal__input--error')) {
        const validation = validatePhone(formatted);
        if (validation.isValid) {
          this.hideError(this.modalPhoneInput, phoneError);
        }
      }
    });

    this.modalPhoneInput.addEventListener('blur', () => {
      const validation = validatePhone(this.modalPhoneInput.value);
      if (validation.isValid) {
        this.hideError(this.modalPhoneInput, phoneError);
      } else {
        this.showError(this.modalPhoneInput, phoneError, validation.message);
      }
    });
  }

  /**
   * Инициализация поля email
   */
  initEmailField() {
    const emailError = document.querySelector('#email-error');
    if (!emailError) return;

    const debouncedValidate = debounce(() => {
      if (this.modalEmailInput.classList.contains('modal__input--error')) {
        const validation = validateEmail(this.modalEmailInput.value);
        if (validation.isValid) {
          this.hideError(this.modalEmailInput, emailError);
        }
      }
    }, 300);

    this.modalEmailInput.addEventListener('blur', () => {
      const validation = validateEmail(this.modalEmailInput.value);
      if (validation.isValid) {
        this.hideError(this.modalEmailInput, emailError);
      } else {
        this.showError(this.modalEmailInput, emailError, validation.message);
      }
    });

    this.modalEmailInput.addEventListener('input', debouncedValidate);
  }

  /**
   * Инициализация поля согласия
   */
  initPrivacyField() {
    const privacyError = document.querySelector('#privacy-error');
    if (!privacyError) return;

    this.modalPrivacyCheckbox.addEventListener('change', () => {
      if (this.modalPrivacyCheckbox.checked) {
        this.hideError(this.modalPrivacyCheckbox, privacyError);
      }
    });
  }

  /**
   * Показать ошибку
   */
  showError(input, errorElement, message) {
    if (!input || !errorElement) return;

    if (input.type === 'checkbox') {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.classList.add('modal__input--error');
      input.setAttribute('aria-invalid', 'true');
    }
    errorElement.textContent = message;
    errorElement.classList.add('modal__error--visible');
  }

  /**
   * Скрыть ошибку
   */
  hideError(input, errorElement) {
    if (!input || !errorElement) return;

    if (input.type === 'checkbox') {
      input.setAttribute('aria-invalid', 'false');
    } else {
      input.classList.remove('modal__input--error');
      input.setAttribute('aria-invalid', 'false');
    }
    errorElement.textContent = '';
    errorElement.classList.remove('modal__error--visible');
  }

  /**
   * Обработчик отправки формы
   */
  async handleSubmit(event) {
    event.preventDefault();
    if (!this.form) return;

    let isValid = true;

    // Валидация имени
    if (this.modalNameInput) {
      const nameValidation = validateName(this.modalNameInput.value);
      const nameError = document.querySelector('#name-error');
      if (!nameValidation.isValid) {
        this.showError(this.modalNameInput, nameError, nameValidation.message);
        isValid = false;
      } else {
        this.hideError(this.modalNameInput, nameError);
      }
    }

    // Валидация телефона
    if (this.modalPhoneInput) {
      const phoneValidation = validatePhone(this.modalPhoneInput.value);
      const phoneError = document.querySelector('#phone-error');
      if (!phoneValidation.isValid) {
        this.showError(this.modalPhoneInput, phoneError, phoneValidation.message);
        isValid = false;
      } else {
        this.hideError(this.modalPhoneInput, phoneError);
      }
    }

    // Валидация email
    if (this.modalEmailInput && this.modalEmailInput.value.trim()) {
      const emailValidation = validateEmail(this.modalEmailInput.value);
      const emailError = document.querySelector('#email-error');
      if (!emailValidation.isValid) {
        this.showError(this.modalEmailInput, emailError, emailValidation.message);
        isValid = false;
      } else {
        this.hideError(this.modalEmailInput, emailError);
      }
    }

    // Валидация чекбокса
    if (this.modalPrivacyCheckbox && !this.modalPrivacyCheckbox.checked) {
      const privacyError = document.querySelector('#privacy-error');
      this.showError(this.modalPrivacyCheckbox, privacyError, 'You must agree to the Privacy Policy');
      isValid = false;
    } else if (this.modalPrivacyCheckbox) {
      const privacyError = document.querySelector('#privacy-error');
      this.hideError(this.modalPrivacyCheckbox, privacyError);
    }

    if (!isValid) {
      // Фокус на первое поле с ошибкой
      const firstErrorInput = this.form.querySelector('.modal__input--error, [aria-invalid="true"]:not([type="checkbox"])');
      if (firstErrorInput) {
        firstErrorInput.focus();
      } else if (this.modalPrivacyCheckbox && !this.modalPrivacyCheckbox.checked) {
        this.modalPrivacyCheckbox.focus();
        this.modalPrivacyCheckbox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Блокируем кнопку отправки
    if (this.modalSubmitButton) {
      this.modalSubmitButton.disabled = true;
      this.modalSubmitButton.textContent = 'Sending...';
    }

    // Имитация отправки данных
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Показываем успех
      if (this.modal) {
        this.modal.showSuccess();
      }
      
      // Автоматическое закрытие через 3 секунды
      setTimeout(() => {
        if (this.modal) {
          // Сохраняем кнопку, которая открыла модалку, для возврата фокуса
          const previousActiveElement = this.modal.previousActiveElement;
          this.modal.close();
          this.modal.reset();
          // Возвращаем фокус на кнопку, которая открыла модалку
          if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
            previousActiveElement.focus();
          }
        }
      }, 3000);
    } catch (error) {
      console.error('Error submitting form:', error);
      const nameError = document.querySelector('#name-error');
      if (this.modalNameInput && nameError) {
        this.showError(this.modalNameInput, nameError, 'An error occurred. Please try again.');
      }
    } finally {
      if (this.modalSubmitButton) {
        this.modalSubmitButton.disabled = false;
        this.modalSubmitButton.textContent = 'Submit';
      }
    }
  }
}

/**
 * Класс для управления CTA формой
 */
export class CtaForm {
  constructor() {
    this.form = document.querySelector('.cta__form');
    this.input = document.querySelector('.cta__input');
    this.error = document.querySelector('.cta__error');
    this.button = document.querySelector('.cta__button');

    if (!checkElementExists(this.form, 'CTA form') || 
        !checkElementExists(this.input, 'CTA input') || 
        !checkElementExists(this.error, 'CTA error') || 
        !checkElementExists(this.button, 'CTA button')) {
      return;
    }

    this.init();
  }

  /**
   * Инициализация CTA формы
   */
  init() {
    const debouncedValidate = debounce(() => this.validateInput(), 300);

    this.input.addEventListener('input', debouncedValidate);
    this.input.addEventListener('blur', () => this.validateInput());
    this.form.addEventListener('submit', (event) => this.handleSubmit(event));
  }

  /**
   * Валидация инпута
   */
  validateInput() {
    if (this.input.value.trim() === '') {
      this.hideError();
      return;
    }

    if (!validateEmail(this.input.value.trim()).isValid) {
      this.showError('Please enter a valid email address');
    } else {
      this.hideError();
    }
  }

  /**
   * Показать ошибку
   */
  showError(message) {
    if (!this.input || !this.error) return;

    this.input.classList.add('cta__input--error');
    this.input.setAttribute('aria-invalid', 'true');
    this.error.textContent = message;
    this.error.classList.add('cta__error--visible');
  }

  /**
   * Скрыть ошибку
   */
  hideError() {
    if (!this.input || !this.error) return;

    this.input.classList.remove('cta__input--error');
    this.input.setAttribute('aria-invalid', 'false');
    this.error.textContent = '';
    this.error.classList.remove('cta__error--visible');
  }

  /**
   * Обработчик отправки формы
   */
  async handleSubmit(event) {
    event.preventDefault();

    const emailValue = this.input.value.trim();

    if (!emailValue) {
      this.showError('Email address is required');
      this.input.focus();
      return;
    }

    if (!validateEmail(emailValue).isValid) {
      this.showError('Please enter a valid email address');
      this.input.focus();
      return;
    }

    this.hideError();
    this.button.disabled = true;
    this.button.textContent = 'Sending...';

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      alert('Your email has been sent');
      this.form.reset();
      this.hideError();
    } catch (error) {
      this.showError('An error occurred. Please try again.');
    } finally {
      this.button.disabled = false;
      this.button.textContent = 'Subscribe';
    }
  }
}

