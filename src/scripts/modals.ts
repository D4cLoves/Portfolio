export interface IProjectCase {
  id: string;
  title: string;
  type: 'commercial' | 'pet';
  badge: string;
  shortDescription: string;
  stack: string[];
  metrics: string[];
  engineeringTasks: string[];
  githubUrl?: string;
  liveUrl?: string;
  commercialMeta?: {
    role: string;
    period: string;
  };
}

const projectsData: Record<string, IProjectCase> = {
  'lookmy-commercial': {
    id: "lookmy-commercial",
    title: "LookMy",
    type: "commercial",
    badge: "Коммерческий опыт",
    shortDescription: "Я работал над конструктором сайтов. Больше всего запомнились поиск по страницам и редактор, который иногда отставал от пользователя.",
    stack: ["C#", "ASP.NET Core", "PostgreSQL", "React", "TypeScript", "JavaScript", "Docker", "Git"],
    commercialMeta: {
      role: "Fullstack-разработчик",
      period: "Октябрь 2024 — Сентябрь 2025 (1 год)"
    },
    metrics: [
      "Теперь страницу можно найти по словам внутри неё.",
      "Изменения в редакторе видны сразу."
    ],
    engineeringTasks: [
      "Настроил полнотекстовый поиск на PostgreSQL.",
      "Переносил старые компоненты редактора на React и TypeScript."
    ]
  },
  'momentum-tracker': {
    id: "momentum-tracker",
    title: "Momentum",
    type: "pet",
    badge: "Личный проект",
    shortDescription: "Садишься за задачу, включаешь таймер, а вечером можно посмотреть, на что ушёл день.",
    stack: ["React 19", "TypeScript", "Tailwind CSS", "ASP.NET Core", "PostgreSQL", "Redis", "Docker Compose", "JWT"],
    githubUrl: "https://github.com/D4cLoves/Momentum",
    metrics: [
      "Хранит историю сессий и показывает время по проектам.",
      "Считает, сколько дней подряд удалось позаниматься."
    ],
    engineeringTasks: [
      "Написал API и тесты для сессий. Графики собрал на React.",
      "Упаковал приложение в Docker Compose, чтобы его было проще запустить."
    ]
  },
  'medicare-system': {
    id: "medicare-system",
    title: "MediCare",
    type: "pet",
    badge: "Личный проект",
    shortDescription: "На этом проекте я разбирался, как связать медицинскую карту, пациента и врача. Получилось небольшое приложение с картами пациентов и поиском специалистов.",
    stack: ["ASP.NET Core 9", "React 19", "TypeScript", "Entity Framework Core", "SQLite", "Swagger"],
    githubUrl: "https://github.com/D4cLoves/MediCareManagementSystem",
    metrics: [
      "Можно открыть карту пациента или найти врача по специальности.",
      "У API есть примеры запросов в Swagger."
    ],
    engineeringTasks: [
      "Отделил правила работы с картами от кода, который сохраняет их в SQLite.",
      "Добавил тестовые данные, чтобы при первом запуске уже было что посмотреть."
    ]
  },
  'sakura-chess': {
    id: "sakura-chess",
    title: "Sakura Chess",
    type: "pet",
    badge: "Личный проект",
    shortDescription: "Шахматы для Windows. Пока движок Lc0 думает над ходом, можно спокойно листать партию. Вот с этим мне было интереснее всего разобраться.",
    stack: ["C#", ".NET 8", "WPF", "Material Design", "Lc0 Engine", "Asynchronous Streams"],
    githubUrl: "https://github.com/D4cLoves/SacuraChess",
    metrics: [
      "Кроме обычных шахмат можно сыграть в Chess960.",
      "Есть часы и история ходов."
    ],
    engineeringTasks: [
      "Подключил Lc0 отдельным процессом и читаю его ответы асинхронно.",
      "Собрал установщик, чтобы для партии хватало обычного Windows-компьютера."
    ]
  }
};

export function initModals() {
  const modal = document.getElementById('portfolio-modal');
  const modalContent = document.getElementById('portfolio-modal-content');
  const closeBtn = document.querySelector('.portfolio-modal__close-btn');
  const backdrop = document.querySelector('.portfolio-modal__backdrop');
  const projectCards = document.querySelectorAll('.project-card');
  const appContent = document.getElementById('app-content');

  if (!modal || !modalContent || !closeBtn || !backdrop || !appContent) return;

  let previouslyFocusedElement: HTMLElement | null = null;

  const openModal = (projectId: string) => {
    const data = projectsData[projectId];
    if (!data) return;

    previouslyFocusedElement = document.activeElement as HTMLElement;

    // Build content using new BEM classes
    let contentHtml = `
      <h3 class="modal-case__title">${data.title}</h3>
      <div class="modal-case__category">${data.badge}</div>
      
      <div class="modal-case__tags">
        ${data.stack.map(tech => `<span class="tag tag--accent">${tech}</span>`).join('')}
      </div>

      <p class="modal-case__desc">${data.shortDescription}</p>
    `;

    if (data.metrics && data.metrics.length > 0) {
      contentHtml += `
        <h4 class="modal-case__section-title">Что умеет</h4>
        <ul class="modal-case__achievements">
          ${data.metrics.map(item => `<li>${item}</li>`).join('')}
        </ul>
      `;
    }

    if (data.engineeringTasks && data.engineeringTasks.length > 0) {
      contentHtml += `
        <h4 class="modal-case__section-title">Что я сделал</h4>
        <ul class="modal-case__achievements">
          ${data.engineeringTasks.map(item => `<li>${item}</li>`).join('')}
        </ul>
      `;
    }

    if (data.githubUrl || data.liveUrl) {
      contentHtml += `
        <div style="margin-top: 2rem; display: flex; gap: 1rem;">
          ${data.githubUrl ? `<a href="${data.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary">Исходный код на GitHub</a>` : ''}
          ${data.liveUrl ? `<a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">Live Demo</a>` : ''}
        </div>
      `;
    }

    modalContent.innerHTML = contentHtml;

    // Show modal
    modal.classList.add('portfolio-modal--open');
    document.body.classList.add('body-lock');
    modal.setAttribute('aria-hidden', 'false');
    appContent.setAttribute('aria-hidden', 'true');

    setupFocusTrap(modal as HTMLElement);
  };

  const closeModal = () => {
    modal.classList.remove('portfolio-modal--open');
    document.body.classList.remove('body-lock');
    modal.setAttribute('aria-hidden', 'true');
    appContent.setAttribute('aria-hidden', 'false');
    
    setTimeout(() => {
      modalContent.innerHTML = '';
      if (previouslyFocusedElement) {
        previouslyFocusedElement.focus();
      }
    }, 300); // Wait for transition
  };

  const setupFocusTrap = (modalEl: HTMLElement) => {
    const focusableElements = modalEl.querySelectorAll(
      'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusableElement = focusableElements[0] as HTMLElement;
    const lastFocusableElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    if (firstFocusableElement) {
      firstFocusableElement.focus();
    }

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusableElement) {
          lastFocusableElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusableElement) {
          firstFocusableElement.focus();
          e.preventDefault();
        }
      }
    };

    modalEl.addEventListener('keydown', handleTab);
    
    const cleanup = () => {
      modalEl.removeEventListener('keydown', handleTab);
      closeBtn.removeEventListener('click', cleanup);
      backdrop.removeEventListener('click', cleanup);
    };

    closeBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
  };

  // Event Listeners
  projectCards.forEach(card => {
    card.addEventListener('click', () => {
      const projectId = card.getAttribute('data-project-id');
      if (projectId) openModal(projectId);
    });

    card.addEventListener('keydown', (e) => {
      const event = e as KeyboardEvent;
      if (event.key === 'Enter' || event.key === ' ') {
        e.preventDefault();
        const projectId = card.getAttribute('data-project-id');
        if (projectId) openModal(projectId);
      }
    });
  });

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('portfolio-modal--open')) {
      closeModal();
    }
  });
}
