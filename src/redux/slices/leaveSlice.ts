import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {ApplyLeavePayload, LeaveBalance, LeaveRequest} from '../../types';
import {leaveService} from '../../services/leave.service';

interface LeaveState {
  balances: LeaveBalance[];
  requests: LeaveRequest[];
  loading:  boolean;
  applying: boolean;
  error:    string | null;
}

const initialState: LeaveState = {
  balances: [],
  requests: [],
  loading:  false,
  applying: false,
  error:    null,
};

export const fetchBalancesThunk = createAsyncThunk(
  'leave/fetchBalances',
  async (_, {rejectWithValue}) => {
    try { return await leaveService.getBalances(); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchRequestsThunk = createAsyncThunk(
  'leave/fetchRequests',
  async (_, {rejectWithValue}) => {
    try { return await leaveService.getRequests(); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed');
    }
  },
);

export const applyLeaveThunk = createAsyncThunk(
  'leave/apply',
  async (payload: ApplyLeavePayload, {rejectWithValue}) => {
    try { return await leaveService.apply(payload); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Application failed');
    }
  },
);

export const cancelLeaveThunk = createAsyncThunk(
  'leave/cancel',
  async (id: number, {rejectWithValue}) => {
    try { return await leaveService.cancel(id); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Cancel failed');
    }
  },
);

const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    clearLeaveError(state) { state.error = null; },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBalancesThunk.pending,   state => { state.loading = true; state.error = null; })
      .addCase(fetchBalancesThunk.fulfilled, (state, action) => { state.loading = false; state.balances = action.payload; })
      .addCase(fetchBalancesThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchRequestsThunk.pending,   state => { state.loading = true; })
      .addCase(fetchRequestsThunk.fulfilled, (state, action) => { state.loading = false; state.requests = action.payload; })
      .addCase(fetchRequestsThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(applyLeaveThunk.pending,   state => { state.applying = true; state.error = null; })
      .addCase(applyLeaveThunk.fulfilled, (state, action) => {
        state.applying = false;
        state.requests = [action.payload, ...state.requests];
      })
      .addCase(applyLeaveThunk.rejected,  (state, action) => { state.applying = false; state.error = action.payload as string; })

      .addCase(cancelLeaveThunk.fulfilled, (state, action) => {
        const idx = state.requests.findIndex(r => r.id === action.payload.id);
        if (idx !== -1) { state.requests[idx] = action.payload; }
      });
  },
});

export const {clearLeaveError} = leaveSlice.actions;
export default leaveSlice.reducer;
