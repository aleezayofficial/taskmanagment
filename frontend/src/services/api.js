const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Get auth token from localStorage
const getToken = () => localStorage.getItem('token');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle 204 No Content responses (common for DELETE requests)
    if (response.status === 204) {
      return null;
    }

    // Check if response has content
    const contentType = response.headers.get("content-type");
    const isJSON = contentType && contentType.includes("application/json");
    
    // Get response text (can only be read once)
    const text = await response.text();
    
    // If no content and status is ok, return null
    if (!text && response.ok) {
      return null;
    }

    // Parse JSON if content-type indicates JSON
    let data;
    if (isJSON && text) {
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Invalid JSON response from server');
      }
    } else if (text && !isJSON) {
      // Non-JSON response with content
      if (!response.ok) {
        throw new Error(text || `HTTP ${response.status}: ${response.statusText}`);
      }
      return text;
    } else {
      // Empty response but not 204
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.detail || data?.message || text || `HTTP ${response.status}: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: async (userData) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  login: async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000); // 10 second timeout

    try {
      console.log('Attempting login to:', `${API_BASE_URL}/auth/login`);
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Read response as text first (can only read once)
      const responseText = await response.text();
      
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        // Try to parse as JSON for error details
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.detail || errorData.message || errorMessage;
        } catch (e) {
          // Not JSON, use text as error message
          errorMessage = responseText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      // Parse successful response as JSON
      try {
        const data = JSON.parse(responseText);
        return data;
      } catch (e) {
        throw new Error('Invalid JSON response from server');
      }
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        console.error('Login request timed out');
        throw new Error('Request timeout. Backend server may not be running. Please start the backend server at http://localhost:8000');
      }
      
      if (error.name === 'TypeError') {
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          console.error('Network error during login:', error);
          throw new Error('Cannot connect to backend server. Please make sure the backend is running at http://localhost:8000');
        }
      }
      
      // Re-throw other errors (including our custom Error messages)
      throw error;
    }
  },

  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  },
};

// Projects API
export const projectsAPI = {
  getAll: async () => {
    return apiRequest('/projects/');
  },

  getById: async (id) => {
    return apiRequest(`/projects/${id}`);
  },

  create: async (projectData) => {
    return apiRequest('/projects/', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  },

  update: async (id, projectData) => {
    return apiRequest(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
  },

  delete: async (id) => {
    return apiRequest(`/projects/${id}`, {
      method: 'DELETE',
    });
  },
};

// Tasks API
export const tasksAPI = {
  getByProject: async (projectId) => {
    return apiRequest(`/tasks/project/${projectId}`);
  },

  create: async (projectId, taskData) => {
    return apiRequest(`/tasks/project/${projectId}`, {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  update: async (taskId, taskData) => {
    return apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  },

  delete: async (taskId) => {
    return apiRequest(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};

