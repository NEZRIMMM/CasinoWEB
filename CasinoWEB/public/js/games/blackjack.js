// ========================================
// BLACKJACK GAME ENGINE
// ========================================

class BlackjackGame {
    constructor(container, casinoApp) {
        this.container = container;
        this.casinoApp = casinoApp;
        this.gameState = 'waiting'; // waiting, dealing, playing, dealer, finished
        this.betAmount = 0;
        this.playerHand = [];
        this.dealerHand = [];
        this.deck = [];
        this.gameStats = {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            pushes: 0,
            blackjacks: 0
        };
        
        this.init();
    }

    // ========================================
    // INITIALIZATION
    // ========================================

    init() {
        this.createGameInterface();
        this.attachEventListeners();
        this.newGame();
    }

    createGameInterface() {
        this.container.innerHTML = `
            <div class="blackjack-game">
                <!-- Game Header -->
                <div class="game-header">
                    <div class="game-info">
                        <h3>🃏 Blackjack</h3>
                        <div class="balance">Balance: $<span id="bj-balance">${this.casinoApp.currentBalance.toLocaleString()}</span></div>
                    </div>
                    <div class="game-stats">
                        <div class="stat-item">
                            <span class="stat-label">Games:</span>
                            <span id="bj-games">${this.gameStats.gamesPlayed}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Wins:</span>
                            <span id="bj-wins">${this.gameStats.wins}</span>
                        </div>
                    </div>
                </div>

                <!-- Game Area -->
                <div class="game-area">
                    <!-- Dealer Section -->
                    <div class="dealer-section">
                        <div class="player-info">
                            <h4>Dealer</h4>
                            <div class="hand-value" id="dealer-value">0</div>
                        </div>
                        <div class="hand" id="dealer-hand"></div>
                    </div>

                    <!-- Game Messages -->
                    <div class="game-messages">
                        <div id="game-message" class="game-message">Place your bet to start!</div>
                    </div>

                    <!-- Player Section -->
                    <div class="player-section">
                        <div class="player-info">
                            <h4>Player</h4>
                            <div class="hand-value" id="player-value">0</div>
                        </div>
                        <div class="hand" id="player-hand"></div>
                    </div>
                </div>

                <!-- Game Controls -->
                <div class="game-controls">
                    <!-- Betting Section -->
                    <div class="betting-section" id="betting-section">
                        <div class="bet-chips">
                            <button class="chip-btn" data-amount="5">$5</button>
                            <button class="chip-btn" data-amount="10">$10</button>
                            <button class="chip-btn" data-amount="25">$25</button>
                            <button class="chip-btn" data-amount="50">$50</button>
                            <button class="chip-btn" data-amount="100">$100</button>
                        </div>
                        <div class="current-bet">
                            <span>Bet: $<span id="current-bet">0</span></span>
                        </div>
                        <button id="deal-btn" class="btn-primary" disabled>
                            <i class="fas fa-play"></i> Deal Cards
                        </button>
                    </div>

                    <!-- Playing Section -->
                    <div class="playing-section" id="playing-section" style="display: none;">
                        <button id="hit-btn" class="btn-primary">
                            <i class="fas fa-plus"></i> Hit
                        </button>
                        <button id="stand-btn" class="btn-secondary">
                            <i class="fas fa-hand-paper"></i> Stand
                        </button>
                        <button id="double-btn" class="btn-secondary">
                            <i class="fas fa-arrow-up"></i> Double Down
                        </button>
                        <button id="split-btn" class="btn-secondary" style="display: none;">
                            <i class="fas fa-clone"></i> Split
                        </button>
                    </div>

                    <!-- Results Section -->
                    <div class="results-section" id="results-section" style="display: none;">
                        <div class="result-message" id="result-message"></div>
                        <button id="new-game-btn" class="btn-primary">
                            <i class="fas fa-redo"></i> New Game
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Chip buttons
        document.querySelectorAll('.chip-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const amount = parseInt(e.target.getAttribute('data-amount'));
                this.placeBet(amount);
            });
        });

        // Game buttons
        document.getElementById('deal-btn').addEventListener('click', () => this.dealCards());
        document.getElementById('hit-btn').addEventListener('click', () => this.hit());
        document.getElementById('stand-btn').addEventListener('click', () => this.stand());
        document.getElementById('double-btn').addEventListener('click', () => this.doubleDown());
        document.getElementById('split-btn').addEventListener('click', () => this.split());
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
    }

    // ========================================
    // GAME LOGIC
    // ========================================

    newGame() {
        this.gameState = 'waiting';
        this.betAmount = 0;
        this.playerHand = [];
        this.dealerHand = [];
        this.createDeck();
        this.shuffleDeck();
        
        // Reset UI
        this.clearHands();
        this.updateDisplay();
        this.showSection('betting');
        this.setMessage('Place your bet to start!');
        
        document.getElementById('deal-btn').disabled = true;
        document.getElementById('current-bet').textContent = '0';
    }

    createDeck() {
        this.deck = [];
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        suits.forEach(suit => {
            ranks.forEach(rank => {
                this.deck.push({
                    suit: suit,
                    rank: rank,
                    value: this.getCardValue(rank)
                });
            });
        });
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    getCardValue(rank) {
        if (rank === 'A') return 11;
        if (['K', 'Q', 'J'].includes(rank)) return 10;
        return parseInt(rank);
    }

    dealCard() {
        return this.deck.pop();
    }

    calculateHandValue(hand) {
        let value = 0;
        let aces = 0;
        
        hand.forEach(card => {
            if (card.rank === 'A') {
                aces++;
            }
            value += card.value;
        });
        
        // Adjust for aces
        while (value > 21 && aces > 0) {
            value -= 10;
            aces--;
        }
        
        return value;
    }

    // ========================================
    // BETTING
    // ========================================

    placeBet(amount) {
        if (this.gameState !== 'waiting') return;
        
        if (amount > this.casinoApp.currentBalance) {
            this.casinoApp.showNotification('Insufficient balance!', 'error');
            return;
        }

        this.betAmount = amount;
        this.casinoApp.currentBalance -= amount;
        this.casinoApp.updateUI();
        
        document.getElementById('current-bet').textContent = amount;
        document.getElementById('bj-balance').textContent = this.casinoApp.currentBalance.toLocaleString();
        document.getElementById('deal-btn').disabled = false;
        
        this.setMessage(`Bet placed: $${amount}. Click Deal Cards to start!`);
    }

    // ========================================
    // GAME ACTIONS
    // ========================================

    async dealCards() {
        if (this.gameState !== 'waiting') return;
        
        this.gameState = 'dealing';
        this.showSection('playing');
        this.setMessage('Dealing cards...');
        
        // Deal initial cards with animation
        await this.dealCardToPlayer();
        await this.delay(500);
        await this.dealCardToDealer(true); // Hidden card
        await this.delay(500);
        await this.dealCardToPlayer();
        await this.delay(500);
        await this.dealCardToDealer();
        
        this.gameState = 'playing';
        this.checkForBlackjack();
    }

    async dealCardToPlayer() {
        const card = this.dealCard();
        this.playerHand.push(card);
        this.renderCard(card, 'player-hand', true);
        this.updateHandValue('player');
    }

    async dealCardToDealer(hidden = false) {
        const card = this.dealCard();
        this.dealerHand.push(card);
        this.renderCard(card, 'dealer-hand', !hidden);
        if (!hidden) {
            this.updateHandValue('dealer');
        }
    }

    hit() {
        if (this.gameState !== 'playing') return;
        
        this.dealCardToPlayer();
        const playerValue = this.calculateHandValue(this.playerHand);
        
        if (playerValue > 21) {
            this.bust();
        } else if (playerValue === 21) {
            this.stand();
        } else {
            this.setMessage(`Your total: ${playerValue}. Hit or Stand?`);
        }
    }

    async stand() {
        if (this.gameState !== 'playing') return;
        
        this.gameState = 'dealer';
        this.setMessage('Dealer\'s turn...');
        
        // Reveal hidden card
        const dealerCards = document.getElementById('dealer-hand');
        const hiddenCard = dealerCards.querySelector('.card.hidden');
        if (hiddenCard) {
            hiddenCard.classList.remove('hidden');
            hiddenCard.classList.add('card-revealing');
        }
        
        this.updateHandValue('dealer');
        
        // Dealer draws
        await this.delay(1000);
        await this.dealerPlay();
    }

    async dealerPlay() {
        let dealerValue = this.calculateHandValue(this.dealerHand);
        
        while (dealerValue < 17) {
            await this.delay(1000);
            await this.dealCardToDealer();
            dealerValue = this.calculateHandValue(this.dealerHand);
        }
        
        await this.delay(1000);
        this.determineWinner();
    }

    doubleDown() {
        if (this.gameState !== 'playing' || this.playerHand.length !== 2) return;
        if (this.betAmount > this.casinoApp.currentBalance) {
            this.casinoApp.showNotification('Insufficient balance to double down!', 'error');
            return;
        }
        
        // Double the bet
        this.casinoApp.currentBalance -= this.betAmount;
        this.betAmount *= 2;
        this.casinoApp.updateUI();
        
        document.getElementById('current-bet').textContent = this.betAmount;
        document.getElementById('bj-balance').textContent = this.casinoApp.currentBalance.toLocaleString();
        
        // Deal one card and stand
        this.dealCardToPlayer();
        
        const playerValue = this.calculateHandValue(this.playerHand);
        if (playerValue > 21) {
            this.bust();
        } else {
            this.stand();
        }
    }

    split() {
        // Split logic (simplified for demo)
        this.casinoApp.showNotification('Split functionality coming soon!', 'info');
    }

    // ========================================
    // GAME OUTCOMES
    // ========================================

    checkForBlackjack() {
        const playerValue = this.calculateHandValue(this.playerHand);
        const dealerValue = this.calculateHandValue(this.dealerHand);
        
        if (playerValue === 21) {
            if (dealerValue === 21) {
                this.push();
            } else {
                this.blackjack();
            }
        } else {
            this.setMessage(`Your total: ${playerValue}. Hit or Stand?`);
        }
    }

    bust() {
        this.gameState = 'finished';
        this.gameStats.gamesPlayed++;
        this.gameStats.losses++;
        
        this.setMessage('Bust! You lose.', 'error');
        this.showSection('results');
        document.getElementById('result-message').innerHTML = `
            <div class="result-loss">
                <i class="fas fa-times-circle"></i>
                <span>You Busted!</span>
                <div class="amount">-$${this.betAmount}</div>
            </div>
        `;
        
        this.updateStats();
    }

    blackjack() {
        this.gameState = 'finished';
        this.gameStats.gamesPlayed++;
        this.gameStats.wins++;
        this.gameStats.blackjacks++;
        
        const winAmount = Math.floor(this.betAmount * 2.5); // 3:2 payout
        this.casinoApp.currentBalance += winAmount;
        this.casinoApp.currentUser.total_winnings += winAmount - this.betAmount;
        this.casinoApp.updateUI();
        
        this.setMessage('Blackjack! You win!', 'success');
        this.showSection('results');
        document.getElementById('result-message').innerHTML = `
            <div class="result-win">
                <i class="fas fa-star"></i>
                <span>Blackjack!</span>
                <div class="amount">+$${winAmount}</div>
            </div>
        `;
        
        this.updateStats();
        this.casinoApp.showNotification(`Blackjack! You won $${winAmount}! 🃏`, 'success');
    }

    determineWinner() {
        this.gameState = 'finished';
        this.gameStats.gamesPlayed++;
        
        const playerValue = this.calculateHandValue(this.playerHand);
        const dealerValue = this.calculateHandValue(this.dealerHand);
        
        let result, message, winAmount = 0;
        
        if (dealerValue > 21) {
            // Dealer bust
            result = 'win';
            message = 'Dealer busts! You win!';
            winAmount = this.betAmount * 2;
            this.gameStats.wins++;
        } else if (playerValue > dealerValue) {
            result = 'win';
            message = 'You win!';
            winAmount = this.betAmount * 2;
            this.gameStats.wins++;
        } else if (playerValue < dealerValue) {
            result = 'lose';
            message = 'Dealer wins!';
            this.gameStats.losses++;
        } else {
            result = 'push';
            message = 'Push! It\'s a tie.';
            winAmount = this.betAmount; // Return bet
            this.gameStats.pushes++;
        }
        
        if (winAmount > 0) {
            this.casinoApp.currentBalance += winAmount;
            if (result === 'win') {
                this.casinoApp.currentUser.total_winnings += winAmount - this.betAmount;
            }
            this.casinoApp.updateUI();
        }
        
        this.setMessage(message, result === 'win' ? 'success' : result === 'lose' ? 'error' : 'info');
        this.showSection('results');
        
        const resultClass = result === 'win' ? 'result-win' : result === 'lose' ? 'result-loss' : 'result-push';
        const resultIcon = result === 'win' ? 'check-circle' : result === 'lose' ? 'times-circle' : 'minus-circle';
        const resultText = result === 'win' ? 'You Win!' : result === 'lose' ? 'You Lose!' : 'Push!';
        const amountText = result === 'win' ? `+$${winAmount}` : result === 'lose' ? `-$${this.betAmount}` : '$0';
        
        document.getElementById('result-message').innerHTML = `
            <div class="${resultClass}">
                <i class="fas fa-${resultIcon}"></i>
                <span>${resultText}</span>
                <div class="amount">${amountText}</div>
                <div class="final-scores">
                    <div>Player: ${playerValue}</div>
                    <div>Dealer: ${dealerValue}</div>
                </div>
            </div>
        `;
        
        this.updateStats();
        
        if (result === 'win' && winAmount > 0) {
            this.casinoApp.showNotification(`You won $${winAmount}! 🎉`, 'success');
        }
    }

    push() {
        this.gameState = 'finished';
        this.gameStats.gamesPlayed++;
        this.gameStats.pushes++;
        
        this.casinoApp.currentBalance += this.betAmount; // Return bet
        this.casinoApp.updateUI();
        
        this.setMessage('Push! It\'s a tie.', 'info');
        this.showSection('results');
        document.getElementById('result-message').innerHTML = `
            <div class="result-push">
                <i class="fas fa-minus-circle"></i>
                <span>Push!</span>
                <div class="amount">$0</div>
            </div>
        `;
        
        this.updateStats();
    }

    // ========================================
    // UI HELPERS
    // ========================================

    renderCard(card, containerId, faceUp = true) {
        const container = document.getElementById(containerId);
        const cardEl = document.createElement('div');
        
        cardEl.className = `card ${faceUp ? '' : 'hidden'} card-dealing`;
        
        if (faceUp) {
            const suitSymbols = {
                'hearts': '♥',
                'diamonds': '♦',
                'clubs': '♣',
                'spades': '♠'
            };
            
            const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
            
            cardEl.innerHTML = `
                <div class="card-inner ${isRed ? 'red' : 'black'}">
                    <div class="card-corner top-left">
                        <div class="card-rank">${card.rank}</div>
                        <div class="card-suit">${suitSymbols[card.suit]}</div>
                    </div>
                    <div class="card-center">
                        <div class="card-suit-large">${suitSymbols[card.suit]}</div>
                    </div>
                    <div class="card-corner bottom-right">
                        <div class="card-rank">${card.rank}</div>
                        <div class="card-suit">${suitSymbols[card.suit]}</div>
                    </div>
                </div>
            `;
        } else {
            cardEl.innerHTML = `
                <div class="card-back">
                    <div class="card-pattern">🎰</div>
                </div>
            `;
        }
        
        container.appendChild(cardEl);
        
        // Trigger animation
        setTimeout(() => {
            cardEl.classList.remove('card-dealing');
        }, 100);
    }

    clearHands() {
        document.getElementById('player-hand').innerHTML = '';
        document.getElementById('dealer-hand').innerHTML = '';
        document.getElementById('player-value').textContent = '0';
        document.getElementById('dealer-value').textContent = '0';
    }

    updateHandValue(player) {
        const hand = player === 'player' ? this.playerHand : this.dealerHand;
        const value = this.calculateHandValue(hand);
        const element = document.getElementById(`${player}-value`);
        
        element.textContent = value;
        
        // Add visual feedback for good/bad hands
        element.className = 'hand-value';
        if (value > 21) {
            element.classList.add('bust');
        } else if (value === 21) {
            element.classList.add('twenty-one');
        }
    }

    setMessage(message, type = 'info') {
        const messageEl = document.getElementById('game-message');
        messageEl.textContent = message;
        messageEl.className = `game-message ${type}`;
    }

    showSection(section) {
        ['betting', 'playing', 'results'].forEach(s => {
            document.getElementById(`${s}-section`).style.display = 'none';
        });
        document.getElementById(`${section}-section`).style.display = 'block';
    }

    updateStats() {
        document.getElementById('bj-games').textContent = this.gameStats.gamesPlayed;
        document.getElementById('bj-wins').textContent = this.gameStats.wins;
    }

    updateDisplay() {
        document.getElementById('bj-balance').textContent = this.casinoApp.currentBalance.toLocaleString();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlackjackGame;
}