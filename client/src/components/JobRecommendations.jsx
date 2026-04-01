import React from 'react';
import Card from './Card';
import './JobRecommendations.css';

const JobRecommendations = ({ jobs, loading }) => {
  return (
    <Card className="jobs-card">
      <h3 className="jobs-title">Job Recommendations</h3>
      {loading ? <p>Loading jobs...</p> : null}
      {!loading && jobs.length === 0 ? <p>No jobs loaded yet.</p> : null}
      <div className="jobs-list">
        {jobs.map((job) => (
          <div key={job.id} className="job-item">
            <a href={job.url} target="_blank" rel="noreferrer" className="job-title">
              {job.title}
            </a>
            <p className="job-company">{job.company_name || 'Unknown company'}</p>
            <div className="job-meta">
              {typeof job.matchScore === 'number' ? (
                <p>
                  <span className="job-label">Match:</span> {job.matchScore}%
                </p>
              ) : null}
              {job.matchedSkills?.length ? (
                <p>
                  <span className="job-label">Matched:</span> {job.matchedSkills.join(', ')}
                </p>
              ) : null}
              {job.missingSkills?.length ? (
                <p>
                  <span className="job-label">Missing:</span> {job.missingSkills.join(', ')}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default JobRecommendations;
