-- Web Casino Database Schema
-- SQLite database for the ultimate casino experience

-- Players table - core player information
CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(10,2) DEFAULT 1000.00,
    total_winnings DECIMAL(12,2) DEFAULT 0.00,
    total_losses DECIMAL(12,2) DEFAULT 0.00,
    games_played INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT 1
);

-- VIP System table
CREATE TABLE IF NOT EXISTS vip_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    current_tier INTEGER DEFAULT 0,
    lifetime_wagered DECIMAL(15,2) DEFAULT 0.00,
    lifetime_cashback DECIMAL(10,2) DEFAULT 0.00,
    monthly_free_spins INTEGER DEFAULT 0,
    last_cashback_date DATE,
    last_monthly_reset VARCHAR(7), -- YYYY-MM format
    total_vip_rewards DECIMAL(10,2) DEFAULT 0.00,
    tier_upgrade_rewards TEXT, -- JSON array of claimed tier rewards
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Achievements system
CREATE TABLE IF NOT EXISTS player_achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    achievement_key VARCHAR(50) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reward_claimed BOOLEAN DEFAULT 0,
    reward_amount DECIMAL(8,2) DEFAULT 0.00,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    UNIQUE(player_id, achievement_key)
);

-- Achievement progress tracking
CREATE TABLE IF NOT EXISTS achievement_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    total_games_played INTEGER DEFAULT 0,
    total_wins INTEGER DEFAULT 0,
    total_losses INTEGER DEFAULT 0,
    current_win_streak INTEGER DEFAULT 0,
    best_win_streak INTEGER DEFAULT 0,
    total_wagered DECIMAL(15,2) DEFAULT 0.00,
    total_won DECIMAL(15,2) DEFAULT 0.00,
    highest_balance DECIMAL(12,2) DEFAULT 0.00,
    times_went_broke INTEGER DEFAULT 0,
    session_losses DECIMAL(10,2) DEFAULT 0.00,
    play_time_minutes INTEGER DEFAULT 0,
    -- Game-specific stats
    poker_wins INTEGER DEFAULT 0,
    baccarat_banker_wins INTEGER DEFAULT 0,
    crash_high_multipliers INTEGER DEFAULT 0,
    keno_big_hits INTEGER DEFAULT 0,
    jackpots_won INTEGER DEFAULT 0,
    daily_streak_best INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Game statistics per player per game
CREATE TABLE IF NOT EXISTS game_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    game_name VARCHAR(50) NOT NULL,
    games_played INTEGER DEFAULT 0,
    games_won INTEGER DEFAULT 0,
    games_lost INTEGER DEFAULT 0,
    total_wagered DECIMAL(12,2) DEFAULT 0.00,
    total_winnings DECIMAL(12,2) DEFAULT 0.00,
    biggest_win DECIMAL(10,2) DEFAULT 0.00,
    last_played TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    UNIQUE(player_id, game_name)
);

-- Daily bonus system
CREATE TABLE IF NOT EXISTS daily_bonuses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    last_daily_bonus DATE,
    streak_days INTEGER DEFAULT 0,
    total_bonuses_claimed INTEGER DEFAULT 0,
    total_bonus_earned DECIMAL(10,2) DEFAULT 0.00,
    last_hourly_spin TIMESTAMP,
    next_win_multiplier DECIMAL(3,2) DEFAULT 1.00,
    free_spins_remaining INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Game sessions for detailed tracking
CREATE TABLE IF NOT EXISTS game_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    game_name VARCHAR(50) NOT NULL,
    session_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_end TIMESTAMP,
    starting_balance DECIMAL(10,2),
    ending_balance DECIMAL(10,2),
    total_wagered DECIMAL(10,2) DEFAULT 0.00,
    net_result DECIMAL(10,2) DEFAULT 0.00,
    games_played INTEGER DEFAULT 0,
    games_won INTEGER DEFAULT 0,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Leaderboards and rankings
CREATE TABLE IF NOT EXISTS leaderboards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'balance', 'winnings', 'games_won', 'vip_tier', etc.
    value DECIMAL(12,2) NOT NULL,
    rank_position INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    UNIQUE(player_id, category)
);

-- Casino events and tournaments
CREATE TABLE IF NOT EXISTS casino_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name VARCHAR(100) NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'tournament', 'bonus', 'challenge'
    description TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    rewards TEXT, -- JSON object with reward structure
    participants INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Event participation
CREATE TABLE IF NOT EXISTS event_participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    player_id INTEGER NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    score DECIMAL(12,2) DEFAULT 0.00,
    rank_position INTEGER,
    reward_claimed BOOLEAN DEFAULT 0,
    FOREIGN KEY (event_id) REFERENCES casino_events(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    UNIQUE(event_id, player_id)
);

-- Transaction log for audit trail
CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    transaction_type VARCHAR(50) NOT NULL, -- 'bet', 'win', 'bonus', 'cashback', etc.
    amount DECIMAL(10,2) NOT NULL,
    balance_before DECIMAL(10,2) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    game_name VARCHAR(50),
    description TEXT,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_players_username ON players(username);
CREATE INDEX IF NOT EXISTS idx_players_last_login ON players(last_login);
CREATE INDEX IF NOT EXISTS idx_vip_status_player ON vip_status(player_id);
CREATE INDEX IF NOT EXISTS idx_achievements_player ON player_achievements(player_id);
CREATE INDEX IF NOT EXISTS idx_game_stats_player_game ON game_stats(player_id, game_name);
CREATE INDEX IF NOT EXISTS idx_daily_bonuses_player ON daily_bonuses(player_id);
CREATE INDEX IF NOT EXISTS idx_transactions_player_date ON transactions(player_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_leaderboards_category_value ON leaderboards(category, value DESC);

-- Insert VIP tier definitions (reference data)
CREATE TABLE IF NOT EXISTS vip_tiers (
    tier_level INTEGER PRIMARY KEY,
    tier_name VARCHAR(50) NOT NULL,
    required_wagered DECIMAL(12,2) NOT NULL,
    cashback_rate DECIMAL(4,3) NOT NULL, -- 0.010 = 1%
    bonus_multiplier DECIMAL(3,2) NOT NULL,
    free_spins_monthly INTEGER DEFAULT 0,
    has_exclusive_games BOOLEAN DEFAULT 0,
    has_personal_manager BOOLEAN DEFAULT 0,
    has_priority_support BOOLEAN DEFAULT 0,
    upgrade_reward DECIMAL(8,2) DEFAULT 0.00,
    tier_color VARCHAR(10) DEFAULT '#FFFFFF'
);

-- Insert VIP tier data
INSERT OR REPLACE INTO vip_tiers VALUES
(0, 'New Player', 0, 0.000, 1.00, 0, 0, 0, 0, 0, '#FFFFFF'),
(1, 'Bronze', 1000, 0.010, 1.10, 10, 0, 0, 0, 50, '#CD7F32'),
(2, 'Silver', 5000, 0.020, 1.20, 25, 0, 0, 1, 100, '#C0C0C0'),
(3, 'Gold', 15000, 0.030, 1.30, 50, 0, 0, 1, 250, '#FFD700'),
(4, 'Platinum', 50000, 0.040, 1.40, 100, 1, 0, 1, 500, '#E5E4E2'),
(5, 'Diamond', 100000, 0.050, 1.50, 200, 1, 1, 1, 1000, '#B9F2FF'),
(6, 'VIP Elite', 250000, 0.070, 1.75, 500, 1, 1, 1, 2500, '#9966CC'),
(7, 'Royal', 500000, 0.100, 2.00, 1000, 1, 1, 1, 5000, '#800080');

-- Insert achievement definitions
CREATE TABLE IF NOT EXISTS achievements (
    achievement_key VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    reward_amount DECIMAL(8,2) DEFAULT 0.00,
    is_hidden BOOLEAN DEFAULT 0,
    icon VARCHAR(10) DEFAULT '🏆'
);

INSERT OR REPLACE INTO achievements VALUES
('first_win', '🎉 First Victory', 'Win your first game', 'Milestone', 100.00, 0, '🎉'),
('high_roller', '💎 High Roller', 'Have $10,000 or more', 'Wealth', 500.00, 0, '💎'),
('millionaire', '🏆 Millionaire', 'Reach $100,000', 'Wealth', 2000.00, 0, '🏆'),
('broke_but_back', '🔄 Phoenix Rising', 'Go broke and then earn back $1,000', 'Resilience', 300.00, 0, '🔄'),
('poker_pro', '🃏 Poker Pro', 'Win 10 poker hands', 'Games', 200.00, 0, '🃏'),
('royal_flush', '👑 Royal Blood', 'Get a Royal Flush in poker', 'Epic', 1000.00, 0, '👑'),
('baccarat_banker', '🏛️ Baccarat Banker', 'Win 5 banker bets in Baccarat', 'Games', 150.00, 0, '🏛️'),
('crash_survivor', '🚀 Crash Survivor', 'Cash out at 10x+ multiplier in Crash', 'Games', 300.00, 0, '🚀'),
('lucky_keno', '🎰 Keno King', 'Hit 8+ numbers in Keno', 'Luck', 400.00, 0, '🎰'),
('winning_streak', '🔥 Hot Streak', 'Win 5 games in a row', 'Streaks', 250.00, 0, '🔥'),
('daily_devotee', '📅 Daily Devotee', 'Claim daily bonus 7 days in a row', 'Dedication', 300.00, 0, '📅'),
('gambler_legend', '⭐ Gambling Legend', 'Play 100 total games', 'Dedication', 500.00, 0, '⭐'),
('all_games', '🎮 Game Master', 'Play every game in the casino', 'Completion', 800.00, 0, '🎮'),
('big_spender', '💸 Big Spender', 'Spend $50,000 total on bets', 'High Stakes', 1000.00, 0, '💸'),
('jackpot_hunter', '🎆 Jackpot Hunter', 'Win 3 jackpots or bonus rounds', 'Luck', 600.00, 0, '🎆'),
('secret_whale', '🐋 Secret Whale', 'Reach $1,000,000', 'Hidden', 10000.00, 1, '🐋'),
('disaster_master', '💀 Disaster Master', 'Lose $10,000 in a single session', 'Hidden', 500.00, 1, '💀'),
('time_traveler', '⏰ Time Traveler', 'Play for 24 hours total', 'Hidden', 1200.00, 1, '⏰');

-- Create views for easy querying
CREATE VIEW IF NOT EXISTS player_summary AS
SELECT 
    p.id,
    p.username,
    p.balance,
    p.total_winnings,
    p.total_losses,
    p.games_played,
    p.last_login,
    v.current_tier,
    vt.tier_name,
    vt.tier_color,
    v.lifetime_wagered,
    COUNT(pa.id) as achievements_unlocked,
    SUM(pa.reward_amount) as achievement_rewards
FROM players p
LEFT JOIN vip_status v ON p.id = v.player_id
LEFT JOIN vip_tiers vt ON v.current_tier = vt.tier_level
LEFT JOIN player_achievements pa ON p.id = pa.player_id AND pa.reward_claimed = 1
GROUP BY p.id, p.username, p.balance, p.total_winnings, p.total_losses, 
         p.games_played, p.last_login, v.current_tier, vt.tier_name, 
         vt.tier_color, v.lifetime_wagered;

-- Triggers for automatic updates
CREATE TRIGGER IF NOT EXISTS update_vip_status_timestamp
AFTER UPDATE ON vip_status
FOR EACH ROW
BEGIN
    UPDATE vip_status SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_achievement_progress_timestamp
AFTER UPDATE ON achievement_progress
FOR EACH ROW
BEGIN
    UPDATE achievement_progress SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;