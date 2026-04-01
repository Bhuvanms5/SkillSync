import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, Map, Target } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page animate-fade-in">
      <section className="hero-section">
        <h1 className="hero-title">
          Map Your Career.<br />
          <span className="text-primary-gradient">Accelerate Your Future.</span>
        </h1>
        <p className="hero-subtitle">
          Upload your resume and connect your social links. Our AI engine instantly plots your skills, highlights gaps for specific roles, and curates personalized resources.
        </p>
        <div className="hero-cta">
          <Button size="lg" onClick={() => navigate('/dashboard')}>
            Get Started <ArrowRight size={20} />
          </Button>
        </div>
      </section>

      <section className="features-section">
        <h2 className="section-title">How It Works</h2>
        <div className="features-grid">
          <Card className="feature-card">
            <div className="feature-icon"><Activity /></div>
            <h3>Intelligent Parsing</h3>
            <p>We analyze your resume alongside GitHub and LinkedIn activity to build a comprehensive profile.</p>
          </Card>
          <Card className="feature-card">
            <div className="feature-icon"><Map /></div>
            <h3>Visual Skill Maps</h3>
            <p>See exactly where you stand with dynamic radar charts comparing you against real job postings.</p>
          </Card>
          <Card className="feature-card">
            <div className="feature-icon"><Target /></div>
            <h3>Targeted Growth</h3>
            <p>Get instant recommendations for videos, articles, and documentation to bridge your skill gaps.</p>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
