/**
 * Модуль для работы с навигацией
 */

import { checkElementExists } from '../utils/helpers.js';
import { throttle } from '../utils/debounce.js';

/**
 * Класс для управления навигацией
 */
export class Navigation {
  constructor() {
    this.burgerButton = document.querySelector('.header__burger');
    this.headerNav = document.querySelector('.header__nav');
    this.headerLinks = document.querySelectorAll('.header__link');
    this.header = document.querySelector('.header');
    this.sections = document.querySelectorAll('section[id]');

    this.init();
  }

  /**
   * Инициализация навигации
   */
  init() {
    this.initBurgerMenu();
    this.initScrollActiveLink();
    this.initHeaderScroll();
    this.initKeyboardNavigation();
  }

  /**
   * Инициализация бургер-меню
   */
  initBurgerMenu() {
    if (!checkElementExists(this.burgerButton, 'Burger button') || 
        !checkElementExists(this.headerNav, 'Header nav')) {
      return;
    }

    // Инициализация состояния на мобильных устройствах
    if (window.innerWidth <= 767) {
      this.headerNav.setAttribute('aria-hidden', 'true');
      this.burgerButton.setAttribute('aria-expanded', 'false');
    }

    const handleToggleMenu = () => {
      const isExpanded = this.burgerButton.getAttribute('aria-expanded') === 'true';
      const newState = !isExpanded;

      this.burgerButton.setAttribute('aria-expanded', String(newState));
      this.headerNav.setAttribute('aria-hidden', String(!newState));

      if (newState) {
        document.body.style.overflow = 'hidden';
        this.burgerButton.focus();
      } else {
        document.body.style.overflow = '';
      }
    };

    const handleCloseMenu = () => {
      this.burgerButton.setAttribute('aria-expanded', 'false');
      this.headerNav.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    // Открытие/закрытие по клику на бургер
    this.burgerButton.addEventListener('click', handleToggleMenu);

    // Закрытие по клику на ссылку
    this.headerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        handleCloseMenu();
      });
    });

    // Закрытие по клику вне меню
    this.headerNav.addEventListener('click', (event) => {
      if (event.target === this.headerNav) {
        handleCloseMenu();
      }
    });

    // Закрытие по Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.burgerButton.getAttribute('aria-expanded') === 'true') {
        handleCloseMenu();
      }
    });

    // Закрытие при изменении размера окна (если перешли на десктоп)
    window.addEventListener('resize', () => {
      if (window.innerWidth > 767) {
        handleCloseMenu();
      }
    });
  }

  /**
   * Инициализация подсветки активной ссылки при скролле
   */
  initScrollActiveLink() {
    if (!this.sections.length || !this.headerLinks.length) return;

    const handleScrollActiveLink = () => {
      const scrollPosition = window.scrollY + 100; // offset для более раннего переключения

      this.sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          this.headerLinks.forEach((link) => {
            link.classList.remove('header__link--active');
            const href = link.getAttribute('href');
            if (href === `#${sectionId}`) {
              link.classList.add('header__link--active');
            }
          });
        }
      });

      // Если скролл в самом верху, активируем Home
      if (window.scrollY < 100) {
        this.headerLinks.forEach((link) => {
          link.classList.remove('header__link--active');
          if (link.getAttribute('href') === '#home') {
            link.classList.add('header__link--active');
          }
        });
      }
    };

    // Throttle для оптимизации производительности
    const throttledScrollHandler = throttle(handleScrollActiveLink, 100);

    // Инициализация при загрузке и при скролле
    handleScrollActiveLink();
    window.addEventListener('scroll', throttledScrollHandler);
  }

  /**
   * Инициализация эффекта glass при скроллинге
   */
  initHeaderScroll() {
    if (!checkElementExists(this.header, 'Header')) return;

    const handleHeaderScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 50) {
        this.header.classList.add('header--scrolled');
      } else {
        this.header.classList.remove('header--scrolled');
      }
    };

    // Throttle для оптимизации
    const throttledHeaderScroll = throttle(handleHeaderScroll, 50);

    // Инициализация при загрузке и при скролле
    handleHeaderScroll();
    window.addEventListener('scroll', throttledHeaderScroll);
  }

  /**
   * Инициализация клавиатурной навигации для role="button"
   */
  initKeyboardNavigation() {
    const handleKeyDownActivate = (event) => {
      const isSpace = event.key === ' ' || event.key === 'Spacebar';
      const isEnter = event.key === 'Enter';
      if (!isSpace && !isEnter) return;
      event.preventDefault();
      event.currentTarget.click();
    };

    document.querySelectorAll('[role="button"]').forEach((el) => {
      el.addEventListener('keydown', handleKeyDownActivate);
    });

    // Улучшенная клавиатурная навигация для меню
    this.initMenuKeyboardNavigation();
  }

  /**
   * Улучшенная клавиатурная навигация в меню
   * - Стрелки вверх/вниз для навигации по пунктам меню
   * - Tab для перехода между элементами
   * - Escape для закрытия меню
   * - Фокус-ловушка для мобильного меню
   */
  initMenuKeyboardNavigation() {
    if (!this.headerNav || !this.headerLinks.length) return;

    // Обработка навигации стрелками в меню
    this.headerLinks.forEach((link, index) => {
      link.addEventListener('keydown', (event) => {
        const isArrowDown = event.key === 'ArrowDown';
        const isArrowUp = event.key === 'ArrowUp';
        const isHome = event.key === 'Home';
        const isEnd = event.key === 'End';
        const isEscape = event.key === 'Escape';

        if (isArrowDown || isArrowUp || isHome || isEnd) {
          event.preventDefault();

          let targetIndex;
          if (isArrowDown) {
            targetIndex = index < this.headerLinks.length - 1 ? index + 1 : 0;
          } else if (isArrowUp) {
            targetIndex = index > 0 ? index - 1 : this.headerLinks.length - 1;
          } else if (isHome) {
            targetIndex = 0;
          } else if (isEnd) {
            targetIndex = this.headerLinks.length - 1;
          }

          if (targetIndex !== undefined) {
            this.headerLinks[targetIndex].focus();
          }
        }

        if (isEscape && this.burgerButton && this.burgerButton.getAttribute('aria-expanded') === 'true') {
          event.preventDefault();
          this.burgerButton.setAttribute('aria-expanded', 'false');
          this.headerNav.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
          this.burgerButton.focus();
        }
      });
    });

    // Фокус-ловушка для мобильного меню
    if (this.burgerButton) {
      this.burgerButton.addEventListener('keydown', (event) => {
        if (event.key === 'Tab' && !event.shiftKey && this.burgerButton.getAttribute('aria-expanded') === 'true') {
          // Если меню открыто и нажата Tab (без Shift), фокусируем первый элемент меню
          if (this.headerLinks.length > 0) {
            event.preventDefault();
            this.headerLinks[0].focus();
          }
        }
      });
    }

    // Обработка Tab для последнего элемента меню (закрываем меню на мобильных)
    if (this.headerLinks.length > 0) {
      const lastLink = this.headerLinks[this.headerLinks.length - 1];
      lastLink.addEventListener('keydown', (event) => {
        if (event.key === 'Tab' && !event.shiftKey && window.innerWidth <= 767) {
          // На мобильных устройствах при Tab с последнего элемента закрываем меню
          if (this.burgerButton && this.burgerButton.getAttribute('aria-expanded') === 'true') {
            this.burgerButton.setAttribute('aria-expanded', 'false');
            this.headerNav.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
          }
        }
      });
    }
  }
}

