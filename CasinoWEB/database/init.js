const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

/**
 * Database initialization and connection management
 */
class Database {
    constructor() {
        this.dbPath = path.join(__dirname, 'casino.db');
        this.db = null;
    }

    /**
     * Initialize the database connection and create tables
     */
    async initialize() {
        try {
            // Create database connection
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err.message);
                    throw err;
                } else {
                    console.log('✅ Connected to SQLite database');
                }
            });

            // Enable foreign keys
            await this.run('PRAGMA foreign_keys = ON');
            
            // Read and execute schema
            const schemaPath = path.join(__dirname, 'schema.sql');
            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            // Split by semicolon and execute each statement
            const statements = schema.split(';').filter(stmt => stmt.trim().length > 0);
            
            for (const statement of statements) {
                await this.run(statement + ';');
            }
            
            console.log('✅ Database schema initialized successfully');
            
            // Insert sample data for development
            await this.insertSampleData();
            
            return this.db;
        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            throw error;
        }
    }

    /**
     * Execute a SQL statement
     */
    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    console.error('SQL Error:', err.message);
                    console.error('SQL Statement:', sql);
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    }

    /**
     * Get single row from database
     */
    get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    console.error('SQL Error:', err.message);
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    /**
     * Get all rows from database
     */
    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    console.error('SQL Error:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    /**
     * Insert sample data for development and testing
     */
    async insertSampleData() {
        try {
            // Check if we already have sample data
            const existingPlayer = await this.get('SELECT COUNT(*) as count FROM players');
            
            if (existingPlayer.count > 0) {
                console.log('📊 Sample data already exists, skipping insertion');
                return;
            }

            console.log('📊 Inserting sample data...');

            // Create sample players
            const samplePlayers = [
                {
                    username: 'demo_player',
                    email: 'demo@casino.com',
                    password_hash: '$2b$10$demo.hash.for.testing.purposes.only', // In real app, use proper hashing
                    balance: 1000.00
                },
                {
                    username: 'high_roller',
                    email: 'vip@casino.com', 
                    password_hash: '$2b$10$demo.hash.for.testing.purposes.only',
                    balance: 25000.00
                },
                {
                    username: 'lucky_winner',
                    email: 'lucky@casino.com',
                    password_hash: '$2b$10$demo.hash.for.testing.purposes.only', 
                    balance: 5000.00
                }
            ];

            // Insert sample players
            for (const player of samplePlayers) {
                const result = await this.run(`
                    INSERT INTO players (username, email, password_hash, balance)
                    VALUES (?, ?, ?, ?)
                `, [player.username, player.email, player.password_hash, player.balance]);

                const playerId = result.id;

                // Initialize VIP status for each player
                await this.run(`
                    INSERT INTO vip_status (player_id, current_tier, lifetime_wagered)
                    VALUES (?, ?, ?)
                `, [playerId, 0, 0]);

                // Initialize achievement progress
                await this.run(`
                    INSERT INTO achievement_progress (player_id)
                    VALUES (?)
                `, [playerId]);

                // Initialize daily bonuses
                await this.run(`
                    INSERT INTO daily_bonuses (player_id)
                    VALUES (?)
                `, [playerId]);

                // Add some sample game stats for demonstration
                const gameNames = ['blackjack', 'slots', 'poker', 'roulette', 'crash'];
                for (const gameName of gameNames) {
                    await this.run(`
                        INSERT INTO game_stats (player_id, game_name, games_played, games_won, games_lost, total_wagered, total_winnings)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `, [
                        playerId, 
                        gameName, 
                        Math.floor(Math.random() * 50), // Random games played
                        Math.floor(Math.random() * 25), // Random wins
                        Math.floor(Math.random() * 25), // Random losses
                        Math.random() * 1000,          // Random wagered amount
                        Math.random() * 500            // Random winnings
                    ]);
                }
            }

            // Give high roller player some achievements
            const highRollerPlayer = await this.get('SELECT id FROM players WHERE username = ?', ['high_roller']);
            if (highRollerPlayer) {
                await this.run(`
                    INSERT INTO player_achievements (player_id, achievement_key, reward_claimed, reward_amount)
                    VALUES (?, ?, 1, 100.00)
                `, [highRollerPlayer.id, 'first_win']);

                await this.run(`
                    INSERT INTO player_achievements (player_id, achievement_key, reward_claimed, reward_amount)
                    VALUES (?, ?, 1, 500.00)
                `, [highRollerPlayer.id, 'high_roller']);
            }

            // Create a sample casino event
            await this.run(`
                INSERT INTO casino_events (
                    event_name, event_type, description, 
                    start_date, end_date, rewards
                ) VALUES (?, ?, ?, ?, ?, ?)
            `, [
                'Welcome Tournament',
                'tournament',
                'New player tournament with amazing prizes!',
                new Date().toISOString(),
                new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
                JSON.stringify({
                    first: 1000,
                    second: 500,
                    third: 250,
                    participation: 50
                })
            ]);

            console.log('✅ Sample data inserted successfully');

        } catch (error) {
            console.error('❌ Error inserting sample data:', error);
            throw error;
        }
    }

    /**
     * Close database connection
     */
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('📦 Database connection closed');
                }
            });
        }
    }

    /**
     * Get database instance (singleton pattern)
     */
    getDatabase() {
        return this.db;
    }

    /**
     * Transaction wrapper
     */
    async transaction(callback) {
        try {
            await this.run('BEGIN TRANSACTION');
            const result = await callback(this);
            await this.run('COMMIT');
            return result;
        } catch (error) {
            await this.run('ROLLBACK');
            throw error;
        }
    }

    /**
     * Backup database
     */
    async backup() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(__dirname, `casino_backup_${timestamp}.db`);
        
        return new Promise((resolve, reject) => {
            const backup = this.db.backup(backupPath);
            backup.step(-1, (err) => {
                if (err) {
                    reject(err);
                } else {
                    backup.finish((err) => {
                        if (err) {
                            reject(err);
                        } else {
                            console.log(`✅ Database backed up to: ${backupPath}`);
                            resolve(backupPath);
                        }
                    });
                }
            });
        });
    }

    /**
     * Get database statistics
     */
    async getStats() {
        const stats = {};
        
        const tables = [
            'players', 'vip_status', 'player_achievements', 
            'game_stats', 'daily_bonuses', 'transactions'
        ];
        
        for (const table of tables) {
            const result = await this.get(`SELECT COUNT(*) as count FROM ${table}`);
            stats[table] = result.count;
        }
        
        return stats;
    }
}

// Export singleton instance
const database = new Database();

module.exports = {
    Database,
    db: database
};

// Initialize database if this file is run directly
if (require.main === module) {
    (async () => {
        try {
            await database.initialize();
            const stats = await database.getStats();
            console.log('📊 Database Statistics:', stats);
        } catch (error) {
            console.error('❌ Failed to initialize database:', error);
            process.exit(1);
        }
    })();
}