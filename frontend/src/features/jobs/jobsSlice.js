import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobsApi } from '../../api/jobs.api';

const initialState = {
  items: [],
  selectedJob: null,
  stats: null,
  pagination: { total: 0, page: 1, limit: 10, totalPages: 0 },
  filters: {
    search: '',
    category: '',
    experience_level: '',
    job_type: '',
    status: '',
  },
  loading: false,
  detailLoading: false,
  submitLoading: false,
  error: null,
};

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await jobsApi.getAll(params);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch jobs');
  }
});

export const fetchJobById = createAsyncThunk('jobs/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await jobsApi.getById(id);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch job');
  }
});

export const createJob = createAsyncThunk('jobs/create', async (jobData, { rejectWithValue }) => {
  try {
    const { data } = await jobsApi.create(jobData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create job');
  }
});

export const updateJob = createAsyncThunk('jobs/update', async ({ id, data: jobData }, { rejectWithValue }) => {
  try {
    const { data } = await jobsApi.update(id, jobData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update job');
  }
});

export const deleteJob = createAsyncThunk('jobs/delete', async (id, { rejectWithValue }) => {
  try {
    await jobsApi.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete job');
  }
});

export const fetchJobStats = createAsyncThunk('jobs/stats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await jobsApi.getStats();
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
  }
});

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearSelectedJob: (state) => {
      state.selectedJob = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder.addCase(fetchJobs.pending, (state) => { state.loading = true; state.error = null; });
    builder.addCase(fetchJobs.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload.data;
      state.pagination = action.payload.meta;
    });
    builder.addCase(fetchJobs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Fetch by id
    builder.addCase(fetchJobById.pending, (state) => { state.detailLoading = true; });
    builder.addCase(fetchJobById.fulfilled, (state, action) => {
      state.detailLoading = false;
      state.selectedJob = action.payload;
    });
    builder.addCase(fetchJobById.rejected, (state, action) => {
      state.detailLoading = false;
      state.error = action.payload;
    });

    // Create
    builder.addCase(createJob.pending, (state) => { state.submitLoading = true; state.error = null; });
    builder.addCase(createJob.fulfilled, (state, action) => {
      state.submitLoading = false;
      state.items.unshift(action.payload);
      state.pagination.total += 1;
    });
    builder.addCase(createJob.rejected, (state, action) => {
      state.submitLoading = false;
      state.error = action.payload;
    });

    // Update
    builder.addCase(updateJob.pending, (state) => { state.submitLoading = true; state.error = null; });
    builder.addCase(updateJob.fulfilled, (state, action) => {
      state.submitLoading = false;
      const idx = state.items.findIndex((j) => j.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
      if (state.selectedJob?.id === action.payload.id) state.selectedJob = action.payload;
    });
    builder.addCase(updateJob.rejected, (state, action) => {
      state.submitLoading = false;
      state.error = action.payload;
    });

    // Delete
    builder.addCase(deleteJob.pending, (state) => { state.loading = true; });
    builder.addCase(deleteJob.fulfilled, (state, action) => {
      state.loading = false;
      state.items = state.items.filter((j) => j.id !== action.payload);
      state.pagination.total -= 1;
    });
    builder.addCase(deleteJob.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Stats
    builder.addCase(fetchJobStats.fulfilled, (state, action) => {
      state.stats = action.payload;
    });
  },
});

export const { setFilters, clearFilters, clearSelectedJob, clearError } = jobsSlice.actions;

export const selectJobs = (state) => state.jobs.items;
export const selectJobsLoading = (state) => state.jobs.loading;
export const selectJobsError = (state) => state.jobs.error;
export const selectPagination = (state) => state.jobs.pagination;
export const selectFilters = (state) => state.jobs.filters;
export const selectSelectedJob = (state) => state.jobs.selectedJob;
export const selectJobStats = (state) => state.jobs.stats;
export const selectSubmitLoading = (state) => state.jobs.submitLoading;
export const selectDetailLoading = (state) => state.jobs.detailLoading;

export default jobsSlice.reducer;
