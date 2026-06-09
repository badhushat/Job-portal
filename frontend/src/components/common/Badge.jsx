import clsx from 'clsx';

const variantMap = {
  active:      'bg-green-100 text-green-700',
  draft:       'bg-yellow-100 text-yellow-700',
  closed:      'bg-gray-100 text-gray-600',
  expired:     'bg-red-100 text-red-600',
  'full-time': 'bg-blue-100 text-blue-700',
  'part-time': 'bg-indigo-100 text-indigo-700',
  remote:      'bg-teal-100 text-teal-700',
  contract:    'bg-orange-100 text-orange-700',
  internship:  'bg-purple-100 text-purple-700',
  fresher:     'bg-sky-100 text-sky-700',
  junior:      'bg-cyan-100 text-cyan-700',
  mid:         'bg-blue-100 text-blue-700',
  senior:      'bg-violet-100 text-violet-700',
  lead:        'bg-fuchsia-100 text-fuchsia-700',
};

const Badge = ({ label, className }) => {
  const text = label?.toLowerCase() || '';
  const variant = variantMap[text] || 'bg-gray-100 text-gray-600';

  return (
    <span className={clsx('badge', variant, className)}>
      {label}
    </span>
  );
};

export default Badge;
