/**
 * Главный файл инициализации приложения
 */

import { Modal } from './modules/modal.js';
import { ModalForm, CtaForm } from './modules/forms.js';
import { Navigation } from './modules/navigation.js';
import { ReviewsSlider } from './modules/slider.js';
import { ParallaxEffect, MagneticButton, AOSAnimation } from './modules/effects.js';

/**
 * Инициализация приложения после загрузки DOM
 */
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Инициализация модального окна
    const modal = new Modal('#request-modal');
    
    // Инициализация форм
    if (modal.modal) {
      const modalForm = new ModalForm(modal);
    }
    const ctaForm = new CtaForm();

    // Инициализация навигации
    const navigation = new Navigation();

    // Инициализация слайдера отзывов
    const reviewsSlider = new ReviewsSlider();

    // Инициализация эффектов
    const parallaxEffect = new ParallaxEffect();
    const magneticButton = new MagneticButton('.hero__button');
    const aosAnimation = new AOSAnimation();

    // Подключение всех кнопок к открытию модалки
    const openModalButtons = [
      '.hero__button',
      '.header__cta',
      '.listing-card__button'
    ];

    openModalButtons.forEach((selector) => {
      document.querySelectorAll(selector).forEach((button) => {
        button.addEventListener('click', (event) => {
          event.preventDefault();
          if (modal && modal.modal) {
            modal.open();
          }
        });
      });
    });

    // Сбрасываем любые transform стили от tilt для hero__image-wrapper
    const handleResetTiltStyles = () => {
      const heroImageWrapper = document.querySelector('.hero__image-wrapper');
      if (heroImageWrapper) {
        // Удаляем любые inline стили transform
        heroImageWrapper.style.transform = '';
        heroImageWrapper.style.perspective = '';
        heroImageWrapper.style.willChange = '';
        
        // Удаляем дочерние элементы от vanilla-tilt если они есть
        const tiltElements = heroImageWrapper.querySelectorAll('.js-tilt-glare, .js-tilt-glare-inner');
        tiltElements.forEach(el => el.remove());
        
        // Удаляем свойство vanillaTilt если оно есть
        if (heroImageWrapper.vanillaTilt) {
          try {
            heroImageWrapper.vanillaTilt.destroy();
          } catch (e) {
            // Игнорируем ошибки
          }
          delete heroImageWrapper.vanillaTilt;
        }
      }
    };

    // Вызываем сразу и после загрузки
    handleResetTiltStyles();
    window.addEventListener('load', handleResetTiltStyles);

  } catch (error) {
    console.error('Error initializing application:', error);
  }
});

