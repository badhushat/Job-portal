require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const categories = [
  { name: 'Software Engineering', slug: 'software-engineering', icon: '💻' },
  { name: 'Product Management', slug: 'product-management', icon: '📊' },
  { name: 'Data Science', slug: 'data-science', icon: '📈' },
  { name: 'Design & UX', slug: 'design-ux', icon: '🎨' },
  { name: 'Marketing', slug: 'marketing', icon: '📣' },
  { name: 'Sales', slug: 'sales', icon: '💼' },
  { name: 'DevOps & Cloud', slug: 'devops-cloud', icon: '☁️' },
  { name: 'Finance', slug: 'finance', icon: '💰' },
  { name: 'Human Resources', slug: 'human-resources', icon: '👥' },
  { name: 'Customer Support', slug: 'customer-support', icon: '🎧' },
];

const seedDatabase = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Seed categories
    console.log('Seeding categories...');
    for (const cat of categories) {
      await client.query(
        `INSERT INTO categories (name, slug, icon)
         VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO NOTHING`,
        [cat.name, cat.slug, cat.icon]
      );
    }

    // Seed super admin
    console.log('Seeding admin user...');
    const passwordHash = await bcrypt.hash('Admin@123', 12);
    await client.query(
      `INSERT INTO admins (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      ['Super Admin', 'admin@jobportal.com', passwordHash, 'super_admin']
    );

    // Seed sample jobs
    console.log('Seeding sample jobs...');
    const { rows: cats } = await client.query('SELECT id, slug FROM categories');
    const { rows: admins } = await client.query('SELECT id FROM admins LIMIT 1');
    const adminId = admins[0]?.id;

    const catMap = {};
    cats.forEach((c) => (catMap[c.slug] = c.id));

    const sampleJobs = [
      {
        title: 'Senior React Developer',
        company: 'TechCorp Solutions',
        category: 'software-engineering',
        location: 'Bangalore, India',
        type: 'full-time',
        level: 'senior',
        minExp: 4, maxExp: 8,
        salaryMin: 1800000, salaryMax: 2800000,
        skills: ['React', 'TypeScript', 'Redux', 'Node.js', 'AWS'],
        description: 'We are looking for a Senior React Developer to join our product team. You will architect and build scalable frontend applications serving millions of users.',
        requirements: '4+ years with React, strong TypeScript skills, experience with state management libraries, CI/CD exposure.',
        openings: 2,
        status: 'active',
      },
      {
        title: 'Data Engineer',
        company: 'DataFlow Inc.',
        category: 'data-science',
        location: 'Hyderabad, India',
        type: 'full-time',
        level: 'mid',
        minExp: 2, maxExp: 5,
        salaryMin: 1200000, salaryMax: 2000000,
        skills: ['Python', 'Spark', 'Kafka', 'PostgreSQL', 'Airflow'],
        description: 'Build and maintain data pipelines that power our analytics platform. Work with petabytes of data daily.',
        requirements: '2+ years data engineering, proficiency in Python and SQL, hands-on with Spark or Flink.',
        openings: 3,
        status: 'active',
      },
      {
        title: 'DevOps Engineer',
        company: 'CloudNative Ltd',
        category: 'devops-cloud',
        location: 'Remote',
        type: 'remote',
        level: 'mid',
        minExp: 3, maxExp: 6,
        salaryMin: 1500000, salaryMax: 2500000,
        skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD'],
        description: 'Own and evolve our infrastructure. Implement GitOps workflows and ensure 99.9% uptime across services.',
        requirements: 'Strong Kubernetes experience, Terraform IaC, at least one cloud provider (AWS preferred).',
        openings: 1,
        status: 'active',
      },
      {
        title: 'Product Manager',
        company: 'StartupHub',
        category: 'product-management',
        location: 'Mumbai, India',
        type: 'full-time',
        level: 'senior',
        minExp: 5, maxExp: 9,
        salaryMin: 2000000, salaryMax: 3500000,
        skills: ['Product Strategy', 'Agile', 'SQL', 'Figma', 'A/B Testing'],
        description: 'Lead product vision for our B2B SaaS platform. Define roadmap, work with engineering and design, and obsess over metrics.',
        requirements: '5+ years PM experience, B2B product background preferred, strong analytical mindset.',
        openings: 1,
        status: 'active',
      },
      {
        title: 'UI/UX Designer',
        company: 'Creative Studio',
        category: 'design-ux',
        location: 'Chennai, India',
        type: 'full-time',
        level: 'junior',
        minExp: 1, maxExp: 3,
        salaryMin: 700000, salaryMax: 1200000,
        skills: ['Figma', 'Prototyping', 'User Research', 'Design Systems'],
        description: 'Design beautiful and intuitive user experiences for mobile and web products. Own end-to-end design from wireframes to final specs.',
        requirements: '1+ years UX design, proficiency in Figma, portfolio showcasing product thinking.',
        openings: 2,
        status: 'active',
      },
      {
        title: 'Backend Developer (Node.js)',
        company: 'FinTech Innovations',
        category: 'software-engineering',
        location: 'Pune, India',
        type: 'full-time',
        level: 'mid',
        minExp: 2, maxExp: 5,
        salaryMin: 1000000, salaryMax: 1800000,
        skills: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'Microservices'],
        description: 'Build and scale our financial transaction APIs. Handle high-throughput systems with strict consistency requirements.',
        requirements: '2+ years Node.js backend, experience with relational databases, understanding of ACID transactions.',
        openings: 4,
        status: 'active',
      },
      {
        title: 'Machine Learning Engineer',
        company: 'AI Solutions Corp',
        category: 'data-science',
        location: 'Bangalore, India',
        type: 'full-time',
        level: 'senior',
        minExp: 4, maxExp: 8,
        salaryMin: 2200000, salaryMax: 4000000,
        skills: ['Python', 'TensorFlow', 'PyTorch', 'MLOps', 'Kubernetes'],
        description: 'Research and productionize ML models for our recommendation and fraud detection systems.',
        requirements: '4+ years ML engineering, deep learning frameworks, MLOps experience, published papers a plus.',
        openings: 2,
        status: 'active',
      },
      {
        title: 'Digital Marketing Manager',
        company: 'GrowthBrand',
        category: 'marketing',
        location: 'Delhi, India',
        type: 'full-time',
        level: 'mid',
        minExp: 3, maxExp: 6,
        salaryMin: 800000, salaryMax: 1500000,
        skills: ['SEO', 'Google Ads', 'Analytics', 'Content Strategy', 'Social Media'],
        description: 'Lead all digital marketing efforts including paid, organic, and content. Own growth KPIs.',
        requirements: '3+ years digital marketing, hands-on Google/Meta Ads experience, data-driven approach.',
        openings: 1,
        status: 'draft',
      },
    ];

    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + 2);

    for (const job of sampleJobs) {
      await client.query(
        `INSERT INTO jobs (
          title, company_name, category_id, description, requirements,
          location, job_type, experience_level, experience_years_min, experience_years_max,
          salary_min, salary_max, skills, openings, status, application_deadline, posted_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          job.title, job.company, catMap[job.category] || null,
          job.description, job.requirements,
          job.location, job.type, job.level,
          job.minExp, job.maxExp,
          job.salaryMin, job.salaryMax,
          job.skills, job.openings, job.status,
          deadline, adminId,
        ]
      );
    }

    await client.query('COMMIT');
    console.log('\n✅ Seed data inserted successfully');
    console.log('📧 Admin login: admin@jobportal.com');
    console.log('🔑 Password: Admin@123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

seedDatabase();
