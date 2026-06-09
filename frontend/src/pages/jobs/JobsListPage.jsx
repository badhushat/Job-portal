import { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, MapPin, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchJobs, deleteJob,
  selectJobs, selectJobsLoading, selectJobsError,
  selectPagination, selectFilters,
} from '../../features/jobs/jobsSlice';
import { fetchCategories } from '../../features/categories/categoriesSlice';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import JobFilters from '../../components/jobs/JobFilters';
import ConfirmModal from '../../components/common/ConfirmModal';
import { PageLoader } from '../../components/common/Spinner';
import Spinner from '../../components/common/Spinner';

const formatSalary = (min, max, currency = 'INR') => {
  if (!min && !max) return '—';
  const fmt = (n) => (n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max)}`;
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const JobsListPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const jobs = useSelector(selectJobs);
  const loading = useSelector(selectJobsLoading);
  const error = useSelector(selectJobsError);
  const pagination = useSelector(selectPagination);
  const filters = useSelector(selectFilters);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const LIMIT = 10;

  const loadJobs = useCallback(
    (page = 1, overrideFilters = null) => {
      const f = overrideFilters || filters;
      dispatch(fetchJobs({
        page,
        limit: LIMIT,
        ...f,
      }));
    },
    [dispatch, filters]
  );

  useEffect(() => {
    dispatch(fetchCategories());
    loadJobs(1);
  }, []);

  const handleFilterChange = (newFilters) => {
    setCurrentPage(1);
    dispatch(fetchJobs({ page: 1, limit: LIMIT, ...newFilters }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    loadJobs(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await dispatch(deleteJob(deleteTarget.id)).unwrap();
      toast.success(`"${deleteTarget.title}" deleted`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err || 'Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Job Listings</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {pagination.total > 0 ? `${pagination.total} total jobs` : 'Manage all job postings'}
          </p>
        </div>
        <Link to="/jobs/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Post a Job
        </Link>
      </div>

      {/* Filters */}
      <JobFilters onFilterChange={handleFilterChange} />

      {/* Error */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm">No jobs found matching your filters.</p>
            <Link to="/jobs/new" className="btn-primary mt-4 inline-flex">
              <Plus className="h-4 w-4" />
              Post your first job
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
                      Job / Company
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden md:table-cell">
                      Category
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden lg:table-cell">
                      Type / Level
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden lg:table-cell">
                      Salary
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden sm:table-cell">
                      Applications
                    </th>
                    <th className="px-4 py-3 w-28" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900 truncate max-w-[220px]">{job.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.company_name} · {job.location}
                        </p>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="text-xs text-gray-600">
                          {job.category_icon} {job.category_name || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <div className="flex flex-col gap-1">
                          <Badge label={job.job_type} />
                          <Badge label={job.experience_level} />
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="text-xs font-medium text-gray-700">
                          {formatSalary(job.salary_min, job.salary_max)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Badge label={job.status} />
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="text-sm font-medium text-gray-700 tabular-nums">
                          {job.application_count ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => navigate(`/jobs/${job.id}`)}
                            className="btn-ghost p-1.5 text-gray-400 hover:text-gray-600"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/jobs/${job.id}/edit`)}
                            className="btn-ghost p-1.5 text-gray-400 hover:text-blue-600"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(job)}
                            className="btn-ghost p-1.5 text-gray-400 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 border-t border-gray-100">
              <Pagination
                page={currentPage}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={LIMIT}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete job posting"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default JobsListPage;
