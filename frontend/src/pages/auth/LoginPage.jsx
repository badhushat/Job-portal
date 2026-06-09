import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Briefcase, Mail, Lock } from 'lucide-react';
import { login, clearError, selectAuth, selectIsAuthenticated } from '../../features/auth/authSlice';
import Spinner from '../../components/common/Spinner';

const schema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().required('Password is required'),
});

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector(selectAuth);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, from, dispatch]);

  const onSubmit = (data) => {
    dispatch(login(data));
  };

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-blue-600 to-blue-900">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <span className="text-white font-semibold text-lg">JobPortal</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white leading-tight">
            Manage your <br />
            <span className="text-blue-200">hiring pipeline</span>
            <br /> from one place.
          </h1>
          <p className="mt-4 text-blue-200 text-base leading-relaxed max-w-sm">
            Post jobs, track applications, and find the right people — faster.
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6">
            {[
              { label: 'Active Jobs', value: '200+' },
              { label: 'Categories', value: '10+' },
              { label: 'Applications', value: '1.2K' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-sm text-blue-300 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-blue-300/60 text-sm">© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Briefcase className="h-6 w-6 text-blue-500" />
            <span className="text-white font-semibold">JobPortal Admin</span>
          </div>

          <h2 className="text-2xl font-bold text-white">Sign in</h2>
          <p className="mt-1 text-sm text-gray-400">Access your admin dashboard</p>

          {error && (
            <div className="mt-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="email"
                  {...register('email')}
                  className={`w-full bg-gray-800 border rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition
                    ${errors.email
                      ? 'border-red-500 focus:ring-red-500/30'
                      : 'border-gray-700 focus:ring-blue-500/30 focus:border-blue-500'
                    }`}
                  placeholder="admin@company.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="password"
                  {...register('password')}
                  className={`w-full bg-gray-800 border rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition
                    ${errors.password
                      ? 'border-red-500 focus:ring-red-500/30'
                      : 'border-gray-700 focus:ring-blue-500/30 focus:border-blue-500'
                    }`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 rounded-lg transition-colors mt-2"
            >
              {loading && <Spinner size="sm" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-600">
            Default: admin@jobportal.com / Admin@123
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
