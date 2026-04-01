import React from 'react';
import Card from './Card';
import './ResourceRecommendations.css';

const ResourceRecommendations = ({ resources }) => {
  return (
    <Card className="resources-card">
      <h3 className="resources-title">Learning Resources</h3>
      {resources.length === 0 ? <p>Add skills to generate resources.</p> : null}
      <div className="resources-list">
        {resources.map((item) => (
          <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="resource-link">
            <div className="resource-title">{item.title}</div>
            <div className="resource-meta">{item.platform} • {item.type}</div>
          </a>
        ))}
      </div>
    </Card>
  );
};

export default ResourceRecommendations;
