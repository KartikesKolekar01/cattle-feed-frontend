import { userAPI } from './api';

class AuthService {
  async login(email, password) {
    try {
      const response = await userAPI.login(email, password);
      if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Login failed';
    }
  }

  async register(userData) {
    try {
      const response = await userAPI.register(userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Registration failed';
    }
  }

  async changePassword(email, oldPassword, newPassword) {
    try {
      const response = await userAPI.changePassword(email, oldPassword, newPassword);
      return response.data;
    } catch (error) {
      throw error.response?.data || 'Password change failed';
    }
  }

  logout() {
    localStorage.removeItem('user');
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));
  }

  isAuthenticated() {
    return !!this.getCurrentUser();
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user?.role === 'ADMIN';
  }
}

export default new AuthService();