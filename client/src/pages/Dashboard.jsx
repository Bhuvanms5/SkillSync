import React, { useEffect, useMemo, useState } from 'react';
import Button from '../components/Button';
import ResumeUpload from '../components/ResumeUpload';
import SkillsMap from '../components/SkillsMap';
import JobRecommendations from '../components/JobRecommendations';
import ResourceRecommendations from '../components/ResourceRecommendations';
import {
  SKILL_CATALOG,
  fetchJobsForDemo,
  getDemoJobs,
  fetchGithubLanguages,
  enrichJobsWithSkillMatch,
  generateCourseLinks,
  generateVideoLinks,
  generateDocLinks,
} from '../services/api';
import './Dashboard.css';

const STORAGE_KEY = 'skillsync_dashboard_v1';

const Dashboard = () => {
  const [skills, setSkills] = useState([]);
  const [resumeText, setResumeText] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [rawJobs, setRawJobs] = useState([]);
  const [jobSource, setJobSource] = useState('');
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingGithub, setLoadingGithub] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setSkills(parsed.skills || []);
      setResumeText(parsed.resumeText || '');
      setGithubUsername(parsed.githubUsername || '');
    } catch (error) {
      console.error('Storage parse error:', error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        skills,
        resumeText,
        githubUsername,
      }),
    );
  }, [skills, resumeText, githubUsername]);

  const resources = useMemo(() => {
    const topSkills = skills.slice(0, 6);
    return [
      ...generateCourseLinks(topSkills),
      ...generateVideoLinks(topSkills),
      ...generateDocLinks(topSkills),
    ];
  }, [skills]);

  const jobs = useMemo(() => {
    return enrichJobsWithSkillMatch(rawJobs, skills).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }, [rawJobs, skills]);

  const handleSkillsChange = ({ skills: nextSkills, resumeText: nextResumeText }) => {
    setSkills(nextSkills);
    setResumeText(nextResumeText);
  };

  const importGithubSkills = async () => {
    setLoadingGithub(true);
    const githubSkills = await fetchGithubLanguages(githubUsername.trim());
    setSkills((prev) => [...new Set([...prev, ...githubSkills])]);
    setLoadingGithub(false);
  };

  const applyScoredJobs = (rawJobs, source) => {
    const safeJobs = Array.isArray(rawJobs) ? rawJobs : [];
    setRawJobs(safeJobs);
    setJobSource(source);
  };

  const loadJobs = async () => {
    setLoadingJobs(true);
    try {
      const result = await fetchJobsForDemo(8);
      applyScoredJobs(result.jobs, result.source || 'demo');
    } catch (error) {
      console.error('Failed to load jobs, switching to demo:', error);
      applyScoredJobs(getDemoJobs(8), 'demo');
    } finally {
      setLoadingJobs(false);
    }
  };

  const loadDemoJobs = () => {
    applyScoredJobs(getDemoJobs(8), 'demo');
  };

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dashboard-page animate-fade-in">
      <header className="dashboard-header">
        <h1>SkillSync Dashboard</h1>
        <p>Upload resume text, enrich with GitHub, and view matched remote jobs with targeted resources.</p>
      </header>

      <section className="dashboard-grid">
        <ResumeUpload onSkillsChange={handleSkillsChange} initialText={resumeText} />
        <SkillsMap skills={skills} catalog={SKILL_CATALOG} />
      </section>

      <section className="dashboard-social">
        <input
          value={githubUsername}
          onChange={(e) => setGithubUsername(e.target.value)}
          placeholder="GitHub username"
          className="dashboard-input"
        />
        <Button onClick={importGithubSkills} disabled={!githubUsername || loadingGithub}>
          {loadingGithub ? 'Loading GitHub...' : 'Import GitHub Skills'}
        </Button>
        <Button variant="secondary" onClick={loadJobs} disabled={loadingJobs}>
          {loadingJobs ? 'Loading Jobs...' : 'Get Job Matches'}
        </Button>
        <Button variant="outline" onClick={loadDemoJobs} disabled={loadingJobs}>
          Load Demo Jobs
        </Button>
        {jobSource ? (
          <span className="dashboard-source">
            Source: {jobSource === 'api' ? 'Live API' : 'Demo Data'} ({jobs.length} jobs)
          </span>
        ) : null}
      </section>

      <section className="dashboard-grid">
        <JobRecommendations jobs={jobs} loading={loadingJobs} />
        <ResourceRecommendations resources={resources} />
      </section>
    </div>
  );
};

export default Dashboard;
