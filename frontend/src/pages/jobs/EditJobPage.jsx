import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchJobById, updateJob,
  selectSelectedJob, selectDetailLoading,
  clearSelectedJob,
} from '../../features/jobs/jobsSlice';
import { fetchCategories } from '../../features/categories/categoriesSlice';
import JobForm from '../../components/jobs/JobForm';
import { PageLoader } from '../../components/common/Spinner';

const EditJobPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const job = useSelector(selectSelectedJob);
  const loading = useSelector(selectDetailLoading);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchJobById(id));
    return () => dispatch(clearSelectedJob());
  }, [dispatch, id]);

  const handleSubmit = async (data) => {
    try {
      await dispatch(updateJob({ id, data })).unwrap();
      toast.success('Job updated successfully!');
      navigate('/jobs');
    } catch (err) {
      toast.error(err || 'Failed to update job');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="btn-ghost mb-6 text-sm text-gray-500 -ml-2"
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </button>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Edit Job</h1>
        <p className="text-sm text-gray-500 mt-0.5 truncate">{job?.title}</p>
      </div>

      <div className="card p-6">
        {job ? (
          <JobForm
            defaultValues={job}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/jobs')}
          />
        ) : (
          <p className="text-sm text-gray-400 py-8 text-center">Job not found.</p>
        )}
      </div>
    </div>
  );
};

export default EditJobPage;
