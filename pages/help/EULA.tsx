import React from 'react';
import Card from '../../components/common/Card';
import { useLocalization } from '../../context/LocalizationContext';

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">{title}</h2>
    <div className="prose prose-slate dark:prose-invert max-w-none text-sm">
      {children}
    </div>
  </div>
);

const EULA: React.FC = () => {
  const { t } = useLocalization();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('eula')}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{t('eula_last_updated_prefix')}{new Date().toLocaleDateString()}</p>
      </header>
      <Card>
        <p className="text-sm mb-4">{t('eula_intro_p1')}</p>
        
        <Section title={t('eula_section1_title')}>
          <p>{t('eula_section1_p1')}</p>
        </Section>
        <Section title={t('eula_section2_title')}>
          <p>{t('eula_section2_p1')}</p>
          <ul>
            <li>{t('eula_section2_li1')}</li>
            <li>{t('eula_section2_li2')}</li>
          </ul>
        </Section>
        <Section title={t('eula_section3_title')}>
          <p>{t('eula_section3_p1')}</p>
        </Section>
      </Card>
    </div>
  );
};

export default EULA;