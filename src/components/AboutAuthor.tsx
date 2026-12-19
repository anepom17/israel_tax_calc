import React from 'react';
import { about } from '../content/about';
import { FEEDBACK_WEBHOOK_URL } from '../config';
import { FeedbackForm } from './FeedbackForm';

const isFilled = (text: string): boolean => text.trim() !== '' && !text.trim().startsWith('TODO');

export const AboutAuthor: React.FC = () => {
  const name = isFilled(about.name) ? about.name : '';
  const paragraphs = about.paragraphs.filter(isFilled);
  const projects = about.projects;
  const hasForm = FEEDBACK_WEBHOOK_URL !== '';
  const hasInfo = name !== '' || paragraphs.length > 0 || about.githubUrl !== '' || projects.length > 0;

  if (!hasInfo && !hasForm) return null;

  return (
    <section className="mt-6 rounded-xl bg-white p-4 shadow-md sm:p-6">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Об авторе</h2>
      <div className={`mt-4 grid gap-6 ${hasInfo && hasForm ? 'lg:grid-cols-2' : ''}`}>
        {hasInfo && (
          <div className="space-y-3 text-sm leading-relaxed text-slate-700">
            {name && <p className="font-semibold text-slate-900">{name}</p>}
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {about.githubUrl && (
              <p>
                <a
                  className="text-blue-700 underline hover:text-blue-900"
                  href={about.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </p>
            )}
            {projects.length > 0 && (
              <div>
                <h3 className="font-semibold text-slate-900">Другие проекты</h3>
                <ul className="mt-2 space-y-2">
                  {projects.map((project) => (
                    <li key={project.url}>
                      <a
                        className="font-medium text-blue-700 underline hover:text-blue-900"
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.title}
                      </a>
                      {project.description && <span> — {project.description}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {hasForm && (
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Написать автору</h3>
            <FeedbackForm />
          </div>
        )}
      </div>
    </section>
  );
};
