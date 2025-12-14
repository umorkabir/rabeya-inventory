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

const PrivacyPolicy: React.FC = () => {
  const { t } = useLocalization();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('privacy_policy')}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{t('privacy_policy_last_updated_prefix')}{new Date().toLocaleDateString()}</p>
      </header>
      <Card>
        <Section title={t('privacy_policy_section1_title')}>
          <p>{t('privacy_policy_section1_p1')}</p>
        </Section>
        <Section title={t('privacy_policy_section2_title')}>
          <p>{t('privacy_policy_section2_p1')}</p>
        </Section>
        <Section title={t('privacy_policy_section3_title')}>
          <p>{t('privacy_policy_section3_p1')}</p>
        </Section>
        <Section title={t('privacy_policy_section4_title')}>
          <p>{t('privacy_policy_section4_p1')}</p>
        </Section>
      </Card>
    </div>
  );
};

export default PrivacyPolicy;