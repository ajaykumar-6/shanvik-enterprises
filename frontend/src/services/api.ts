import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add Authorization token
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle unauthorized access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    if (res.data.token) {
      localStorage.setItem("token", res.data.token);
    }
    return res.data;
  },
  registerFirstAdmin: async (email, password, username) => {
    const res = await api.post("/auth/register", { email, password, username });
    if (res.data.token) {
      localStorage.setItem("token", res.data.token);
    }
    return res.data;
  },
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      localStorage.removeItem("token");
    }
  },
  getProfile: async () => {
    const res = await api.get("/auth/profile");
    return res.data;
  },
  checkSetupStatus: async () => {
    const res = await api.get("/auth/setup-status");
    return res.data;
  },
};

export const productAPI = {
  getProducts: async (params?: { featured?: boolean; limit?: number; category_id?: string }) => {
    const res = await api.get("/products", { params });
    return res.data;
  },
  getProductById: async (id: string) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
  createProduct: async (data: any) => {
    const res = await api.post("/products", data);
    return res.data;
  },
  updateProduct: async (id: string, data: any) => {
    const res = await api.put(`/products/${id}`, data);
    return res.data;
  },
  deleteProduct: async (id: string) => {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await api.post("/products/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data; // returns { url: "..." }
  },
};

export const categoryAPI = {
  getCategories: async () => {
    const res = await api.get("/categories");
    return res.data;
  },
  getCategoryById: async (id: string) => {
    const res = await api.get(`/categories/${id}`);
    return res.data;
  },
  createCategory: async (data: any) => {
    const res = await api.post("/categories", data);
    return res.data;
  },
  updateCategory: async (id: string, data: any) => {
    const res = await api.put(`/categories/${id}`, data);
    return res.data;
  },
  deleteCategory: async (id: string) => {
    const res = await api.delete(`/categories/${id}`);
    return res.data;
  },
};

export const offerAPI = {
  getOffers: async () => {
    const res = await api.get("/offers");
    return res.data;
  },
  createOffer: async (data: any) => {
    const res = await api.post("/offers", data);
    return res.data;
  },
  updateOffer: async (id: string, data: any) => {
    const res = await api.put(`/offers/${id}`, data);
    return res.data;
  },
  deleteOffer: async (id: string) => {
    const res = await api.delete(`/offers/${id}`);
    return res.data;
  },
};

export const settingsAPI = {
  getSettings: async () => {
    const res = await api.get("/settings");
    return res.data;
  },
  updateSettings: async (data: any) => {
    const res = await api.put("/settings", data);
    return res.data;
  },
};

export const inquiryAPI = {
  createInquiry: async (data: {
    name: string;
    phone: string;
    email?: string;
    product?: string;
    message: string;
  }) => {
    const res = await api.post("/inquiries", data);
    return res.data;
  },
  getInquiries: async () => {
    const res = await api.get("/inquiries");
    return res.data;
  },
};

export default api;
