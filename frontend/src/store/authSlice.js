import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../api/axios';

// Thunk asynchrone : appelle l'API de connexion.
// createAsyncThunk génère automatiquement 3 actions : pending, fulfilled, rejected
export const loginUser = createAsyncThunk('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', credentials);
    return res.data; // devient action.payload dans "fulfilled"
  } catch (err) {
    return rejectWithValue(getErrorMessage(err)); // devient action.payload dans "rejected"
  }
});

// État initial : on relit la session sauvegardée (l'utilisateur reste connecté après un F5)
const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  loading: false,
  error: null,
};

// Slice = état + reducers + actions générés automatiquement
const authSlice = createSlice({
  name: 'auth',
  initialState,
  // reducers synchrones (Immer permet d'écrire "state.user = ..." sans muter réellement l'état)
  reducers: {
    logout: (state) => {
      state.user = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  // réactions aux 3 actions générées par le thunk loginUser
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload; // { _id, nom, email, role, token }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
