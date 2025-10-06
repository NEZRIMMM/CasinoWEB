// ========================================
// ULTIMATE WEB CASINO - MAIN APPLICATION
// ========================================

class CasinoApp {
    constructor() {
        this.currentUser = null;
        this.currentBalance = 0;
        this.currentSection = 'lobby';
        this.gameInstances = new Map();
        this.notifications = [];
        this.achievements = [];
        this.bonuses = [];
        
        this.init();
    }

    // ========================================
    // INITIALIZATION
    // ========================================
    
    async init() {
        console.log('🎰 Initializing Ultimate Web Casino...');
        
        // Show loading screen
        this.showLoadingScreen();
        
        // Initialize components
        await this.initializeDatabase();
        this.setupEventListeners();
        this.initializeGames();
        this.initializeUI();
        
        // Hide loading screen after everything is ready
        setTimeout(() => {
            this.hideLoadingScreen();
            this.showAuthModal();
        }, 2000);
    }

    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.remove('hidden');
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.animation = 'modal-fade-out 0.5s ease-in';
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 500);
        }
    }

    async initializeDatabase() {
        try {
            // Initialize database connection
            console.log('📊 Connecting to database...');
            // This would normally be a fetch to your backend API
            // For now, we'll simulate with localStorage for demo
            this.initializeLocalStorage();
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    initializeLocalStorage() {
        if (!localStorage.getItem('casino_players')) {
            const demoData = {
                players: [],
                achievements: [],
                game_stats: [],
                vip_status: [],
                transactions: []
            };
            localStorage.setItem('casino_players', JSON.stringify(demoData));
        }
    }

    // ========================================
    // EVENT LISTENERS
    // ========================================
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.target.closest('.nav-btn').getAttribute('data-section');
                this.switchSection(section);
            });
        });

        // Authentication
        this.setupAuthListeners();
        
        // Game cards
        document.querySelectorAll('.game-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const gameId = e.target.closest('.game-card').getAttribute('data-game');
                this.openGame(gameId);
            });
        });

        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal.id);
            });
        });

        // Click outside modal to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Demo access button
        const demoBtn = document.getElementById('demo-access');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => this.loginDemo());
        }

        // Notification button
        const notificationBtn = document.getElementById('notification-btn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => this.showNotifications());
        }

        // Settings button
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.showSettings());
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    setupAuthListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('data-tab');
                this.switchAuthTab(tabName);
            });
        });

        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
    }

    // ========================================
    // AUTHENTICATION
    // ========================================

    showAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    switchAuthTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update form visibility
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        document.getElementById(`${tabName}-form`).classList.add('active');
    }

    async handleLogin() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            // Simulate API call
            console.log('🔐 Logging in user:', username);
            await this.simulateLogin(username, password);
            this.showNotification('Login successful! Welcome to the casino!', 'success');
        } catch (error) {
            this.showNotification('Login failed. Please try again.', 'error');
        }
    }

    async handleRegister() {
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;

        if (!username || !email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            // Simulate API call
            console.log('📝 Registering new user:', username);
            await this.simulateRegister(username, email, password);
            this.showNotification('Registration successful! Welcome to the casino!', 'success');
        } catch (error) {
            this.showNotification('Registration failed. Please try again.', 'error');
        }
    }

    async loginDemo() {
        console.log('🎮 Demo login');
        await this.simulateLogin('DemoPlayer', 'demo123');
        this.showNotification('Welcome to the demo! You have $10,000 to play with!', 'success');
    }

    async simulateLogin(username, password) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        this.currentUser = {
            id: Date.now(),
            username: username,
            email: username === 'DemoPlayer' ? 'demo@casino.com' : `${username}@example.com`,
            balance: username === 'DemoPlayer' ? 10000 : 1000,
            vip_level: 1,
            total_winnings: 0,
            games_played: 0,
            achievements: [],
            joined_date: new Date().toISOString()
        };

        this.currentBalance = this.currentUser.balance;
        this.closeAuthModal();
        this.updateUI();
        this.showCasinoInterface();
    }

    async simulateRegister(username, email, password) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Auto-login after registration
        await this.simulateLogin(username, password);
    }

    logout() {
        this.currentUser = null;
        this.currentBalance = 0;
        this.closeAllGames();
        document.getElementById('casino-main').classList.add('hidden');
        this.showAuthModal();
        this.showNotification('Logged out successfully', 'info');
    }

    // ========================================
    // UI MANAGEMENT
    // ========================================

    initializeUI() {
        // Initialize any UI components that need setup
        this.updatePlayerStats();
        this.updateGameStats();
    }

    showCasinoInterface() {
        document.getElementById('casino-main').classList.remove('hidden');
        this.switchSection('lobby');
    }

    updateUI() {
        if (this.currentUser) {
            this.updatePlayerStats();
            this.updateVIPStatus();
            this.updateNotificationBadge();
        }
    }

    updatePlayerStats() {
        const balanceEl = document.getElementById('balance');
        const usernameEl = document.getElementById('username');
        const winsEl = document.getElementById('total-wins');

        if (balanceEl && this.currentUser) {
            balanceEl.textContent = `$${this.currentBalance.toLocaleString()}`;
        }
        
        if (usernameEl && this.currentUser) {
            usernameEl.textContent = this.currentUser.username;
        }

        if (winsEl && this.currentUser) {
            winsEl.textContent = `$${this.currentUser.total_winnings.toLocaleString()}`;
        }
    }

    updateVIPStatus() {
        const vipEl = document.getElementById('vip-level');
        if (vipEl && this.currentUser) {
            const vipLevels = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Elite', 'Royal'];
            const level = Math.min(this.currentUser.vip_level - 1, vipLevels.length - 1);
            vipEl.textContent = vipLevels[level];
        }
    }

    updateNotificationBadge() {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            const count = this.notifications.filter(n => !n.read).length;
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    switchSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Update content sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`).classList.add('active');

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'achievements':
                this.loadAchievements();
                break;
            case 'vip':
                this.loadVIPInfo();
                break;
            case 'leaderboard':
                this.loadLeaderboard();
                break;
            case 'profile':
                this.loadProfile();
                break;
        }
    }

    // ========================================
    // GAME MANAGEMENT
    // ========================================

    initializeGames() {
        console.log('🎮 Initializing game engines...');
        // Game instances will be created when needed
    }

    openGame(gameId) {
        if (!this.currentUser) {
            this.showNotification('Please log in to play games', 'error');
            return;
        }

        console.log(`🎲 Opening game: ${gameId}`);
        
        // Show game modal
        const gameModal = document.getElementById('game-modal');
        const gameTitle = document.getElementById('game-title');
        const gameContainer = document.getElementById('game-container');

        if (gameModal && gameTitle && gameContainer) {
            // Set game title
            const gameNames = {
                'blackjack': 'Blackjack',
                'poker': 'Texas Hold\'em Poker',
                'roulette': 'European Roulette',
                'slots': 'Lucky 7 Slots',
                'baccarat': 'Baccarat',
                'craps': 'Craps',
                'war': 'Casino War',
                'pai-gow': 'Pai Gow Poker',
                'keno': 'Keno',
                'scratch': 'Scratch Cards',
                'wheel': 'Wheel of Fortune',
                'coinflip': 'Coin Flip'
            };

            gameTitle.textContent = gameNames[gameId] || 'Casino Game';
            
            // Clear previous game content
            gameContainer.innerHTML = '';
            
            // Initialize specific game
            this.initializeGame(gameId, gameContainer);
            
            // Show modal
            gameModal.classList.remove('hidden');
        }
    }

    initializeGame(gameId, container) {
        // Clear any existing game instance
        if (this.gameInstances.has(gameId)) {
            this.gameInstances.delete(gameId);
        }
        
        // Initialize specific game engines
        switch (gameId) {
            case 'blackjack':
                // Check if BlackjackGame is available
                if (typeof BlackjackGame !== 'undefined') {
                    const blackjackGame = new BlackjackGame(container, this);
                    this.gameInstances.set(gameId, blackjackGame);
                } else {
                    this.createPlaceholderGame(gameId, container, '🃏', 'Blackjack');
                }
                break;
                
            case 'poker':
                this.createPlaceholderGame(gameId, container, '🃏', 'Texas Hold\'em Poker');
                break;
                
            case 'roulette':
                this.createPlaceholderGame(gameId, container, '🎰', 'European Roulette');
                break;
                
            case 'slots':
                this.createPlaceholderGame(gameId, container, '🎰', 'Lucky 7 Slots');
                break;
                
            case 'baccarat':
                this.createPlaceholderGame(gameId, container, '🃏', 'Baccarat');
                break;
                
            case 'craps':
                this.createPlaceholderGame(gameId, container, '🎲', 'Craps');
                break;
                
            case 'war':
                this.createPlaceholderGame(gameId, container, '⚔️', 'Casino War');
                break;
                
            case 'pai-gow':
                this.createPlaceholderGame(gameId, container, '🃏', 'Pai Gow Poker');
                break;
                
            case 'keno':
                this.createPlaceholderGame(gameId, container, '🎱', 'Keno');
                break;
                
            case 'scratch':
                this.createPlaceholderGame(gameId, container, '🎫', 'Scratch Cards');
                break;
                
            case 'wheel':
                this.createPlaceholderGame(gameId, container, '🎡', 'Wheel of Fortune');
                break;
                
            case 'coinflip':
                this.createPlaceholderGame(gameId, container, '🪙', 'Coin Flip');
                break;
                
            default:
                this.createPlaceholderGame(gameId, container, '🎲', 'Casino Game');
        }
    }
    
    createPlaceholderGame(gameId, container, icon, gameName) {
        // Create placeholder game interface
        container.innerHTML = `
            <div class="game-interface">
                <div class="game-header">
                    <h3>${icon} ${gameName}</h3>
                    <div class="game-balance">Balance: $<span id="game-balance">${this.currentBalance.toLocaleString()}</span></div>
                </div>
                
                <div class="game-content">
                    <div class="game-area">
                        <div class="coming-soon">
                            <div class="casino-icon" style="font-size: 4rem; margin-bottom: 1rem;">${icon}</div>
                            <h3>Game Coming Soon!</h3>
                            <p>This game is being developed with amazing graphics and animations.</p>
                            <div class="demo-controls" style="margin-top: 2rem;">
                                <button class="btn-primary" onclick="casinoApp.demoGameAction('bet')">
                                    <i class="fas fa-coins"></i> Place Bet ($10)
                                </button>
                                <button class="btn-secondary" onclick="casinoApp.demoGameAction('spin')">
                                    <i class="fas fa-play"></i> Play Demo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="game-controls">
                    <div class="bet-controls">
                        <label>Bet Amount:</label>
                        <select id="bet-amount">
                            <option value="10">$10</option>
                            <option value="25">$25</option>
                            <option value="50">$50</option>
                            <option value="100">$100</option>
                        </select>
                    </div>
                    <button class="btn-primary" onclick="casinoApp.placeBet('${gameId}')">
                        <i class="fas fa-play"></i> Start Game
                    </button>
                </div>
            </div>
        `;
    }

    demoGameAction(action) {
        const messages = {
            'bet': 'Bet placed! Good luck! 🍀',
            'spin': 'Spinning... You won $50! 🎉'
        };

        if (action === 'spin') {
            this.currentBalance += 50;
            this.currentUser.total_winnings += 50;
            this.updateUI();
        } else if (action === 'bet') {
            this.currentBalance -= 10;
            this.updateUI();
        }

        this.showNotification(messages[action], 'success');
    }

    placeBet(gameId) {
        const betAmount = parseInt(document.getElementById('bet-amount').value);
        
        if (this.currentBalance < betAmount) {
            this.showNotification('Insufficient balance!', 'error');
            return;
        }

        this.currentBalance -= betAmount;
        this.updateUI();
        
        // Simulate game result
        const win = Math.random() > 0.5;
        const winAmount = win ? betAmount * 2 : 0;
        
        setTimeout(() => {
            if (win) {
                this.currentBalance += winAmount;
                this.currentUser.total_winnings += winAmount - betAmount;
                this.showNotification(`You won $${winAmount}! 🎉`, 'success');
            } else {
                this.showNotification('Better luck next time! 💔', 'info');
            }
            this.updateUI();
        }, 1500);
    }

    closeGame() {
        const gameModal = document.getElementById('game-modal');
        if (gameModal) {
            gameModal.classList.add('hidden');
        }
    }

    closeAllGames() {
        this.gameInstances.clear();
        this.closeGame();
    }

    // ========================================
    // MODAL MANAGEMENT
    // ========================================

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    // ========================================
    // NOTIFICATIONS
    // ========================================

    showNotification(message, type = 'info', duration = 3000) {
        const notification = {
            id: Date.now(),
            message: message,
            type: type,
            timestamp: new Date(),
            read: false
        };

        this.notifications.unshift(notification);
        this.updateNotificationBadge();
        
        // Create notification element
        this.displayNotification(notification, duration);
    }

    displayNotification(notification, duration) {
        const container = document.body;
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification ${notification.type} notification-enter`;
        notificationEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            border-left: 4px solid var(--primary-gold);
            box-shadow: var(--shadow-card);
            z-index: 10001;
            max-width: 300px;
            font-weight: 600;
        `;

        if (notification.type === 'error') {
            notificationEl.style.borderLeftColor = 'var(--primary-red)';
        } else if (notification.type === 'success') {
            notificationEl.style.borderLeftColor = 'var(--accent-green)';
        }

        notificationEl.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                <span>${notification.message}</span>
            </div>
        `;

        container.appendChild(notificationEl);

        // Auto remove
        setTimeout(() => {
            notificationEl.classList.add('notification-exit');
            setTimeout(() => {
                if (container.contains(notificationEl)) {
                    container.removeChild(notificationEl);
                }
            }, 300);
        }, duration);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    showNotifications() {
        // Mark all as read
        this.notifications.forEach(n => n.read = true);
        this.updateNotificationBadge();
        
        console.log('📢 Showing notifications panel');
        this.showNotification('Notifications panel coming soon!', 'info');
    }

    // ========================================
    // SETTINGS & UTILITIES
    // ========================================

    showSettings() {
        console.log('⚙️ Opening settings');
        this.showNotification('Settings panel coming soon!', 'info');
    }

    loadAchievements() {
        console.log('🏆 Loading achievements');
    }

    loadVIPInfo() {
        console.log('💎 Loading VIP information');
    }

    loadLeaderboard() {
        console.log('🏅 Loading leaderboard');
    }

    loadProfile() {
        console.log('👤 Loading player profile');
    }

    updateGameStats() {
        // Update any game-related statistics
    }
}

// ========================================
// INITIALIZE APPLICATION
// ========================================

// Global casino app instance
let casinoApp;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    casinoApp = new CasinoApp();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CasinoApp;
}