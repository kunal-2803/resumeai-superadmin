// API base URL - adjust this based on your backend configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  success: boolean;
  token?: string;
  admin?: {
    id: string;
    email: string;
    createdAt: string;
  };
  error?: string;
}

/**
 * Admin login
 * @param credentials - Admin email and password
 * @returns Login response with token and admin data
 */
export const adminLogin = async (credentials: AdminLoginRequest): Promise<AdminLoginResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
      };
    }

    // Store token in localStorage if login is successful
    if (data.token) {
      localStorage.setItem('adminToken', data.token);
    }

    return data;
  } catch (error) {
    console.error('Admin login error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

/**
 * Get stored admin token
 */
export const getAdminToken = (): string | null => {
  return localStorage.getItem('adminToken');
};

/**
 * Remove admin token (logout)
 */
export const removeAdminToken = (): void => {
  localStorage.removeItem('adminToken');
};

/**
 * Check if admin is authenticated
 */
export const isAdminAuthenticated = (): boolean => {
  return !!getAdminToken();
};

export interface MonthlyOpenAIUsage {
  totalTokens: number;
  totalCost: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalPaidUsers: number;
  totalRevenue: number;
  monthlyOpenAIUsage: MonthlyOpenAIUsage;
}

export interface DashboardStatsResponse {
  success: boolean;
  data?: DashboardStats;
  error?: string;
}

/**
 * Get dashboard statistics
 * @returns Dashboard statistics including total users, paid users, and revenue
 */
export const getDashboardStats = async (): Promise<DashboardStatsResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to fetch dashboard statistics',
      };
    }

    return data;
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export interface UserData {
  id: string;
  email: string;
  createdAt: string;
  planStatus: string;
  totalResumes: number;
  totalOpenAIUsage: number;
  totalOpenAICost: number;
}

export interface UsersResponse {
  success: boolean;
  data?: UserData[];
  error?: string;
}

/**
 * Get all users with their statistics
 * @returns List of all users with their stats
 */
export const getAllUsers = async (): Promise<UsersResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to fetch users',
      };
    }

    return data;
  } catch (error) {
    console.error('Get users error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export interface PlanOption {
  id: string;
  name: string;
  type: string;
  price: number;
}

export interface UserDetailData {
  id: string;
  email: string;
  createdAt: string;
  planStatus: string;
  currentPlanId: string | null;
  availablePlans: PlanOption[];
}

export interface UserDetailResponse {
  success: boolean;
  data?: UserDetailData;
  error?: string;
}

/**
 * Get user by ID with detailed information
 */
export const getUserById = async (userId: string): Promise<UserDetailResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to fetch user',
      };
    }

    return data;
  } catch (error) {
    console.error('Get user error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

/**
 * Update user's plan
 */
export const updateUserPlan = async (userId: string, planId: string): Promise<{ success: boolean; message?: string; error?: string }> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/plan`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ planId }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to update user plan',
      };
    }

    return data;
  } catch (error) {
    console.error('Update user plan error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

/**
 * Delete user
 */
export const deleteUser = async (userId: string): Promise<{ success: boolean; message?: string; error?: string }> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to delete user',
      };
    }

    return data;
  } catch (error) {
    console.error('Delete user error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export interface PlanFeatures {
  aiRewriteSuggestions: boolean;
  priorityProcessing: boolean;
  resumeVersions: boolean;
}

export interface PlanData {
  id: string;
  name: string;
  type: string;
  price: number;
  currency: string;
  maxResumes: number;
  maxATSChecks: number;
  features: PlanFeatures;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlansResponse {
  success: boolean;
  data?: PlanData[];
  error?: string;
}

export interface PlanResponse {
  success: boolean;
  data?: PlanData;
  message?: string;
  error?: string;
}

/**
 * Get all plans
 */
export const getAllPlans = async (): Promise<PlansResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/plans`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to fetch plans',
      };
    }

    return data;
  } catch (error) {
    console.error('Get plans error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export interface CreatePlanRequest {
  name: string;
  type: string;
  price: number;
  currency?: string;
  maxResumes: number;
  maxATSChecks: number;
  features?: PlanFeatures;
  isActive?: boolean;
}

/**
 * Create a new plan
 */
export const createPlan = async (planData: CreatePlanRequest): Promise<PlanResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(planData),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to create plan',
      };
    }

    return data;
  } catch (error) {
    console.error('Create plan error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export interface UpdatePlanRequest {
  name?: string;
  price?: number;
  currency?: string;
  maxResumes?: number;
  maxATSChecks?: number;
  features?: Partial<PlanFeatures>;
  isActive?: boolean;
}

/**
 * Update a plan
 */
export const updatePlan = async (planId: string, planData: UpdatePlanRequest): Promise<PlanResponse> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(planData),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to update plan',
      };
    }

    return data;
  } catch (error) {
    console.error('Update plan error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

/**
 * Delete a plan
 */
export const deletePlan = async (planId: string): Promise<{ success: boolean; message?: string; error?: string }> => {
  try {
    const token = getAdminToken();
    if (!token) {
      return {
        success: false,
        error: 'Not authenticated',
      };
    }

    const response = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to delete plan',
      };
    }

    return data;
  } catch (error) {
    console.error('Delete plan error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

