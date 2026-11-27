import axios from 'axios';

export const usersApi = axios.create({
  baseURL: '/api/users-service',
  timeout: 5000,
});
