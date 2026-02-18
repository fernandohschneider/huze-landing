// ========================================
// HUZE - MAIN JAVASCRIPT
// ========================================

'use strict';

// ===== DROPDOWN NAVIGATION =====

class Dropdown {
  constructor(element) {
    this.dropdown = element;
    this.trigger = element.querySelector('[aria-haspopup]');
    this.menu = element.querySelector('[role="menu"]');
    this.isOpen = false;
    
    this.init();
  }
  
  init() {
    // Click no trigger
    this.trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    
    // Fechar ao clicar fora
    document.addEventListener('click', (e) => {
      if (!this.dropdown.contains(e.target) && this.isOpen) {
        this.close();
      }
    });
    
    // Fechar com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
        this.trigger.focus();
      }
    });
    
    // Navegação por teclado
    if (this.menu) {
      const items = this.menu.querySelectorAll('[role="menuitem"]');
      items.forEach((item, index) => {
        item.addEventListener('keydown', (e) => {
          this.handleKeyboard(e, items, index);
        });
      });
    }
  }
  
  toggle() {
    this.isOpen ? this.close() : this.open();
  }
  
  open() {
    this.isOpen = true;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.menu.classList.add('active');
  }
  
  close() {
    this.isOpen = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.menu.classList.remove('active');
  }
  
  handleKeyboard(e, items, currentIndex) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        items[nextIndex].focus();
        break;
      case 'ArrowUp':
        e.preventDefault();
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        items[prevIndex].focus();
        break;
      case 'Home':
        e.preventDefault();
        items[0].focus();
        break;
      case 'End':
        e.preventDefault();
        items[items.length - 1].focus();
        break;
    }
  }
}

// Inicializar todos os dropdowns
document.addEventListener('DOMContentLoaded', () => {
  const dropdowns = document.querySelectorAll('.nav-dropdown, .lang-selector');
  dropdowns.forEach(dropdown => new Dropdown(dropdown));
});

// ===== MOBILE MENU =====

class MobileMenu {
  constructor() {
    this.toggle = document.querySelector('.mobile-menu-toggle');
    this.nav = document.querySelector('.header__nav');
    this.isOpen = false;
    
    if (this.toggle && this.nav) {
      this.init();
    }
  }
  
  init() {
    this.toggle.addEventListener('click', () => {
      this.isOpen ? this.close() : this.open();
    });
    
    // Fechar ao redimensionar para desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && this.isOpen) {
        this.close();
      }
    });
  }
  
  open() {
    this.isOpen = true;
    this.toggle.setAttribute('aria-expanded', 'true');
    this.nav.classList.add('mobile-active');
    document.body.style.overflow = 'hidden';
  }
  
  close() {
    this.isOpen = false;
    this.toggle.setAttribute('aria-expanded', 'false');
    this.nav.classList.remove('mobile-active');
    document.body.style.overflow = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MobileMenu();
});

// ===== LANGUAGE SELECTOR =====

class LanguageSelector {
  constructor() {
    this.currentLang = this.getStoredLang() || this.detectLang();
    this.init();
  }
  
  init() {
    // Aplicar idioma salvo
    this.setLang(this.currentLang);
    
    // Listeners nos botões de idioma
    const langButtons = document.querySelectorAll('.lang-selector__option');
    langButtons.forEach(button => {
      button.addEventListener('click', () => {
        const lang = button.dataset.lang;
        this.setLang(lang);
      });
    });
    
    // Marcar opção ativa
    this.updateActiveState();
  }
  
  detectLang() {
    const browserLang = navigator.language || navigator.userLanguage;
    
    if (browserLang.startsWith('pt')) return 'pt-BR';
    if (browserLang.startsWith('es')) return 'es-ES';
    return 'en-US';
  }
  
  getStoredLang() {
    return localStorage.getItem('huze_lang');
  }
  
  setLang(lang) {
    this.currentLang = lang;
    document.documentElement.lang = lang.split('-')[0];
    localStorage.setItem('huze_lang', lang);
    
    // Atualizar label do seletor
    const label = document.querySelector('.lang-selector__label');
    if (label) {
      label.textContent = lang;
    }
    
    // Atualizar estado ativo
    this.updateActiveState();
    
    // Disparar evento customizado para tradução
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }
  
  updateActiveState() {
    const options = document.querySelectorAll('.lang-selector__option');
    options.forEach(option => {
      if (option.dataset.lang === this.currentLang) {
        option.classList.add('active');
      } else {
        option.classList.remove('active');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new LanguageSelector();
});

// ===== SMOOTH SCROLL =====

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    
    // Ignorar se for só "#"
    if (href === '#') {
      e.preventDefault();
      return;
    }
    
    const target = document.querySelector(href);
    
    if (target) {
      e.preventDefault();
      const headerHeight = document.querySelector('.header').offsetHeight;
      const targetPosition = target.offsetTop - headerHeight;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// ===== ANALYTICS (preparado para futuro) =====

// Google Analytics
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// gtag('config', 'GA_MEASUREMENT_ID'); // Adicionar quando tiver

// Tracking de cliques em cards
document.addEventListener('DOMContentLoaded', () => {
  const serviceCards = document.querySelectorAll('.service-card__link');
  
  serviceCards.forEach(card => {
    card.addEventListener('click', function() {
      const serviceName = this.querySelector('.service-card__title').textContent;
      
      // Google Analytics Event
      if (typeof gtag !== 'undefined') {
        gtag('event', 'click', {
          'event_category': 'Service Card',
          'event_label': serviceName,
          'value': 1
        });
      }
      
      // Console log para debug
      console.log('Service clicked:', serviceName);
    });
  });
});

// ===== PERFORMANCE MONITORING =====

// Log de performance (apenas em dev)
if (window.location.hostname === 'localhost') {
  window.addEventListener('load', () => {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    console.log('Page load time:', pageLoadTime + 'ms');
  });
}

// ===== LAZY LOADING IMAGES (futuro) =====

// Preparado para quando tiver muitas imagens
if ('loading' in HTMLImageElement.prototype) {
  // Browser suporta lazy loading nativo
  const images = document.querySelectorAll('img[loading="lazy"]');
  console.log('Native lazy loading supported:', images.length, 'images');
} else {
  // Implementar lazy loading manual se necessário
  console.log('Native lazy loading not supported');
}