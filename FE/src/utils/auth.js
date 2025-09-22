// Authentication utilities for frontend
// Handles API calls to backend authentication endpoints

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const authAPI = {
  async register(email, password, fullName) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }

      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async verifyToken(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/verify`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || 'Token verification failed');
      }

      return data;
    } catch (error) {
      console.error('Token verification error:', error);
      throw error;
    }
  },

  async getTestHistory(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/history`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch history');
      }

      return data;
    } catch (error) {
      console.error('Get history error:', error);
      throw error;
    }
  },
};

// Token management utilities
export const tokenUtils = {
  getToken() {
    return localStorage.getItem('auth_token');
  },

  setToken(token) {
    localStorage.setItem('auth_token', token);
  },

  removeToken() {
    localStorage.removeItem('auth_token');
  },

  isTokenExpired(token) {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  },
};

// Legacy function exports for compatibility with AuthContext
export const createUser = async (name, email, password) => {
  try {
    const result = await authAPI.register(email, password, name);
    if (result.success && result.token) {
      tokenUtils.setToken(result.token);
      return { user: result.user, token: result.token };
    }
    throw new Error('Registration failed');
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (email, password) => {
  try {
    const result = await authAPI.login(email, password);
    if (result.success && result.token) {
      tokenUtils.setToken(result.token);
      return { user: result.user, token: result.token };
    }
    throw new Error('Login failed');
  } catch (error) {
    throw error;
  }
};

export const getUserFromToken = async (token) => {
  try {
    if (!token) {
      console.log('No token provided');
      return null;
    }
    
    if (tokenUtils.isTokenExpired(token)) {
      console.log('Token is expired');
      tokenUtils.removeToken();
      return null;
    }
    
    console.log('Verifying token with backend...');
    const result = await authAPI.verifyToken(token);
    console.log('Token verification result:', result);
    
    if (result.success && result.user) {
      console.log('Token valid, user data:', result.user);
      return result.user;
    }
    
    console.log('Token verification failed');
    return null;
  } catch (error) {
    console.error('Get user from token error:', error);
    tokenUtils.removeToken();
    return null;
  }
};
