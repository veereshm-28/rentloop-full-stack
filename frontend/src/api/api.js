const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) {
    const err = new Error(data?.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

// auth
export const registerUser = (name, email, password, role) =>
  request('/auth/register', { method: 'POST', body: { name, email, password, role } });
export const loginUser = (email, password) =>
  request('/auth/login', { method: 'POST', body: { email, password } });
export const getMe = () => request('/auth/me');

// listings
export const getListings = (filters = {}) => {
  const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
  return request('/listings?' + new URLSearchParams(clean).toString());
};
export const getListing = (id) => request(`/listings/${id}`);
export const getMyListings = () => request('/listings/mine/all');
export const createListing = (data) => request('/listings', { method: 'POST', body: data });
export const deleteListing = (id) => request(`/listings/${id}`, { method: 'DELETE' });

// bookings
export const createBooking = (listingId, startDate, endDate) =>
  request('/bookings', { method: 'POST', body: { listingId, startDate, endDate } });
export const getMyBookings = () => request('/bookings/mine');
export const getOwnerBookings = () => request('/bookings/owner');
export const updateBookingStatus = (id, status) =>
  request(`/bookings/${id}/status`, { method: 'PATCH', body: { status } });

// profile
export const updateProfile = (name, phone) =>
  request('/auth/profile', { method: 'PUT', body: { name, phone } });
export const changePassword = (currentPassword, newPassword) =>
  request('/auth/password', { method: 'PUT', body: { currentPassword, newPassword } });

// image upload (sends real files, so no JSON header)
export const uploadImages = async (blobs) => {
  const fd = new FormData();
  blobs.forEach((b, i) => fd.append('images', b, `photo${i}.jpg`));
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE_URL + '/uploads', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error(data?.message || 'Upload failed');
  return data.urls;
};
