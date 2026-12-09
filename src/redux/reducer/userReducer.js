import { createSlice } from '@reduxjs/toolkit';

const isTokenValid = (token) => {
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch (error) {
    console.error('Invalid token:', error);
    return false;
  }
};

const storedToken = localStorage.getItem('access_token');
const storedRole = localStorage.getItem('role');
const storedUserData = localStorage.getItem('userData');
const parsedUserData = storedUserData ? JSON.parse(storedUserData) : null;

const initialState = {
  userToken: storedToken || null,
  isAuthenticated: isTokenValid(storedToken),
  role: storedRole || null,
  userData: parsedUserData || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setToken: (state, action) => {
      const { accessToken, userRole, userData } = action.payload;

      state.userToken = accessToken;
      state.isAuthenticated = isTokenValid(accessToken);
      state.role = userRole;
      state.userData = userData;

      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('role', userRole);
      localStorage.setItem('userData', JSON.stringify(userData));
    },
    clearToken: (state) => {
      state.userToken = null;
      state.isAuthenticated = false;
      state.role = null;
      state.userData = null;

      localStorage.removeItem('access_token');
      localStorage.removeItem('role');
      localStorage.removeItem('userData');
    },
    // ✅ Add this
    setUserData: (state, action) => {
      state.userData = action.payload;
      localStorage.setItem('userData', JSON.stringify(action.payload));
    }
  }
});


export const { setToken, clearToken, setUserData } = authSlice.actions;
export default authSlice.reducer;
