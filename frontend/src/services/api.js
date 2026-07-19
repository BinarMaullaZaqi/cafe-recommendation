import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('spk_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    if (res.data.success) {
      localStorage.setItem('spk_token', res.data.token);
      localStorage.setItem('spk_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  register: async (username, password) => {
    const res = await api.post('/auth/register', { username, password });
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('spk_token');
    localStorage.removeItem('spk_user');
  },
  getCurrentUser: () => {
    const userJson = localStorage.getItem('spk_user');
    return userJson ? JSON.parse(userJson) : null;
  }
};

export const cafeAPI = {
  getAll: async () => {
    const res = await api.get('/cafes');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/cafes', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/cafes/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/cafes/${id}`);
    return res.data;
  }
};

export const criteriaAPI = {
  getAll: async () => {
    const res = await api.get('/criteria');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/criteria', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/criteria/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/criteria/${id}`);
    return res.data;
  }
};

export const subCriteriaAPI = {
  create: async (data) => {
    const res = await api.post('/subcriteria', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/subcriteria/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/subcriteria/${id}`);
    return res.data;
  }
};

export const alternativeAPI = {
  getAll: async () => {
    const res = await api.get('/alternatives');
    return res.data;
  },
  save: async (cafeId, values) => {
    const res = await api.post('/alternatives', { cafeId, values });
    return res.data;
  }
};

export const spkAPI = {
  getRecommendations: async (customWeights = null, location = '') => {
    const res = await api.post('/spk/recommendations', { customWeights, location });
    return res.data;
  }
};
