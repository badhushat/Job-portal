import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react';
import { selectCategories } from '../../features/categories/categoriesSlice';
import { selectSubmitLoading } from '../../features/jobs/jobsSlice';
import Spinner from '../common/Spinner';

const schema = yup.object({
  title: yup.string().trim().required('Job title is required').max(200),
  company_name: yup.string().trim().required('Company name is required'),
  category_id: yup.string().nullable(),
  description: yup.string().trim().required('Description is required').min(30, 'At least 30 characters'),
  requirements: yup.string().trim(),
  location: yup.string().trim().required('Location is required'),
  job_type: yup.string().required('Job type is required'),
  experience_level: yup.string().required('Experience level is required'),
  experience_years_min: yup.number().min(0).nullable().transform((v, o) => (o === '' ? null : v)),
  experience_years_max: yup.number().min(0).nullable().transform((v, o) => (o === '' ? null : v)),
  salary_min: yup.number().positive().nullable().transform((v, o) => (o === '' ? null : v)),
  salary_max: yup.number().positive().nullable().transform((v, o) => (o === '' ? null : v)),
  skills: yup.string(),
  openings: yup.number().min(1).default(1),
  status: yup.string().required(),
  application_deadline: yup.string().nullable(),
});

const Field = ({ label, error, children, required }) => (
  <div>
    <label className="label">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'remote', 'internship'];
const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior', 'lead'];
const STATUSES = ['active', 'draft', 'closed'];

const JobForm = ({ defaultValues, onSubmit, onCancel }) => {
  const categories = useSelector(selectCategories);
  const submitLoading = useSelector(selectSubmitLoading);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      status: 'draft',
      openings: 1,
      salary_currency: 'INR',
      ...defaultValues,
      skills: defaultValues?.skills?.join(', ') || '',
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...defaultValues,
        skills: defaultValues.skills?.join(', ') || '',
        application_deadline: defaultValues.application_deadline
          ? defaultValues.application_deadline.split('T')[0]
          : '',
      });
    }
  }, [defaultValues, reset]);

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      skills: data.skills
        ? data.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Title */}
        <div className="md:col-span-2">
          <Field label="Job Title" error={errors.title?.message} required>
            <input
              {...register('title')}
              className={`input ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g. Senior React Developer"
            />
          </Field>
        </div>

        {/* Company */}
        <Field label="Company Name" error={errors.company_name?.message} required>
          <input
            {...register('company_name')}
            className={`input ${errors.company_name ? 'input-error' : ''}`}
            placeholder="e.g. TechCorp Solutions"
          />
        </Field>

        {/* Location */}
        <Field label="Location" error={errors.location?.message} required>
          <input
            {...register('location')}
            className={`input ${errors.location ? 'input-error' : ''}`}
            placeholder="e.g. Bangalore, India"
          />
        </Field>

        {/* Category */}
        <Field label="Category" error={errors.category_id?.message}>
          <select {...register('category_id')} className="input">
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        </Field>

        {/* Job Type */}
        <Field label="Job Type" error={errors.job_type?.message} required>
          <select {...register('job_type')} className={`input ${errors.job_type ? 'input-error' : ''}`}>
            <option value="">Select type</option>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>

        {/* Experience Level */}
        <Field label="Experience Level" error={errors.experience_level?.message} required>
          <select
            {...register('experience_level')}
            className={`input ${errors.experience_level ? 'input-error' : ''}`}
          >
            <option value="">Select level</option>
            {EXPERIENCE_LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        {/* Experience years */}
        <Field label="Experience (Min Years)" error={errors.experience_years_min?.message}>
          <input
            type="number"
            {...register('experience_years_min')}
            className="input"
            placeholder="0"
            min={0}
          />
        </Field>

        <Field label="Experience (Max Years)" error={errors.experience_years_max?.message}>
          <input
            type="number"
            {...register('experience_years_max')}
            className="input"
            placeholder="e.g. 5"
            min={0}
          />
        </Field>

        {/* Salary */}
        <Field label="Salary Min (₹)" error={errors.salary_min?.message}>
          <input
            type="number"
            {...register('salary_min')}
            className="input"
            placeholder="e.g. 800000"
          />
        </Field>

        <Field label="Salary Max (₹)" error={errors.salary_max?.message}>
          <input
            type="number"
            {...register('salary_max')}
            className="input"
            placeholder="e.g. 1500000"
          />
        </Field>

        {/* Openings */}
        <Field label="Openings" error={errors.openings?.message}>
          <input
            type="number"
            {...register('openings')}
            className="input"
            placeholder="1"
            min={1}
          />
        </Field>

        {/* Status */}
        <Field label="Status" error={errors.status?.message} required>
          <select {...register('status')} className="input">
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        {/* Deadline */}
        <Field label="Application Deadline" error={errors.application_deadline?.message}>
          <input
            type="date"
            {...register('application_deadline')}
            className="input"
            min={new Date().toISOString().split('T')[0]}
          />
        </Field>

        {/* Skills */}
        <div className="md:col-span-2">
          <Field label="Skills (comma separated)" error={errors.skills?.message}>
            <input
              {...register('skills')}
              className="input"
              placeholder="e.g. React, Node.js, PostgreSQL"
            />
          </Field>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <Field label="Job Description" error={errors.description?.message} required>
            <textarea
              {...register('description')}
              rows={5}
              className={`input resize-none ${errors.description ? 'input-error' : ''}`}
              placeholder="Describe the role, responsibilities, and what you're building..."
            />
          </Field>
        </div>

        {/* Requirements */}
        <div className="md:col-span-2">
          <Field label="Requirements" error={errors.requirements?.message}>
            <textarea
              {...register('requirements')}
              rows={4}
              className="input resize-none"
              placeholder="What qualifications, skills, or experience are required?"
            />
          </Field>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitLoading} className="btn-primary min-w-[120px]">
          {submitLoading ? <Spinner size="sm" /> : null}
          {defaultValues ? 'Save Changes' : 'Post Job'}
        </button>
      </div>
    </form>
  );
};

export default JobForm;
