import { useDispatch, useSelector } from 'react-redux';
import { Search, X, Loader2 } from 'lucide-react';
import { setFilters, clearFilters, selectFilters } from '../../features/jobs/jobsSlice';
import { selectCategories } from '../../features/categories/categoriesSlice';
import { useCallback, useRef, useState } from 'react';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'remote', 'internship'];
const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior', 'lead'];
const STATUSES = ['active', 'draft', 'closed', 'expired'];

const DEBOUNCE_MS = 400;

const JobFilters = ({ onFilterChange }) => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const categories = useSelector(selectCategories);

  const debounceTimer = useRef(null);
  const [isDebouncing, setIsDebouncing] = useState(false);

  // Dropdowns fire immediately; search is debounced
  const handleDropdownChange = useCallback(
    (key, value) => {
      dispatch(setFilters({ [key]: value }));
      onFilterChange?.({ ...filters, [key]: value });
    },
    [dispatch, filters, onFilterChange]
  );

  const handleSearchChange = useCallback(
    (e) => {
      const value = e.target.value;

      // Update Redux right away so the input stays controlled
      dispatch(setFilters({ search: value }));

      // Show spinner while waiting
      setIsDebouncing(true);

      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        setIsDebouncing(false);
        onFilterChange?.({ ...filters, search: value });
      }, DEBOUNCE_MS);
    },
    [dispatch, filters, onFilterChange]
  );

  const handleClear = useCallback(() => {
    clearTimeout(debounceTimer.current);
    setIsDebouncing(false);
    dispatch(clearFilters());
    onFilterChange?.({});
  }, [dispatch, onFilterChange]);

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <div className="card p-4 mb-5">
      <div className="flex flex-wrap gap-3 items-center">

        {/* Search with debounce indicator */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={handleSearchChange}
            className="input pl-9 pr-8 h-9 text-sm"
            placeholder="Search title, company, location…"
          />
          {isDebouncing && (
            <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-400 animate-spin" />
          )}
        </div>

        {/* Category */}
        <div className="min-w-[160px]">
          <select
            value={filters.category}
            onChange={(e) => handleDropdownChange('category', e.target.value)}
            className="input h-9 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Experience */}
        <div className="min-w-[140px]">
          <select
            value={filters.experience_level}
            onChange={(e) => handleDropdownChange('experience_level', e.target.value)}
            className="input h-9 text-sm"
          >
            <option value="">All Levels</option>
            {EXPERIENCE_LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Job type */}
        <div className="min-w-[130px]">
          <select
            value={filters.job_type}
            onChange={(e) => handleDropdownChange('job_type', e.target.value)}
            className="input h-9 text-sm"
          >
            <option value="">All Types</option>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div className="min-w-[120px]">
          <select
            value={filters.status}
            onChange={(e) => handleDropdownChange('status', e.target.value)}
            className="input h-9 text-sm"
          >
            <option value="">All Status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            onClick={handleClear}
            className="btn-ghost h-9 text-sm text-red-500 hover:bg-red-50"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default JobFilters;