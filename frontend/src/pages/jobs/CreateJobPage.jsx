import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { createJob } from '../../features/jobs/jobsSlice';
import { fetchCategories } from '../../features/categories/categoriesSlice';
import JobForm from '../../components/jobs/JobForm';

const CreateJobPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleSubmit = async (data) => {
    try {
      await dispatch(createJob(data)).unwrap();
      toast.success('Job posted successfully!');
      navigate('/jobs');
    } catch (err) {
      toast.error(err || 'Failed to create job');
    }
  };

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
        <h1 className="text-xl font-bold text-gray-900">Post a New Job</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Fill out the details below to publish a new job listing.
        </p>
      </div>

      <div className="card p-6">
        <JobForm onSubmit={handleSubmit} onCancel={() => navigate('/jobs')} />
      </div>
    </div>
  );
};

export default CreateJobPage;
