/**
 * Модуль для работы с модальным окном
 */

import { checkElementExists } from '../utils/helpers.js';

/**
 * Класс для управления модальным окном
 */
export class Modal {
  constructor(modalSelector) {
    this.modal = document.querySelector(modalSelector);
    if (!checkElementExists(this.modal, 'Modal')) {
      return;
    }

    this.modalOverlay = this.modal.querySelector('.modal__overlay');
    this.modalClose = this.modal.querySelector('.modal__close');
    this.modalContent = this.modal.querySelector('#modal-content');
    this.modalSuccess = this.modal.querySelector('#modal-success');
    this.previousActiveElement = null;
    this.trapFocusHandler = null;

    this.init();
  }

  /**
   * Инициализация модального окна
   */
  init() {
    if (!this.modal) return;

    // Обработчики закрытия
    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => this.close());
      this.modalClose.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.close();
        }
      });
    }

    if (this.modalOverlay) {
      this.modalOverlay.addEventListener('click', () => this.close());
    }

    // Закрытие по Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.modal && this.modal.getAttribute('aria-hidden') === 'false') {
        this.close();
      }
    });

    // Обработка изменения размера окна
    window.addEventListener('resize', () => {
      if (this.modal && this.modal.getAttribute('aria-hidden') === 'false') {
        this.reposition();
      }
    });
  }

  /**
   * Фокус-ловушка для модального окна
   */
  trapFocus = (event) => {
    if (!this.modal || this.modal.getAttribute('aria-hidden') === 'true') return;

    // Получаем все фокусируемые элементы, исключая скрытые и отключенные
    const focusableSelectors = [
      'button:not([disabled]):not([aria-hidden="true"])',
      '[href]:not([aria-hidden="true"])',
      'input:not([disabled]):not([aria-hidden="true"])',
      'select:not([disabled]):not([aria-hidden="true"])',
      'textarea:not([disabled]):not([aria-hidden="true"])',
      '[tabindex]:not([tabindex="-1"]):not([aria-hidden="true"])'
    ].join(', ');

    const allFocusableElements = Array.from(this.modal.querySelectorAll(focusableSelectors));
    
    // Фильтруем видимые элементы
    const focusableElements = allFocusableElements.filter((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
    });

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.key === 'Tab') {
      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement || !focusableElements.includes(document.activeElement)) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement || !focusableElements.includes(document.activeElement)) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  };

  /**
   * Открытие модального окна
   */
  open() {
    if (!this.modal) return;

    this.previousActiveElement = document.activeElement;
    this.modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    
    // Показываем форму, скрываем успех
    if (this.modalContent) {
      this.modalContent.setAttribute('aria-hidden', 'false');
    }
    if (this.modalSuccess) {
      this.modalSuccess.setAttribute('aria-hidden', 'true');
    }

    // Фокус на первый фокусируемый элемент (кнопка закрытия или первый инпут)
    setTimeout(() => {
      const focusableSelectors = [
        'button:not([disabled])',
        'input:not([disabled])',
        'textarea:not([disabled])',
        'select:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
      ].join(', ');
      
      const firstFocusable = this.modal.querySelector(focusableSelectors);
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }, 100);

    this.trapFocusHandler = this.trapFocus.bind(this);
    document.addEventListener('keydown', this.trapFocusHandler);
    
    // Репозиционирование при открытии
    this.reposition();
  }

  /**
   * Закрытие модального окна
   */
  close() {
    if (!this.modal) return;

    this.modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (this.trapFocusHandler) {
      document.removeEventListener('keydown', this.trapFocusHandler);
      this.trapFocusHandler = null;
    }

    // Возвращаем фокус на предыдущий элемент
    // Используем setTimeout для гарантии, что DOM обновился
    setTimeout(() => {
      if (this.previousActiveElement) {
        // Проверяем, что элемент еще существует в DOM
        if (document.body.contains(this.previousActiveElement)) {
          try {
            this.previousActiveElement.focus();
          } catch (error) {
            // Если фокус не удался, фокусируемся на body
            document.body.focus();
            document.body.blur();
          }
        } else {
          // Если элемента больше нет, фокусируемся на body
          document.body.focus();
          document.body.blur();
        }
        this.previousActiveElement = null;
      } else {
        // Если предыдущий элемент не был сохранен, фокусируемся на body
        document.body.focus();
        document.body.blur();
      }
    }, 0);
  }

  /**
   * Показ успешной отправки
   */
  showSuccess() {
    if (!this.modalContent || !this.modalSuccess) return;

    this.modalContent.setAttribute('aria-hidden', 'true');
    this.modalSuccess.setAttribute('aria-hidden', 'false');
  }

  /**
   * Сброс формы и возврат к форме
   */
  reset() {
    if (!this.modalContent || !this.modalSuccess) return;

    this.modalContent.setAttribute('aria-hidden', 'false');
    this.modalSuccess.setAttribute('aria-hidden', 'true');

    const form = this.modal.querySelector('form');
    if (form) {
      form.reset();
    }
  }

  /**
   * Репозиционирование модального окна при изменении размера
   */
  reposition() {
    // Модальное окно центрируется через CSS, но можно добавить дополнительную логику
    if (this.modal) {
      const dialog = this.modal.querySelector('.modal__dialog');
      if (dialog) {
        // Проверка на переполнение по высоте
        if (dialog.scrollHeight > window.innerHeight * 0.9) {
          dialog.style.maxHeight = '90vh';
        }
      }
    }
  }
}

