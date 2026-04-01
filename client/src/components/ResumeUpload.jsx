import React, { useCallback, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import Card from './Card';
import Button from './Button';
import { extractSkillsFromText } from '../services/api';

GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

const ResumeUpload = ({ onSkillsChange, initialText = '' }) => {
  const [resumeText, setResumeText] = useState(initialText);
  const [manualSkills, setManualSkills] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');

  const extractedSkills = useMemo(() => extractSkillsFromText(resumeText), [resumeText]);

  const combinedSkills = useMemo(() => {
    const fromManual = manualSkills
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    return [...new Set([...extractedSkills, ...fromManual])];
  }, [extractedSkills, manualSkills]);

  const readPdfFile = async (file) => {
    const bytes = await file.arrayBuffer();
    const doc = await getDocument({ data: bytes }).promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .trim();
      if (pageText) pages.push(pageText);
    }

    return pages.join('\n\n');
  };

  const handleFile = useCallback(async (file) => {
    if (!file) return;

    setUploadError('');
    setUploadStatus(`Parsing ${file.name}...`);

    try {
      const lowerName = file.name.toLowerCase();
      let parsedText = '';

      if (file.type === 'application/pdf' || lowerName.endsWith('.pdf')) {
        parsedText = await readPdfFile(file);
      } else if (
        file.type.includes('text') ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md')
      ) {
        parsedText = await file.text();
      } else {
        throw new Error('Unsupported file type. Upload PDF, TXT, or MD.');
      }

      if (!parsedText.trim()) {
        throw new Error('No readable text found in this file.');
      }

      setResumeText(parsedText);
      setUploadStatus(`Loaded ${file.name}`);
    } catch (error) {
      setUploadStatus('');
      setUploadError(error.message || 'Failed to parse file.');
    }
  }, []);

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles?.[0];
      await handleFile(file);
    },
    [handleFile],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt', '.md'],
    },
  });

  const applySkills = () => {
    onSkillsChange({
      resumeText,
      skills: combinedSkills,
    });
  };

  return (
    <Card>
      <h3>Resume Input</h3>
      <p>Paste resume text or upload PDF/TXT/MD to extract skills.</p>

      <div
        {...getRootProps()}
        style={{
          marginTop: '1rem',
          border: '1px dashed var(--color-border)',
          borderRadius: '12px',
          padding: '0.9rem',
          background: isDragActive ? 'rgba(0,229,255,0.08)' : 'rgba(255,255,255,0.02)',
          cursor: 'pointer',
        }}
      >
        <input {...getInputProps()} />
        <p>{isDragActive ? 'Drop file here...' : 'Drag and drop resume here, or click to upload'}</p>
      </div>

      <textarea
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
        placeholder="Paste resume content here..."
        rows={8}
        style={{
          width: '100%',
          marginTop: '1rem',
          borderRadius: '12px',
          padding: '0.75rem',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
        }}
      />

      {uploadStatus ? <p style={{ marginTop: '0.5rem', color: '#00e5ff' }}>{uploadStatus}</p> : null}
      {uploadError ? <p style={{ marginTop: '0.5rem', color: '#ff7b7b' }}>{uploadError}</p> : null}

      <input
        value={manualSkills}
        onChange={(e) => setManualSkills(e.target.value)}
        placeholder="Add extra skills (comma separated)"
        style={{
          width: '100%',
          marginTop: '0.75rem',
          borderRadius: '12px',
          padding: '0.75rem',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
        }}
      />

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {combinedSkills.map((skill) => (
          <span
            key={skill}
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: '9999px',
              padding: '0.2rem 0.6rem',
              fontSize: '0.9rem',
              background: 'rgba(65, 105, 225, 0.12)',
            }}
          >
            {skill}
          </span>
        ))}
      </div>

      <div style={{ marginTop: '1rem' }}>
        <Button onClick={applySkills}>Apply Skills</Button>
      </div>
    </Card>
  );
};

export default ResumeUpload;
