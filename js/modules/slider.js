/**
 * Модуль для работы со слайдером отзывов
 */

import { checkElementExists, waitForLibrary } from '../utils/helpers.js';

/**
 * Класс для управления слайдером отзывов
 */
export class ReviewsSlider {
  constructor() {
    this.slider = document.querySelector('.reviews__slider');
    this.swiperInstance = null;

    if (!checkElementExists(this.slider, 'Reviews slider')) {
      return;
    }

    this.init();
  }

  /**
   * Инициализация слайдера
   */
  init() {
    // Ждём загрузки библиотеки Swiper
    waitForLibrary('Swiper', (isLoaded = true) => {
      if (!isLoaded || typeof Swiper === 'undefined') {
        console.warn('Swiper library not available. Reviews slider will display as static content.');
        // Показываем все слайды статически, если Swiper недоступен
        if (this.slider) {
          const slides = this.slider.querySelectorAll('.swiper-slide');
          slides.forEach((slide, index) => {
            if (index === 0) {
              slide.style.display = 'block';
            } else {
              slide.style.display = 'none';
            }
          });
        }
        return;
      }

      try {
        this.swiperInstance = new Swiper(this.slider, {
          slidesPerView: 1,
          spaceBetween: 30,
          pagination: {
            el: '.reviews__pagination',
            clickable: true,
            bulletClass: 'swiper-pagination-bullet',
            bulletActiveClass: 'swiper-pagination-bullet-active',
          },
          grabCursor: true,
          allowTouchMove: true,
          touchEventsTarget: 'container',
          keyboard: {
            enabled: true,
            onlyInViewport: true,
          },
          a11y: {
            enabled: true,
            prevSlideMessage: 'Previous review',
            nextSlideMessage: 'Next review',
            paginationBulletMessage: 'Go to review {{index}}',
          },
          breakpoints: {
            768: {
              slidesPerView: 2,
              spaceBetween: 30,
            },
          },
          on: {
            slideChange: () => {
              // Обновляем ARIA-атрибуты для пагинации
              const pagination = this.slider.querySelector('.reviews__pagination');
              if (pagination && this.swiperInstance) {
                const bullets = pagination.querySelectorAll('.swiper-pagination-bullet');
                const activeIndex = this.swiperInstance.activeIndex;
                bullets.forEach((bullet, index) => {
                  const isActive = index === activeIndex;
                  bullet.setAttribute('aria-selected', String(isActive));
                  bullet.setAttribute('tabindex', isActive ? '0' : '-1');
                  bullet.setAttribute('role', 'tab');
                });
              }
            },
            init: () => {
              // Инициализация ARIA-атрибутов при загрузке
              const pagination = this.slider.querySelector('.reviews__pagination');
              if (pagination && this.swiperInstance) {
                const bullets = pagination.querySelectorAll('.swiper-pagination-bullet');
                const activeIndex = this.swiperInstance.activeIndex;
                bullets.forEach((bullet, index) => {
                  const isActive = index === activeIndex;
                  bullet.setAttribute('aria-selected', String(isActive));
                  bullet.setAttribute('tabindex', isActive ? '0' : '-1');
                  bullet.setAttribute('role', 'tab');
                  bullet.setAttribute('aria-label', `Go to review ${index + 1}`);
                });
              }
            },
          },
        });
      } catch (error) {
        console.error('Error initializing Swiper:', error);
        // Fallback: показываем первый слайд
        if (this.slider) {
          const slides = this.slider.querySelectorAll('.swiper-slide');
          slides.forEach((slide, index) => {
            if (index === 0) {
              slide.style.display = 'block';
            } else {
              slide.style.display = 'none';
            }
          });
        }
      }
    });
  }

  /**
   * Получить экземпляр Swiper
   */
  getInstance() {
    return this.swiperInstance;
  }
}

