import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ChevronLeft, Pencil, MapPin, Briefcase, Users,
  Calendar, IndianRupee, Tag, Clock, CheckCircle,
} from 'lucide-react';
import {
  fetchJobById, selectSelectedJob, selectDetailLoading, clearSelectedJob,
} from '../../features/jobs/jobsSlice';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';

const formatSalary = (min, max) => {
  if (!min && !max) return 'Not specified';
  const fmt = (n) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`;
  if (min && max) return `${fmt(min)} – ${fmt(max)} / year`;
  if (min) return `From ${fmt(min)} / year`;
  return `Up to ${fmt(max)} / year`;
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { dateStyle: 'long' }) : '—';

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 rounded-lg bg-gray-100 p-1.5">
      <Icon className="h-3.5 w-3.5 text-gray-500" />
    </div>
    <div>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-sm text-gray-800 mt-0.5">{value}</p>
    </div>
  </div>
);

const JobDetailPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const job = useSelector(selectSelectedJob);
  const loading = useSelector(selectDetailLoading);

  useEffect(() => {
    dispatch(fetchJobById(id));
    return () => dispatch(clearSelectedJob());
  }, [dispatch, id]);

  if (loading) return <PageLoader />;
  if (!job) return <p className="text-center text-gray-400 mt-20">Job not found.</p>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost text-sm text-gray-500 -ml-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to listings
        </button>
        <Link to={`/jobs/${id}/edit`} className="btn-secondary">
          <Pencil className="h-4 w-4" />
          Edit Job
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title card */}
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-sm text-gray-500 mt-1">
                  {job.company_name} · {job.location}
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge label={job.status} />
                  <Badge label={job.job_type} />
                  <Badge label={job.experience_level} />
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Job Description</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
              {job.description}
            </p>
          </div>

          {/* Requirements */}
          {job.requirements && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Requirements</h2>
              <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                {job.requirements}
              </p>
            </div>
          )}

          {/* Skills */}
          {job.skills?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Skills Required</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Overview</h2>
            <InfoRow icon={IndianRupee} label="Salary" value={formatSalary(job.salary_min, job.salary_max)} />
            <InfoRow icon={Briefcase} label="Experience" value={
              `${job.experience_years_min ?? 0}${job.experience_years_max ? `–${job.experience_years_max}` : '+'} years`
            } />
            <InfoRow icon={Users} label="Openings" value={`${job.openings} position${job.openings > 1 ? 's' : ''}`} />
            <InfoRow icon={Tag} label="Category" value={job.category_name || 'Uncategorized'} />
            <InfoRow icon={Calendar} label="Deadline" value={formatDate(job.application_deadline)} />
            <InfoRow icon={Clock} label="Posted" value={formatDate(job.created_at)} />
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-gray-700">Applications</h2>
            </div>
            <p className="text-3xl font-bold text-gray-900 mt-2">{job.application_count ?? 0}</p>
            <p className="text-xs text-gray-400 mt-0.5">Total received</p>
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Posted by</h2>
            <p className="text-sm text-gray-800">{job.posted_by_name || 'Admin'}</p>
            <p className="text-xs text-gray-400 mt-0.5">{job.posted_by_email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailPage;
