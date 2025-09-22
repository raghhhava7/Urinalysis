import { Client } from 'pg';

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_5JhZb8FiLywg@ep-mute-mud-abb4aq6c-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
});

let isConnected = false;

export const connectDB = async () => {
  if (!isConnected) {
    try {
      await client.connect();
      isConnected = true;
      console.log('Connected to NeonDB');
      
      // Create users table if it doesn't exist
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Create test_results table if it doesn't exist
      await client.query(`
        CREATE TABLE IF NOT EXISTS test_results (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id),
          test_type VARCHAR(50) NOT NULL,
          result VARCHAR(100) NOT NULL,
          confidence DECIMAL(5,2),
          test_data JSONB,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
    } catch (error) {
      console.error('Database connection error:', error);
      throw error;
    }
  }
  return client;
};

export const getDB = () => {
  if (!isConnected) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return client;
};

export default client;
