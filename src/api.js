const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const EXTERNAL_API_URL =
  process.env.REACT_APP_API_URL ||
  (isLocalhost ? 'https://quick-medics-be.vercel.app/api' : '/api');

export const WHATSAPP_NUMBER = '2348163943804';
export const PHONE_DISPLAY = '0816 394 3804';
export const STORE_ADDRESS = '2,3,4,5 Guide Plaza, Alaja Road, Megida-Ipaja, Lagos, Nigeria';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
};

export const fetchBanners = async () => {
  try {
    const response = await fetch(`${EXTERNAL_API_URL}/banners`);
    if (!response.ok) return [];
    const result = await response.json();
    return (result.data || []).filter((b) => b.isActive);
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const fetchHomeConfig = async () => {
  try {
    const response = await fetch(`${EXTERNAL_API_URL}/drugs/home-config`);
    if (!response.ok) throw new Error('Failed to load home config');
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${EXTERNAL_API_URL}/drugs/categories`);
    if (!response.ok) return [];
    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const fetchDrugsCatalog = async ({
  page = 1,
  limit = 20,
  search = '',
  category = '',
  featured = '',
  sortBy = 'name',
  sortOrder = 'asc',
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy,
    sortOrder,
  });
  if (search) params.set('search', search);
  if (category && category.toLowerCase() !== 'all') params.set('category', category);
  if (featured) params.set('featured', featured);

  const response = await fetch(`${EXTERNAL_API_URL}/drugs?${params.toString()}`);
  if (!response.ok) return { items: [], totalItems: 0, totalPages: 1, currentPage: 1 };
  const result = await response.json();
  return result.data || { items: [], totalItems: 0, totalPages: 1, currentPage: 1 };
};

export const fetchDrugDetail = async (id) => {
  const response = await fetch(`${EXTERNAL_API_URL}/drugs/${id}`);
  if (!response.ok) return null;
  const result = await response.json();
  return result.data || null;
};

export const fetchBundles = async () => {
  try {
    const response = await fetch(`${EXTERNAL_API_URL}/drugs/bundles?activeOnly=true`);
    if (!response.ok) return [];
    const result = await response.json();
    return result.data || [];
  } catch {
    return [];
  }
};

export const fetchBundleDetail = async (id) => {
  try {
    const response = await fetch(`${EXTERNAL_API_URL}/drugs/bundles/${id}`);
    if (!response.ok) return null;
    const result = await response.json();
    return result.data || null;
  } catch {
    return null;
  }
};

// --- ORDER TRACKING & REFILLS ---
export const trackOrderLookup = async ({ ref = '', email = '' }) => {
  const params = new URLSearchParams();
  if (ref) params.set('ref', ref);
  if (email) params.set('email', email);
  const response = await fetch(`${EXTERNAL_API_URL}/orders/track?${params.toString()}`);
  if (response.status === 404) {
    return { unsupported: true, orders: [] };
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Could not look up order');
  return { unsupported: false, orders: result.data || [] };
};

export const lookupRefillsApi = async (contact) => {
  const response = await fetch(`${EXTERNAL_API_URL}/orders/refills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contact }),
  });
  if (response.status === 404) {
    return { unsupported: true, orders: [], medications: [] };
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Could not look up refills');
  return { unsupported: false, ...(result.data || { orders: [], medications: [] }) };
};

// --- AUTH ---
export const loginUser = async (email, password) => {
  const response = await fetch(`${EXTERNAL_API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Login failed');
  }
  return await response.json();
};

export const googleLogin = async (credential) => {
  const response = await fetch(`${EXTERNAL_API_URL}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  if (!response.ok) throw new Error('Google Login failed');
  return await response.json();
};

export const requestPasswordReset = async (email) => {
  const response = await fetch(`${EXTERNAL_API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to send OTP');
  }
  return await response.json();
};

export const confirmPasswordReset = async (email, otp, newPassword) => {
  const response = await fetch(`${EXTERNAL_API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, newPassword }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to reset password');
  }
  return await response.json();
};

// --- PAYMENT & ORDERS ---
export const getPaystackKey = async () => {
  const response = await fetch(`${EXTERNAL_API_URL}/payment/config?t=${Date.now()}`);
  if (!response.ok) throw new Error('Failed to fetch payment config');
  const result = await response.json();
  return result.key;
};

export const verifyPayment = async (paymentData) => {
  const response = await fetch(`${EXTERNAL_API_URL}/payment/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Payment verification failed');
  }

  return await response.json();
};

export const fetchMyOrders = async () => {
  const url = `${EXTERNAL_API_URL}/orders/my-orders?t=${Date.now()}`;
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Failed to fetch orders');
  return await response.json();
};

// --- PROFILE ---
export const fetchProfile = async () => {
  const response = await fetch(`${EXTERNAL_API_URL}/profile`, { headers: getAuthHeaders() });
  if (!response.ok) throw new Error('Failed to fetch profile');
  const result = await response.json();
  return result.data;
};

export const updateProfile = async (profileData) => {
  const response = await fetch(`${EXTERNAL_API_URL}/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(profileData),
  });
  if (!response.ok) throw new Error('Failed to update profile');
  return await response.json();
};

export const changePassword = async (passwords) => {
  const response = await fetch(`${EXTERNAL_API_URL}/profile/password`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(passwords),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to change password');
  }
  return await response.json();
};

// --- TRAINING ---
export const submitTrainingApplication = async (formData) => {
  const response = await fetch(`${EXTERNAL_API_URL}/training/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  return await response.json();
};
