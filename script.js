// Основной класс браузера
class QuantumBrowser {
    constructor() {
        this.currentTab = 0;
        this.tabs = [
            {
                id: 1,
                title: "Яндекс",
                url: "https://ya.ru",
                icon: "fab fa-yandex",
                isActive: true,
                webviewId: "webview_1"
            }
        ];
        
        // Русские быстрые ссылки с категориями
        this.quickLinks = [
            { name: "ВКонтакте", url: "https://vk.com", icon: "fab fa-vk", color: "#4C75A3", category: "Соцсети" },
            { name: "Одноклассники", url: "https://ok.ru", icon: "fab fa-odnoklassniki", color: "#F2720C", category: "Соцсети" },
            { name: "Яндекс", url: "https://ya.ru", icon: "fab fa-yandex", color: "#FF0000", category: "Поиск" },
            { name: "Яндекс.Почта", url: "https://mail.yandex.ru", icon: "fas fa-envelope", color: "#FFCC00", category: "Почта" },
            { name: "Mail.ru", url: "https://mail.ru", icon: "fas fa-inbox", color: "#005FF9", category: "Почта" },
            { name: "Рутрекер", url: "https://rutracker.org", icon: "fas fa-torrent", color: "#FF6B00", category: "Развлечения" },
            { name: "Госуслуги", url: "https://gosuslugi.ru", icon: "fas fa-passport", color: "#3399FF", category: "Госсервисы" },
            { name: "Сбербанк", url: "https://sberbank.ru", icon: "fas fa-university", color: "#21A038", category: "Банки" },
            { name: "Тинькофф", url: "https://tinkoff.ru", icon: "fas fa-credit-card", color: "#FFDD2D", category: "Банки" },
            { name: "Яндекс.Музыка", url: "https://music.yandex.ru", icon: "fas fa-music", color: "#FFCC00", category: "Музыка" },
            { name: "Кинопоиск", url: "https://kinopoisk.ru", icon: "fas fa-film", color: "#FF6B00", category: "Кино" },
            { name: "Иви", url: "https://ivi.ru", icon: "fas fa-video", color: "#00B2FF", category: "Кино" },
            { name: "Яндекс.Карты", url: "https://yandex.ru/maps", icon: "fas fa-map", color: "#FF0000", category: "Карты" },
            { name: "2ГИС", url: "https://2gis.ru", icon: "fas fa-map-marker-alt", color: "#30B3E5", category: "Карты" },
            { name: "Яндекс.Погода", url: "https://yandex.ru/pogoda", icon: "fas fa-cloud-sun", color: "#4285F4", category: "Погода" },
            { name: "Яндекс.Новости", url: "https://news.yandex.ru", icon: "fas fa-newspaper", color: "#FF0000", category: "Новости" },
            { name: "РБК", url: "https://rbc.ru", icon: "fas fa-newspaper", color: "#E30613", category: "Новости" },
            { name: "Рамблер", url: "https://rambler.ru", icon: "fas fa-globe", color: "#315EFB", category: "Портал" },
            { name: "Яндекс.Маркет", url: "https://market.yandex.ru", icon: "fas fa-shopping-cart", color: "#FF0000", category: "Магазины" },
            { name: "Wildberries", url: "https://wildberries.ru", icon: "fas fa-shopping-bag", color: "#A50034", category: "Магазины" },
            { name: "OZON", url: "https://ozon.ru", icon: "fas fa-box", color: "#005BFF", category: "Магазины" },
            { name: "Яндекс.Такси", url: "https://taxi.yandex.ru", icon: "fas fa-taxi", color: "#FFCC00", category: "Такси" },
            { name: "GitHub", url: "https://github.com", icon: "fab fa-github", color: "#181717", category: "Разработка" },
            { name: "Habr", url: "https://habr.com", icon: "fas fa-code", color: "#77A2B7", category: "Разработка" }
        ];
        
        this.bookmarks = this.loadBookmarks();
        this.downloads = [];
        this.settings = {
            homepage: "https://ya.ru",
            searchEngine: "yandex",
            blockAds: true,
            blockTrackers: true,
            theme: "light",
            saveHistory: true,
            searchSuggestions: true
        };
        
        this.history = this.loadHistory();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTabs();
        this.renderQuickLinks();
        this.loadSettings();
        this.simulateStats();
        this.createWebviewForTab(0);
        
        // Показываем стартовую страницу
        this.showStartPage();
    }

    setupEventListeners() {
        // Кнопки вкладок
        document.getElementById('addTabBtn').addEventListener('click', () => this.addNewTab());
        
        // Навигационные кнопки
        document.getElementById('backBtn').addEventListener('click', () => this.goBack());
        document.getElementById('forwardBtn').addEventListener('click', () => this.goForward());
        document.getElementById('reloadBtn').addEventListener('click', () => this.reloadPage());
        document.getElementById('homeBtn').addEventListener('click', () => this.goHome());
        
        // Поле URL
        const urlInput = document.getElementById('urlInput');
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigateTo(urlInput.value);
            }
        });
        
        // Быстрый поиск
        const quickSearch = document.getElementById('quickSearch');
        quickSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performQuickSearch();
            }
        });
        
        quickSearch.addEventListener('input', (e) => {
            if (this.settings.searchSuggestions) {
                this.showSearchSuggestions(e.target.value);
            }
        });
        
        document.getElementById('quickSearchBtn').addEventListener('click', () => this.performQuickSearch());
        
        // Поиск по быстрым ссылкам
        document.getElementById('filterQuickLinks').addEventListener('input', (e) => {
            this.filterQuickLinks(e.target.value);
        });
        
        // Кнопки действий
        document.getElementById('bookmarkBtn').addEventListener('click', () => this.toggleBookmark());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearUrl());
        document.getElementById('downloadsBtn').addEventListener('click', () => this.togglePanel('downloadsPanel'));
        document.getElementById('bookmarksBtn').addEventListener('click', () => {
            this.renderBookmarks();
            this.togglePanel('bookmarksPanel');
        });
        document.getElementById('extensionsBtn').addEventListener('click', () => this.showExtensions());
        document.getElementById('menuBtn').addEventListener('click', () => this.showMenu());
        
        // Поисковые системы
        document.querySelectorAll('.engine-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const engine = e.target.closest('.engine-btn').dataset.engine;
                this.settings.searchEngine = engine;
                this.updateSearchEngine();
                document.querySelectorAll('.engine-btn').forEach(b => b.classList.remove('active'));
                e.target.closest('.engine-btn').classList.add('active');
            });
        });
        
        // Меню пользователя
        document.getElementById('userMenuBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = document.getElementById('userMenu');
            menu.classList.toggle('show');
        });
        
        // Настройки
        document.getElementById('settingsBtn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('userMenu').classList.remove('show');
            this.showSettings();
        });
        
        document.getElementById('historyBtn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('userMenu').classList.remove('show');
            this.renderHistory();
            this.togglePanel('historyPanel');
        });
        
        document.getElementById('bookmarksManagerBtn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('userMenu').classList.remove('show');
            this.renderBookmarks();
            this.togglePanel('bookmarksPanel');
        });
        
        document.getElementById('themeToggle').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('userMenu').classList.remove('show');
            this.toggleTheme();
        });
        
        // Закрытие меню при клике вне его
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) {
                document.getElementById('userMenu').classList.remove('show');
            }
        });
        
        // Панель загрузок
        document.getElementById('closeDownloads').addEventListener('click', () => {
            this.togglePanel('downloadsPanel');
        });
        
        // Панель закладок
        document.getElementById('closeBookmarks').addEventListener('click', () => {
            this.togglePanel('bookmarksPanel');
        });
        
        // Поиск в закладках
        document.getElementById('searchBookmarks').addEventListener('input', (e) => {
            this.filterBookmarks(e.target.value);
        });
        
        // Панель истории
        document.getElementById('closeHistory').addEventListener('click', () => {
            this.togglePanel('historyPanel');
        });
        
        // Поиск в истории
        document.getElementById('searchHistory').addEventListener('input', (e) => {
            this.filterHistory(e.target.value);
        });
        
        // Настройки
        document.getElementById('closeSettings').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.remove('show');
        });
        
        document.getElementById('cancelSettings').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.remove('show');
        });
        
        // Сохранение настроек
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
        
        // Вкладки настроек
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchSettingsTab(tabName);
            });
        });
        
        // Имитация загрузок
        document.getElementById('downloadsBtn').addEventListener('click', () => {
            this.simulateDownload();
        });
    }

    renderTabs() {
        const tabsList = document.getElementById('tabsList');
        tabsList.innerHTML = '';
        
        this.tabs.forEach((tab, index) => {
            const tabElement = document.createElement('button');
            tabElement.className = `tab ${tab.isActive ? 'active' : ''}`;
            tabElement.innerHTML = `
                <i class="${tab.icon}"></i>
                <span class="tab-title">${tab.title}</span>
                <button class="tab-close" data-tab-id="${tab.id}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            tabElement.addEventListener('click', (e) => {
                if (!e.target.closest('.tab-close')) {
                    this.switchTab(index);
                }
            });
            
            const closeBtn = tabElement.querySelector('.tab-close');
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.closeTab(tab.id);
            });
            
            tabsList.appendChild(tabElement);
        });
    }

    createWebviewForTab(tabIndex) {
        const tab = this.tabs[tabIndex];
        const webviewContainer = document.getElementById('webviewContainer');
        
        // Удаляем все iframe
        const existingWebview = document.getElementById(tab.webviewId);
        if (existingWebview) {
            existingWebview.remove();
        }
        
        // Создаем новый iframe только если есть URL
        if (tab.url) {
            const webview = document.createElement('iframe');
            webview.id = tab.webviewId;
            webview.className = 'webview';
            webview.src = tab.url;
            webview.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            webview.allowFullscreen = true;
            
            webview.onload = () => {
                this.updatePageInfo(tabIndex);
                this.showLoading(false);
                
                // Обновляем URL в адресной строке
                document.getElementById('urlInput').value = tab.url;
                
                // Добавляем в историю
                if (this.settings.saveHistory && tab.url && !tab.url.startsWith('about:')) {
                    this.addToHistory(tab.url, tab.title);
                }
            };
            
            webviewContainer.appendChild(webview);
        }
    }

    renderQuickLinks(filter = '') {
        const quickLinksContainer = document.getElementById('quickLinks');
        quickLinksContainer.innerHTML = '';
        
        // Группируем по категориям
        const categories = {};
        let filteredLinks = this.quickLinks;
        
        // Фильтрация по поисковому запросу
        if (filter) {
            const searchTerm = filter.toLowerCase();
            filteredLinks = this.quickLinks.filter(link => 
                link.name.toLowerCase().includes(searchTerm) ||
                link.category.toLowerCase().includes(searchTerm) ||
                link.url.toLowerCase().includes(searchTerm)
            );
        }
        
        // Группировка
        filteredLinks.forEach(link => {
            if (!categories[link.category]) {
                categories[link.category] = [];
            }
            categories[link.category].push(link);
        });
        
        // Создаем HTML для каждой категории
        for (const [category, links] of Object.entries(categories)) {
            const categoryElement = document.createElement('div');
            categoryElement.className = 'quick-links-category';
            categoryElement.innerHTML = `<h4>${category}</h4>`;
            
            const linksGrid = document.createElement('div');
            linksGrid.className = 'quick-links-grid';
            
            links.forEach(link => {
                const linkElement = document.createElement('a');
                linkElement.className = 'quick-link fade-in';
                linkElement.href = '#';
                linkElement.innerHTML = `
                    <i class="${link.icon}" style="color: ${link.color}"></i>
                    <span>${link.name}</span>
                `;
                
                linkElement.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateTo(link.url);
                });
                
                linksGrid.appendChild(linkElement);
            });
            
            categoryElement.appendChild(linksGrid);
            quickLinksContainer.appendChild(categoryElement);
        }
        
        // Сообщение если ничего не найдено
        if (filteredLinks.length === 0) {
            quickLinksContainer.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <p>По запросу "${filter}" ничего не найдено</p>
                </div>
            `;
        }
    }

    filterQuickLinks(searchTerm) {
        this.renderQuickLinks(searchTerm);
    }

    addNewTab() {
        const newTabId = Date.now();
        const webviewId = `webview_${newTabId}`;
        const newTab = {
            id: newTabId,
            title: "Новая вкладка",
            url: "",
            icon: "fas fa-globe",
            isActive: true,
            webviewId: webviewId
        };
        
        // Деактивируем текущую вкладку
        this.tabs.forEach(tab => tab.isActive = false);
        
        // Добавляем новую вкладку
        this.tabs.push(newTab);
        this.currentTab = this.tabs.length - 1;
        
        // Обновляем интерфейс
        this.renderTabs();
        
        // Показываем стартовую страницу
        this.showStartPage();
        
        document.getElementById('urlInput').value = "";
        document.getElementById('urlInput').focus();
    }

    switchTab(index) {
        this.tabs.forEach((tab, i) => {
            tab.isActive = i === index;
        });
        
        this.currentTab = index;
        this.renderTabs();
        
        const currentTab = this.tabs[index];
        
        if (currentTab.url) {
            // Показываем iframe с веб-страницей
            document.getElementById('startPage').style.display = 'none';
            document.getElementById('webviewContainer').style.display = 'block';
            
            // Создаем или показываем iframe
            this.createWebviewForTab(index);
        } else {
            // Показываем стартовую страницу
            this.showStartPage();
        }
        
        document.getElementById('urlInput').value = currentTab.url || "";
        this.updateNavigationButtons();
    }

    showStartPage() {
        document.getElementById('startPage').style.display = 'block';
        document.getElementById('webviewContainer').style.display = 'none';
        document.getElementById('quickSearch').focus();
    }

    closeTab(tabId) {
        if (this.tabs.length <= 1) {
            this.showNotification("Нельзя закрыть последнюю вкладку", "warning");
            return;
        }
        
        const tabIndex = this.tabs.findIndex(tab => tab.id === tabId);
        const wasActive = this.tabs[tabIndex].isActive;
        
        // Удаляем iframe если он существует
        const webviewId = this.tabs[tabIndex].webviewId;
        const webview = document.getElementById(webviewId);
        if (webview) {
            webview.remove();
        }
        
        this.tabs.splice(tabIndex, 1);
        
        // Если закрыли активную вкладку, активируем предыдущую
        if (wasActive) {
            this.currentTab = Math.max(0, tabIndex - 1);
            this.tabs[this.currentTab].isActive = true;
            this.switchTab(this.currentTab);
        }
        
        this.renderTabs();
    }

    navigateTo(inputUrl) {
        if (!inputUrl || inputUrl.trim() === '') return;
        
        const url = inputUrl.trim();
        let finalUrl = url;
        
        // Проверяем, является ли ввод поисковым запросом
        if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('about:')) {
            if (url.includes('.') && !url.includes(' ')) {
                finalUrl = 'https://' + url;
            } else {
                finalUrl = this.getSearchUrl(url);
            }
        }
        
        // Обновляем текущую вкладку
        const currentTab = this.tabs[this.currentTab];
        currentTab.url = finalUrl;
        currentTab.title = this.extractDomain(finalUrl);
        currentTab.icon = this.getFavicon(finalUrl);
        
        // Обновляем интерфейс
        this.renderTabs();
        document.getElementById('urlInput').value = finalUrl;
        
        // Загружаем страницу
        this.loadUrl(finalUrl);
    }

    loadUrl(url) {
        const currentTab = this.tabs[this.currentTab];
        
        // Показываем iframe
        document.getElementById('startPage').style.display = 'none';
        document.getElementById('webviewContainer').style.display = 'block';
        
        // Создаем или обновляем iframe
        this.createWebviewForTab(this.currentTab);
        
        this.showLoading(true);
        this.updateSecurityStatus(url);
    }

    performQuickSearch() {
        const input = document.getElementById('quickSearch');
        const query = input.value.trim();
        
        if (query) {
            this.navigateTo(query);
            input.value = '';
        }
    }

    showSearchSuggestions(query) {
        // В реальном приложении здесь бы делался запрос к API поисковой системы
        // Для демонстрации покажем статические подсказки
        if (query.length < 2) return;
        
        const suggestions = [
            "погода в москве",
            "новости сегодня",
            "курс доллара",
            "яндекс музыка",
            "расписание электричек",
            "афиша кино",
            "рецепты блинов",
            "работа в москве"
        ];
        
        const filtered = suggestions.filter(s => 
            s.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
        
        // Можно добавить отображение подсказок под полем поиска
    }

    updateSearchEngine() {
        const engines = {
            google: { name: 'Google', icon: 'fab fa-google', color: '#4285F4' },
            yandex: { name: 'Яндекс', icon: 'fab fa-yandex', color: '#FF0000' },
            mailru: { name: 'Mail.ru', icon: 'fas fa-envelope', color: '#005FF9' }
        };
        
        const engine = engines[this.settings.searchEngine];
        const searchIcon = document.querySelector('.search-box i');
        if (searchIcon) {
            searchIcon.className = engine.icon;
            searchIcon.style.color = engine.color;
        }
    }

    getSearchUrl(query) {
        const searchUrls = {
            google: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
            yandex: `https://yandex.ru/search/?text=${encodeURIComponent(query)}`,
            mailru: `https://go.mail.ru/search?q=${encodeURIComponent(query)}`
        };
        
        return searchUrls[this.settings.searchEngine];
    }

    extractDomain(url) {
        try {
            const urlObj = new URL(url);
            let hostname = urlObj.hostname;
            hostname = hostname.replace('www.', '');
            hostname = hostname.replace('yandex.ru', 'Яндекс');
            hostname = hostname.replace('mail.ru', 'Mail.ru');
            hostname = hostname.replace('google.com', 'Google');
            hostname = hostname.replace('vk.com', 'ВКонтакте');
            hostname = hostname.replace('ok.ru', 'Одноклассники');
            return hostname;
        } catch {
            return url.substring(0, 20) + (url.length > 20 ? '...' : '');
        }
    }

    getFavicon(url) {
        const domain = this.extractDomain(url).toLowerCase();
        
        const iconMap = {
            'яндекс': 'fab fa-yandex',
            'yandex': 'fab fa-yandex',
            'mail': 'fas fa-envelope',
            'mail.ru': 'fas fa-inbox',
            'вконтакте': 'fab fa-vk',
            'vk': 'fab fa-vk',
            'одноклассники': 'fab fa-odnoklassniki',
            'ok': 'fab fa-odnoklassniki',
            'google': 'fab fa-google',
            'rutracker': 'fas fa-torrent',
            'госуслуги': 'fas fa-passport',
            'gosuslugi': 'fas fa-passport',
            'сбербанк': 'fas fa-university',
            'sberbank': 'fas fa-university',
            'tinkoff': 'fas fa-credit-card',
            'music': 'fas fa-music',
            'кино': 'fas fa-film',
            'ivi': 'fas fa-video',
            'карты': 'fas fa-map',
            '2gis': 'fas fa-map-marker-alt',
            'погода': 'fas fa-cloud-sun',
            'новости': 'fas fa-newspaper',
            'rbc': 'fas fa-newspaper',
            'rambler': 'fas fa-globe',
            'market': 'fas fa-shopping-cart',
            'wildberries': 'fas fa-shopping-bag',
            'ozon': 'fas fa-box',
            'такси': 'fas fa-taxi',
            'github': 'fab fa-github',
            'habr': 'fas fa-code'
        };
        
        return iconMap[domain] || 'fas fa-globe';
    }

    goBack() {
        const currentTab = this.tabs[this.currentTab];
        const webview = document.getElementById(currentTab.webviewId);
        
        if (webview && webview.contentWindow) {
            try {
                webview.contentWindow.history.back();
            } catch (e) {
                this.showNotification("Не удалось вернуться назад", "warning");
            }
        }
    }

    goForward() {
        const currentTab = this.tabs[this.currentTab];
        const webview = document.getElementById(currentTab.webviewId);
        
        if (webview && webview.contentWindow) {
            try {
                webview.contentWindow.history.forward();
            } catch (e) {
                this.showNotification("Не удалось перейти вперед", "warning");
            }
        }
    }

    reloadPage() {
        const currentTab = this.tabs[this.currentTab];
        const webview = document.getElementById(currentTab.webviewId);
        
        if (webview && webview.src) {
            webview.src = webview.src;
            this.showLoading(true);
        } else if (currentTab.url) {
            this.loadUrl(currentTab.url);
        }
    }

    goHome() {
        this.navigateTo(this.settings.homepage);
    }

    toggleBookmark() {
        const currentUrl = document.getElementById('urlInput').value;
        const currentTitle = this.tabs[this.currentTab].title;
        const bookmarkBtn = document.getElementById('bookmarkBtn');
        
        if (currentUrl && currentUrl !== 'about:blank') {
            const existingIndex = this.bookmarks.findIndex(b => b.url === currentUrl);
            
            if (existingIndex >= 0) {
                // Удаляем закладку
                this.bookmarks.splice(existingIndex, 1);
                bookmarkBtn.innerHTML = '<i class="far fa-star"></i>';
                this.showNotification('Закладка удалена', 'info');
            } else {
                // Добавляем закладку
                this.bookmarks.push({
                    name: currentTitle,
                    url: currentUrl,
                    icon: this.getFavicon(currentUrl),
                    date: new Date().toLocaleString('ru-RU')
                });
                bookmarkBtn.innerHTML = '<i class="fas fa-star"></i>';
                this.showNotification('Страница добавлена в закладки', 'success');
            }
            
            this.saveBookmarks();
        }
    }

    loadBookmarks() {
        try {
            const saved = localStorage.getItem('quantumBrowserBookmarks');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveBookmarks() {
        localStorage.setItem('quantumBrowserBookmarks', JSON.stringify(this.bookmarks));
    }

    renderBookmarks(filter = '') {
        const bookmarksList = document.getElementById('bookmarksList');
        bookmarksList.innerHTML = '';
        
        let filteredBookmarks = this.bookmarks;
        
        if (filter) {
            const searchTerm = filter.toLowerCase();
            filteredBookmarks = this.bookmarks.filter(bookmark => 
                bookmark.name.toLowerCase().includes(searchTerm) ||
                bookmark.url.toLowerCase().includes(searchTerm)
            );
        }
        
        if (filteredBookmarks.length === 0) {
            bookmarksList.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-bookmark"></i>
                    <p>${filter ? 'По запросу ничего не найдено' : 'Закладок пока нет'}</p>
                </div>
            `;
            return;
        }
        
        filteredBookmarks.forEach((bookmark, index) => {
            const bookmarkElement = document.createElement('div');
            bookmarkElement.className = 'bookmark-item';
            bookmarkElement.innerHTML = `
                <div class="bookmark-content">
                    <i class="${bookmark.icon || 'fas fa-globe'}"></i>
                    <div class="bookmark-info">
                        <div class="bookmark-title">${bookmark.name}</div>
                        <div class="bookmark-url">${bookmark.url}</div>
                    </div>
                </div>
                <div class="bookmark-actions">
                    <button class="bookmark-action-btn" title="Перейти" data-index="${index}">
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                    <button class="bookmark-action-btn" title="Удалить" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            bookmarksList.appendChild(bookmarkElement);
        });
        
        // Добавляем обработчики событий
        document.querySelectorAll('.bookmark-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.closest('.bookmark-action-btn').dataset.index);
                const bookmark = filteredBookmarks[index];
                
                if (e.target.closest('.bookmark-action-btn').querySelector('.fa-external-link-alt')) {
                    // Перейти по закладке
                    this.navigateTo(bookmark.url);
                    this.togglePanel('bookmarksPanel');
                } else {
                    // Удалить закладку
                    this.bookmarks = this.bookmarks.filter(b => b.url !== bookmark.url);
                    this.saveBookmarks();
                    this.renderBookmarks(filter);
                    this.showNotification('Закладка удалена', 'info');
                }
            });
        });
    }

    filterBookmarks(searchTerm) {
        this.renderBookmarks(searchTerm);
    }

    clearUrl() {
        document.getElementById('urlInput').value = '';
        document.getElementById('urlInput').focus();
    }

    togglePanel(panelId) {
        const panel = document.getElementById(panelId);
        panel.classList.toggle('show');
        
        // Закрываем другие панели
        ['downloadsPanel', 'bookmarksPanel', 'historyPanel'].forEach(id => {
            if (id !== panelId) {
                document.getElementById(id).classList.remove('show');
            }
        });
    }

    showBookmarks() {
        this.renderBookmarks();
        this.togglePanel('bookmarksPanel');
    }

    showExtensions() {
        this.showNotification('Расширения браузера в разработке', 'info');
    }

    showMenu() {
        this.showNotification('Меню браузера', 'info');
    }

    updatePageInfo(tabIndex) {
        const tab = this.tabs[tabIndex];
        const webview = document.getElementById(tab.webviewId);
        
        if (webview && webview.contentDocument) {
            try {
                const title = webview.contentDocument.title || this.extractDomain(tab.url);
                tab.title = title.substring(0, 30) + (title.length > 30 ? '...' : '');
                this.renderTabs();
            } catch (e) {
                // CORS ограничение
            }
        }
    }

    updateSecurityStatus(url) {
        const securityIcon = document.getElementById('securityIcon');
        const pageStatus = document.getElementById('pageStatus');
        
        if (url.startsWith('https://')) {
            securityIcon.className = 'fas fa-lock';
            securityIcon.style.color = '#28a745';
            pageStatus.innerHTML = '<i class="fas fa-lock"></i> Защищено';
        } else if (url.startsWith('http://')) {
            securityIcon.className = 'fas fa-unlock';
            securityIcon.style.color = '#dc3545';
            pageStatus.innerHTML = '<i class="fas fa-unlock"></i> Не защищено';
        } else {
            securityIcon.className = 'fas fa-globe';
            securityIcon.style.color = '#6c757d';
            pageStatus.innerHTML = '<i class="fas fa-globe"></i> Готово';
        }
    }

    showLoading(isLoading) {
        const statusBar = document.querySelector('.status-bar');
        if (isLoading) {
            statusBar.style.background = '#007bff';
            statusBar.querySelector('#pageStatus').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
            
            // Имитация времени загрузки
            const loadTime = (0.5 + Math.random() * 2).toFixed(1);
            setTimeout(() => {
                statusBar.style.background = '#2c3e50';
                document.getElementById('pageLoadTime').textContent = `Загружено: ${loadTime}s`;
            }, parseFloat(loadTime) * 1000);
        }
    }

    simulateStats() {
        // Обновляем статистику каждые 5 секунд
        setInterval(() => {
            const memory = 128 + Math.random() * 150;
            document.getElementById('memoryUsage').textContent = `Память: ${Math.round(memory)} MB`;
        }, 5000);
    }

    simulateDownload() {
        const files = [
            { name: 'документ.pdf', size: '2.4 MB', progress: 100 },
            { name: 'изображение.jpg', size: '1.8 MB', progress: 100 },
            { name: 'видео.mp4', size: '45.2 MB', progress: 65 },
            { name: 'архив.zip', size: '12.7 MB', progress: 30 }
        ];
        
        const downloadsList = document.getElementById('downloadsList');
        downloadsList.innerHTML = '';
        
        files.forEach(file => {
            const downloadItem = document.createElement('div');
            downloadItem.className = 'download-item';
            downloadItem.innerHTML = `
                <div class="download-info">
                    <i class="fas fa-file"></i>
                    <div>
                        <strong>${file.name}</strong>
                        <small>${file.size}</small>
                    </div>
                </div>
                <div class="download-progress">
                    <div class="progress-bar">
                        <div class="progress" style="width: ${file.progress}%"></div>
                    </div>
                    <span>${file.progress}%</span>
                </div>
            `;
            
            downloadsList.appendChild(downloadItem);
        });
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('quantumBrowserHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveHistory() {
        localStorage.setItem('quantumBrowserHistory', JSON.stringify(this.history));
    }

    addToHistory(url, title) {
        // Проверяем, не был ли это последний посещенный сайт
        if (this.history.length > 0 && this.history[this.history.length - 1].url === url) {
            return;
        }
        
        this.history.push({
            url: url,
            title: title,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleString('ru-RU')
        });
        
        // Ограничиваем историю 100 записями
        if (this.history.length > 100) {
            this.history.shift();
        }
        
        this.saveHistory();
    }

    renderHistory(filter = '') {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        let filteredHistory = [...this.history].reverse(); // Показываем от новых к старым
        
        if (filter) {
            const searchTerm = filter.toLowerCase();
            filteredHistory = filteredHistory.filter(entry => 
                entry.title.toLowerCase().includes(searchTerm) ||
                entry.url.toLowerCase().includes(searchTerm)
            );
        }
        
        if (filteredHistory.length === 0) {
            historyList.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-history"></i>
                    <p>${filter ? 'По запросу ничего не найдено' : 'История пуста'}</p>
                </div>
            `;
            return;
        }
        
        filteredHistory.forEach((entry, index) => {
            const historyElement = document.createElement('div');
            historyElement.className = 'history-item';
            historyElement.innerHTML = `
                <div class="history-content">
                    <i class="${this.getFavicon(entry.url)}"></i>
                    <div class="history-info">
                        <div class="history-title">${entry.title}</div>
                        <div class="history-url">${entry.url}</div>
                        <div class="history-date">${entry.date}</div>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-action-btn" title="Перейти" data-url="${entry.url}">
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                    <button class="history-action-btn" title="Удалить" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            historyList.appendChild(historyElement);
        });
        
        // Добавляем обработчики событий
        document.querySelectorAll('.history-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const url = e.target.closest('.history-action-btn').dataset.url;
                const index = e.target.closest('.history-action-btn').dataset.index;
                
                if (e.target.closest('.history-action-btn').querySelector('.fa-external-link-alt')) {
                    // Перейти по ссылке
                    this.navigateTo(url);
                    this.togglePanel('historyPanel');
                } else {
                    // Удалить из истории
                    const actualIndex = this.history.length - 1 - parseInt(index); // Конвертируем обратно
                    this.history.splice(actualIndex, 1);
                    this.saveHistory();
                    this.renderHistory(filter);
                    this.showNotification('Запись удалена из истории', 'info');
                }
            });
        });
    }

    filterHistory(searchTerm) {
        this.renderHistory(searchTerm);
    }

    showSettings() {
        document.getElementById('settingsModal').classList.add('show');
        
        // Загружаем текущие настройки в форму
        document.getElementById('homepage').value = this.settings.homepage;
        document.getElementById('searchEngine').value = this.settings.searchEngine;
        document.getElementById('blockAds').checked = this.settings.blockAds;
        document.getElementById('blockTrackers').checked = this.settings.blockTrackers;
        document.getElementById('saveHistory').checked = this.settings.saveHistory;
        document.getElementById('searchSuggestions').checked = this.settings.searchSuggestions;
    }

    switchSettingsTab(tabName) {
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        document.querySelectorAll('.settings-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === `${tabName}-pane`);
        });
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('quantumBrowserSettings');
            if (savedSettings) {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            }
        } catch (e) {
            console.log('Ошибка загрузки настроек:', e);
        }
        
        this.updateSearchEngine();
        
        // Обновляем активную кнопку поисковой системы
        document.querySelectorAll('.engine-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.engine === this.settings.searchEngine);
        });
        
        // Применяем тему
        if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-theme');
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                themeToggle.innerHTML = '<i class="fas fa-sun"></i> Светлая тема';
            }
        }
    }

    saveSettings() {
        this.settings.homepage = document.getElementById('homepage').value;
        this.settings.searchEngine = document.getElementById('searchEngine').value;
        this.settings.blockAds = document.getElementById('blockAds').checked;
        this.settings.blockTrackers = document.getElementById('blockTrackers').checked;
        this.settings.saveHistory = document.getElementById('saveHistory').checked;
        this.settings.searchSuggestions = document.getElementById('searchSuggestions').checked;
        
        try {
            localStorage.setItem('quantumBrowserSettings', JSON.stringify(this.settings));
        } catch (e) {
            console.log('Ошибка сохранения настроек:', e);
        }
        
        document.getElementById('settingsModal').classList.remove('show');
        this.showNotification('Настройки сохранены', 'success');
        
        this.updateSearchEngine();
    }

    toggleTheme() {
        const body = document.body;
        const isDark = body.classList.toggle('dark-theme');
        
        this.settings.theme = isDark ? 'dark' : 'light';
        this.saveSettings();
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.innerHTML = 
                `<i class="${isDark ? 'fas fa-sun' : 'fas fa-moon'}"></i> ${isDark ? 'Светлая тема' : 'Темная тема'}`;
        }
        
        this.showNotification(`Переключено на ${isDark ? 'темную' : 'светлую'} тему`, 'success');
    }

    showNotification(message, type = 'info') {
        // Удаляем старые уведомления
        const oldNotifications = document.querySelectorAll('.notification');
        oldNotifications.forEach(n => n.remove());
        
        // Создаем уведомление
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                    type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'warning' ? '#ffc107' : '#17a2b8'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 3000;
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-size: 14px;
        `;
        
        document.body.appendChild(notification);
        
        // Удаляем уведомление через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
        
        // Добавляем стили анимации если их нет
        if (!document.querySelector('#notification-animations')) {
            const style = document.createElement('style');
            style.id = 'notification-animations';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Вспомогательные функции
function minimizeWindow() {
    document.querySelector('.browser-container').style.transform = 'scale(0.8)';
    document.querySelector('.browser-container').style.opacity = '0.5';
    setTimeout(() => {
        document.querySelector('.browser-container').style.transform = 'scale(1)';
        document.querySelector('.browser-container').style.opacity = '1';
    }, 100);
}

function maximizeWindow() {
    const container = document.querySelector('.browser-container');
    if (container.style.width === '100%') {
        container.style.width = '';
        container.style.height = '';
        container.style.maxWidth = '1400px';
    } else {
        container.style.width = '100%';
        container.style.height = '100vh';
        container.style.maxWidth = 'none';
    }
}

function clearData() {
    if (confirm('Вы уверены, что хотите очистить все данные браузера? Это действие нельзя отменить.')) {
        localStorage.clear();
        location.reload();
    }
}

// Инициализация браузера при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.browser = new QuantumBrowser();
});