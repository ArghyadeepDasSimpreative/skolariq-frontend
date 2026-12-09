import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getAllCodingLanguages } from '../../api/languages/languagesApi';
import { toast } from 'react-toastify';

export const fetchCodingLanguages = createAsyncThunk(
  'codingLanguages/fetchCodingLanguages',
  async (_, thunkAPI) => {
    // show loading toast and keep the ID to dismiss later

    try {
      console.log("fetchCodingLanguages called");
      const toastId = toast.loading('Please wait, coding languages are being fetched...');
      console.log("toast id is ", toastId);

      const response = await getAllCodingLanguages();
      if (response.success) {
        toast.dismiss(toastId);
        return response.data.rows;
      } else {
        console.log(errr)
        toast.dismiss(toastId);
        toast.error(response.message || 'Failed to fetch coding languages');
        return thunkAPI.rejectWithValue(response.message || 'Failed to fetch');
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.message || 'An unexpected error occurred');
      return thunkAPI.rejectWithValue(err.message || 'Unexpected error');
    }
  }
);

const codingLanguageSlice = createSlice({
  name: 'codingLanguages',
  initialState: {
    languages: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCodingLanguages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCodingLanguages.fulfilled, (state, action) => {
        state.languages = action.payload;
        state.loading = false;
      })
      .addCase(fetchCodingLanguages.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

export default codingLanguageSlice.reducer;
