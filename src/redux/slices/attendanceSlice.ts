import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {AttendanceRecord, AttendanceSummary, WorkMode} from '../../types';
import {attendanceService} from '../../services/attendance.service';

interface AttendanceState {
  today:   AttendanceRecord | null;
  history: AttendanceRecord[];
  summary: AttendanceSummary | null;
  loading: boolean;
  error:   string | null;
}

const initialState: AttendanceState = {
  today:   null,
  history: [],
  summary: null,
  loading: false,
  error:   null,
};

export const fetchTodayThunk = createAsyncThunk(
  'attendance/fetchToday',
  async (_, {rejectWithValue}) => {
    try { return await attendanceService.getToday(); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed');
    }
  },
);

export const checkInThunk = createAsyncThunk(
  'attendance/checkIn',
  async (workMode: WorkMode, {rejectWithValue}) => {
    try { return await attendanceService.checkIn(workMode); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Check-in failed');
    }
  },
);

export const checkOutThunk = createAsyncThunk(
  'attendance/checkOut',
  async (_, {rejectWithValue}) => {
    try { return await attendanceService.checkOut(); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Check-out failed');
    }
  },
);

export const fetchHistoryThunk = createAsyncThunk(
  'attendance/fetchHistory',
  async ({year, month}: {year?: number; month?: number}, {rejectWithValue}) => {
    try { return await attendanceService.getHistory(year, month); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchSummaryThunk = createAsyncThunk(
  'attendance/fetchSummary',
  async ({year, month}: {year?: number; month?: number}, {rejectWithValue}) => {
    try { return await attendanceService.getSummary(year, month); }
    catch (e: unknown) {
      const err = e as {response?: {data?: {message?: string}}};
      return rejectWithValue(err.response?.data?.message ?? 'Failed');
    }
  },
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    clearAttendanceError(state) { state.error = null; },
  },
  extraReducers: builder => {
    builder
      // today
      .addCase(fetchTodayThunk.pending,   state => { state.loading = true; state.error = null; })
      .addCase(fetchTodayThunk.fulfilled, (state, action) => { state.loading = false; state.today = action.payload; })
      .addCase(fetchTodayThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })
      // check-in
      .addCase(checkInThunk.pending,   state => { state.loading = true; state.error = null; })
      .addCase(checkInThunk.fulfilled, (state, action) => { state.loading = false; state.today = action.payload; })
      .addCase(checkInThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })
      // check-out
      .addCase(checkOutThunk.pending,   state => { state.loading = true; state.error = null; })
      .addCase(checkOutThunk.fulfilled, (state, action) => { state.loading = false; state.today = action.payload; })
      .addCase(checkOutThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })
      // history
      .addCase(fetchHistoryThunk.pending,   state => { state.loading = true; })
      .addCase(fetchHistoryThunk.fulfilled, (state, action) => { state.loading = false; state.history = action.payload; })
      .addCase(fetchHistoryThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; })
      // summary
      .addCase(fetchSummaryThunk.pending,   state => { state.loading = true; })
      .addCase(fetchSummaryThunk.fulfilled, (state, action) => { state.loading = false; state.summary = action.payload; })
      .addCase(fetchSummaryThunk.rejected,  (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export const {clearAttendanceError} = attendanceSlice.actions;
export default attendanceSlice.reducer;
