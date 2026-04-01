import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import Card from './Card';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const SkillsMap = ({ skills, catalog }) => {
  const labels = catalog;
  const values = labels.map((item) => (skills.includes(item) ? 1 : 0));

  const data = {
    labels,
    datasets: [
      {
        label: 'Current Skills',
        data: values,
        fill: true,
        backgroundColor: 'rgba(65, 105, 225, 0.2)',
        borderColor: '#4169E1',
        pointBackgroundColor: '#00e5ff',
      },
    ],
  };

  const options = {
    scales: {
      r: {
        min: 0,
        max: 1,
        ticks: { stepSize: 1, display: false },
        pointLabels: { color: '#ffffff' },
        grid: { color: 'rgba(255,255,255,0.15)' },
      },
    },
    plugins: {
      legend: { labels: { color: '#ffffff' } },
    },
  };

  return (
    <Card>
      <h3>Skills Map</h3>
      <p>Presence-based radar map (0/1) from extracted and manual skills.</p>
      <div style={{ maxHeight: '360px' }}>
        <Radar data={data} options={options} />
      </div>
    </Card>
  );
};

export default SkillsMap;
