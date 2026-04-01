export const fetchRemoteJobs = async (limit = 5) => {
  try {
    // Specifically grabbing software-dev remote jobs without any auth
    const response = await fetch(`https://remotive.com/api/remote-jobs?category=software-dev&limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch from Remotive API');
    const data = await response.json();
    return data.jobs || [];
  } catch (error) {
    console.error('Job API Error:', error);
    return [];
  }
};

const DUMMY_JOBS = [
  {
    id: 'demo-frontend-1',
    title: 'Frontend Developer (React)',
    company_name: 'SkillSync Labs',
    url: 'https://example.com/jobs/frontend-react',
    description:
      'Build responsive UIs using React, JavaScript, HTML, CSS, and Git. Bonus if you know TypeScript.',
  },
  {
    id: 'demo-fullstack-1',
    title: 'Full Stack Engineer',
    company_name: 'RemoteCore',
    url: 'https://example.com/jobs/fullstack',
    description:
      'Work across Node, React, SQL, Docker, and AWS. Collaborate on API design and cloud deployment.',
  },
  {
    id: 'demo-data-1',
    title: 'Python Data Engineer',
    company_name: 'DataOrbit',
    url: 'https://example.com/jobs/python-data',
    description:
      'Python and SQL focused role with cloud automation on AWS. Experience with Git and Docker preferred.',
  },
  {
    id: 'demo-backend-1',
    title: 'Backend Developer (Java)',
    company_name: 'FinByte',
    url: 'https://example.com/jobs/backend-java',
    description:
      'Design scalable backend systems in Java with SQL databases and cloud-native deployment practices.',
  },
  {
    id: 'demo-jr-1',
    title: 'Junior Web Developer',
    company_name: 'StartStack',
    url: 'https://example.com/jobs/junior-web',
    description:
      'Great role for early-career developers with strong HTML, CSS, JavaScript, and willingness to learn React.',
  },
];

export const getDemoJobs = (limit = 8) => DUMMY_JOBS.slice(0, limit);

export const fetchJobsForDemo = async (limit = 8) => {
  const apiJobs = await fetchRemoteJobs(limit);
  if (apiJobs.length > 0) {
    return {
      source: 'api',
      jobs: apiJobs.slice(0, limit),
    };
  }

  return {
    source: 'demo',
    jobs: getDemoJobs(limit),
  };
};

export const SKILL_CATALOG = [
  'javascript',
  'typescript',
  'react',
  'node',
  'python',
  'java',
  'sql',
  'mongodb',
  'aws',
  'docker',
  'git',
  'html',
  'css',
];

const SKILL_PATTERNS = [
  { skill: 'javascript', patterns: [/\bjavascript\b/i, /\bjs\b/i, /\becmascript\b/i] },
  { skill: 'typescript', patterns: [/\btypescript\b/i, /\bts\b/i] },
  { skill: 'react', patterns: [/\breact\b/i, /\breact\.?js\b/i, /\breactjs\b/i] },
  { skill: 'node', patterns: [/\bnode\b/i, /\bnode\.?js\b/i, /\bnodejs\b/i] },
  { skill: 'python', patterns: [/\bpython\b/i] },
  { skill: 'java', patterns: [/\bjava\b(?!\s*script)/i] },
  { skill: 'sql', patterns: [/\bsql\b/i, /\bpostgresql\b/i, /\bmysql\b/i, /\bsqlite\b/i] },
  { skill: 'mongodb', patterns: [/\bmongodb\b/i, /\bmongo\b/i] },
  { skill: 'aws', patterns: [/\baws\b/i, /\bamazon web services\b/i] },
  { skill: 'docker', patterns: [/\bdocker\b/i] },
  { skill: 'git', patterns: [/\bgit\b/i, /\bgithub\b/i, /\bgitlab\b/i] },
  { skill: 'html', patterns: [/\bhtml\b/i, /\bhtml5\b/i] },
  { skill: 'css', patterns: [/\bcss\b/i, /\bcss3\b/i] },
];

const normalizeText = (value = '') =>
  value
    .toLowerCase()
    .replace(/[()[\],;:/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const extractSkillsFromText = (text = '') => {
  const normalized = normalizeText(text);
  return SKILL_PATTERNS.filter(({ patterns }) => patterns.some((pattern) => pattern.test(normalized))).map(
    ({ skill }) => skill,
  );
};

export const normalizeSkills = (skills = []) => {
  const normalized = skills
    .flatMap((entry) => extractSkillsFromText(String(entry || '')))
    .filter(Boolean);
  return [...new Set(normalized)];
};

export const fetchGithubLanguages = async (username) => {
  if (!username) return [];
  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`);
    if (!response.ok) return [];
    const repos = await response.json();
    const langs = repos.map((repo) => repo.language).filter(Boolean).map((lang) => lang.toLowerCase());
    return [...new Set(langs)];
  } catch (error) {
    console.error('GitHub API Error:', error);
    return [];
  }
};

export const enrichJobsWithSkillMatch = (jobs, userSkills) => {
  const normalizedUserSkills = new Set(normalizeSkills(userSkills));

  return jobs.map((job) => {
    const text = `${job.title || ''} ${job.description || ''}`;
    const jobSkills = extractSkillsFromText(text);
    const matchedSkills = jobSkills.filter((skill) => normalizedUserSkills.has(skill));
    const missingSkills = jobSkills.filter((skill) => !normalizedUserSkills.has(skill));
    const matchScore = jobSkills.length ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;

    return {
      ...job,
      jobSkills,
      matchedSkills,
      missingSkills,
      matchScore,
    };
  });
};

export const generateCourseLinks = (skills) => {
  return skills.map(skill => ({
    id: `course-${skill}`,
    title: `Master ${skill} Specialization`,
    platform: 'Coursera',
    type: 'Course',
    url: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`
  }));
};

export const generateVideoLinks = (skills) => {
  return skills.map(skill => ({
    id: `video-${skill}`,
    title: `${skill} Crash Course for Developers`,
    platform: 'YouTube',
    type: 'Video',
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' tutorial dev')}`
  }));
};

export const generateDocLinks = (skills) => {
  return skills.map((skill) => ({
    id: `doc-${skill}`,
    title: `${skill.toUpperCase()} Documentation`,
    platform: 'MDN/Official',
    type: 'Docs',
    url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' official documentation')}`,
  }));
};
