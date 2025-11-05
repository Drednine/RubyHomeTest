/**
 * Модуль для работы с эффектами (параллакс, магнитная кнопка, AOS)
 */

import { checkElementExists, waitForLibrary } from '../utils/helpers.js';
import { throttle } from '../utils/debounce.js';

/**
 * Класс для управления параллакс эффектом
 */
export class ParallaxEffect {
  constructor() {
    this.parallaxImages = document.querySelectorAll('.benefits__image');
    
    if (this.parallaxImages.length === 0) return;

    this.init();
  }

  /**
   * Инициализация параллакс эффекта
   */
  init() {
    // Проверка на prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return; // Отключаем эффект для пользователей с ограниченными возможностями
    }

    let ticking = false;

    const updateParallax = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;

      this.parallaxImages.forEach((image) => {
        const rect = image.getBoundingClientRect();
        const imageTop = rect.top + scrollY;
        const imageHeight = rect.height;
        
        // Когда изображение входит в viewport или выходит из него
        const imageCenter = imageTop + imageHeight / 2;
        const viewportCenter = scrollY + windowHeight / 2;
        
        // Вычисляем расстояние от центра viewport до центра изображения
        const distanceFromCenter = viewportCenter - imageCenter;
        
        // Коэффициент параллакса (чем меньше, тем слабее эффект)
        const parallaxSpeed = 0.15;
        
        // Применяем смещение только когда изображение видимо
        if (rect.bottom >= 0 && rect.top <= windowHeight) {
          const translateY = distanceFromCenter * parallaxSpeed;
          image.style.transform = `translateY(${translateY}px)`;
        } else {
          // Сбрасываем трансформацию когда изображение вне viewport
          image.style.transform = '';
        }
      });

      ticking = false;
    };

    const requestTick = () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };

    // Throttle для оптимизации
    const throttledScroll = throttle(requestTick, 16);

    window.addEventListener('scroll', throttledScroll, { passive: true });
    
    // Инициализация при загрузке
    updateParallax();
  }
}

/**
 * Класс для управления магнитным эффектом кнопки
 */
export class MagneticButton {
  constructor(buttonSelector) {
    this.button = document.querySelector(buttonSelector);
    
    if (!checkElementExists(this.button, 'Magnetic button')) {
      return;
    }

    this.isHovered = false;
    this.currentX = 0;
    this.currentY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.animationFrameId = null;

    this.init();
  }

  /**
   * Инициализация магнитного эффекта
   */
  init() {
    // Проверка на prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return; // Отключаем эффект для пользователей с ограниченными возможностями
    }

    // Обновление позиции с плавной интерполяцией
    const animate = () => {
      // Плавно перемещаем к целевому положению
      this.currentX += (this.targetX - this.currentX) * 0.15;
      this.currentY += (this.targetY - this.currentY) * 0.15;
      
      if (this.isHovered) {
        this.button.style.transform = `translate(${this.currentX}px, ${this.currentY}px) scale(1.1)`;
        this.animationFrameId = requestAnimationFrame(animate);
      } else {
        // Плавно возвращаем кнопку в исходное положение
        if (Math.abs(this.currentX) > 0.1 || Math.abs(this.currentY) > 0.1) {
          this.button.style.transform = `translate(${this.currentX}px, ${this.currentY}px) scale(1.1)`;
          this.animationFrameId = requestAnimationFrame(animate);
        } else {
          this.currentX = 0;
          this.currentY = 0;
          this.button.style.transform = '';
          if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
          }
        }
      }
    };

    this.button.addEventListener('mouseenter', () => {
      this.isHovered = true;
      if (!this.animationFrameId) {
        this.animationFrameId = requestAnimationFrame(animate);
      }
    });

    this.button.addEventListener('mouseleave', () => {
      this.isHovered = false;
      this.targetX = 0;
      this.targetY = 0;
      if (!this.animationFrameId) {
        this.animationFrameId = requestAnimationFrame(animate);
      }
    });

    this.button.addEventListener('mousemove', (event) => {
      if (!this.isHovered) return;

      const rect = this.button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const mouseX = event.clientX;
      const mouseY = event.clientY;

      // Расстояние от центра кнопки до курсора
      const deltaX = mouseX - centerX;
      const deltaY = mouseY - centerY;

      // Вычисляем максимальное расстояние (диагональ кнопки)
      const maxDistance = Math.sqrt(rect.width * rect.width + rect.height * rect.height) / 2;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Вычисляем силу притяжения (чем ближе к краю, тем сильнее)
      const normalizedDistance = Math.min(distance / maxDistance, 1);
      const strength = 1 - normalizedDistance;
      
      // Увеличиваем силу притяжения и максимальное смещение
      this.targetX = deltaX * strength * 0.5;
      this.targetY = deltaY * strength * 0.5;

      if (!this.animationFrameId) {
        this.animationFrameId = requestAnimationFrame(animate);
      }
    });
  }
}

/**
 * Класс для управления AOS (Animate On Scroll)
 */
export class AOSAnimation {
  constructor() {
    this.init();
  }

  /**
   * Инициализация AOS
   */
  init() {
    // Проверка на prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    waitForLibrary('AOS', (isLoaded = true) => {
      if (!isLoaded || typeof AOS === 'undefined') {
        console.warn('AOS library not available. Animations will be disabled.');
        // Удаляем data-aos атрибуты, чтобы избежать проблем с отображением
        document.querySelectorAll('[data-aos]').forEach((element) => {
          element.removeAttribute('data-aos');
          element.removeAttribute('data-aos-delay');
        });
        return;
      }

      try {
        AOS.init({
          duration: 800,
          easing: 'ease-in-out',
          once: true,
          offset: 100,
          disable: prefersReducedMotion, // Отключаем AOS если пользователь предпочитает уменьшенное движение
          startEvent: 'DOMContentLoaded',
          animatedClassName: 'aos-animate',
          useClassNames: false,
          disableMutationObserver: false,
          debounceDelay: 50,
          throttleDelay: 99,
        });
        
        // Обновляем AOS при изменении размера окна
        window.addEventListener('resize', () => {
          if (typeof AOS !== 'undefined' && AOS.refresh) {
            AOS.refresh();
          }
        });
      } catch (error) {
        console.error('Error initializing AOS:', error);
        // Удаляем data-aos атрибуты при ошибке инициализации
        document.querySelectorAll('[data-aos]').forEach((element) => {
          element.removeAttribute('data-aos');
          element.removeAttribute('data-aos-delay');
        });
      }
    });
  }
}

