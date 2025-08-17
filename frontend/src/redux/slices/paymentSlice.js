import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import paymentService from '../../services/api/paymentService';

// Async thunk for creating an order
export const createOrder = createAsyncThunk(
  'payment/createOrder',
  async ({ amount, bookTitle }, { rejectWithValue }) => {
    try {
      const data = await paymentService.createOrder(amount, bookTitle);
      return data;
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

// Async thunk for verifying payment
export const verifyPayment = createAsyncThunk(
  'payment/verifyPayment',
  async (paymentData, { rejectWithValue }) => {
    try {
      const data = await paymentService.verifyPayment(paymentData);
      return data;
    } catch (error) {
      return rejectWithValue(error.toString());
    }
  }
);

const paymentSlice = createSlice({
  name: 'payment',
  initialState: {
    order: null,
    paymentStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    verificationStatus: 'idle',
    verificationError: null
  },
  reducers: {
    resetPaymentState: (state) => {
      state.order = null;
      state.paymentStatus = 'idle';
      state.error = null;
      state.verificationStatus = 'idle';
      state.verificationError = null;
    }
  },
  extraReducers: (builder) => {
    // Handle createOrder
    builder
      .addCase(createOrder.pending, (state) => {
        state.paymentStatus = 'loading';
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.paymentStatus = 'succeeded';
        state.order = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.paymentStatus = 'failed';
        state.error = action.payload;
      })
      // Handle verifyPayment
      .addCase(verifyPayment.pending, (state) => {
        state.verificationStatus = 'loading';
      })
      .addCase(verifyPayment.fulfilled, (state) => {
        state.verificationStatus = 'succeeded';
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.verificationStatus = 'failed';
        state.verificationError = action.payload;
      });
  }
});

export const { resetPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;