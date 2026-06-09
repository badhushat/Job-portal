import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Briefcase, TrendingUp, Users, FileText,
  ArrowRight, Clock, Plus,
} from 'lucide-react';
import { fetchJobStats, selectJobStats } from '../../features/jobs/jobsSlice';
import { selectAdmin } from '../../features/auth/authSlice';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="mt-1.5 text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
      </div>
      <div className={`p-2.5 rounded-xl ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const dispatch = useDispatch();
  const stats = useSelector(selectJobStats);
  const admin = useSelector(selectAdmin);

  useEffect(() => {
    dispatch(fetchJobStats());
  }, [dispatch]);

  if (!stats) return <PageLoader />;

  const statCards = [
    {
      label: 'Total Jobs',
      value: stats.totalJobs,
      icon: Briefcase,
      color: 'bg-blue-50 text-blue-600',
      sub: 'All time',
    },
    {
      label: 'Active Listings',
      value: stats.activeJobs,
      icon: TrendingUp,
      color: 'bg-green-50 text-green-600',
      sub: 'Currently live',
    },
    {
      label: 'Total Applications',
      value: stats.totalApplications,
      icon: Users,
      color: 'bg-violet-50 text-violet-600',
      sub: 'Across all jobs',
    },
    {
      label: 'Categories',
      value: stats.categoryStats?.length,
      icon: FileText,
      color: 'bg-orange-50 text-orange-600',
      sub: 'Active categories',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Good {getGreeting()}, {admin?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Here's what's happening in your portal today.</p>
        </div>
        <Link to="/jobs/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Post a Job
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent jobs */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm">Recent Job Posts</h2>
            <Link to="/jobs" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recentJobs?.length === 0 && (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">No jobs posted yet.</p>
            )}
            {stats.recentJobs?.map((job) => (
              <div key={job.id || job.title} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{job.company_name}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {job.applications}
                  </span>
                  <Badge label={job.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm">Jobs by Category</h2>
          </div>
          <div className="px-5 py-4 space-y-3">
            {stats.categoryStats?.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">{cat.icon}</span>
                  <span className="text-sm text-gray-700">{cat.name}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900 tabular-nums">
                  {cat.job_count}
                </span>
              </div>
            ))}
            {(!stats.categoryStats || stats.categoryStats.length === 0) && (
              <p className="text-sm text-gray-400">No data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

export default DashboardPage;
