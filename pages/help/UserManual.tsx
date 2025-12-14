import React from 'react';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import { useLocalization } from '../../context/LocalizationContext';

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 border-b-2 border-primary/50 pb-2 mb-4" dangerouslySetInnerHTML={{ __html: title }}></h2>
    <div className="prose prose-slate dark:prose-invert max-w-none">
      {children}
    </div>
  </div>
);

const UserManual: React.FC = () => {
  const { t } = useLocalization();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('user_manual')}</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{t('user_manual_subtitle')}</p>
            </div>
            <a 
                href="/user-manual.pdf" 
                download
                className="mt-4 md:mt-0 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center space-x-2 flex-shrink-0"
            >
                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v4.59L7.3 9.24a.75.75 0 00-1.1 1.02l3.25 3.5a.75.75 0 001.1 0l3.25-3.5a.75.75 0 10-1.1-1.02l-1.95 2.1V6.75z" clipRule="evenodd" /></svg></Icon>
                <span>{t('user_manual_download_pdf')}</span>
            </a>
        </header>

      <Card>
        <Section title={t('user_manual_section1_title')}>
          <p>{t('user_manual_section1_p1')}</p>
        </Section>
        
        <Section title={t('user_manual_section2_title')}>
          <p>{t('user_manual_section2_p1')}</p>
          <p>{t('user_manual_section2_p2')}</p>
          <ul>
            <li dangerouslySetInnerHTML={{ __html: t('user_manual_section2_li1') }} />
            <li dangerouslySetInnerHTML={{ __html: t('user_manual_section2_li2') }} />
            <li dangerouslySetInnerHTML={{ __html: t('user_manual_section2_li3') }} />
            <li dangerouslySetInnerHTML={{ __html: t('user_manual_section2_li4') }} />
            <li dangerouslySetInnerHTML={{ __html: t('user_manual_section2_li5') }} />
          </ul>
        </Section>
        
        <Section title={t('user_manual_section3_title')}>
          <p>{t('user_manual_section3_p1')}</p>
          <ol>
            <li>{t('user_manual_section3_ol1')}</li>
            <li>{t('user_manual_section3_ol2')}</li>
            <li>{t('user_manual_section3_ol3')}</li>
            <li>{t('user_manual_section3_ol4')}</li>
            <li>{t('user_manual_section3_ol5')}</li>
          </ol>
        </Section>
        
        <Section title={t('user_manual_section4_title')}>
            <p dangerouslySetInnerHTML={{ __html: t('user_manual_section4_p1') }} />
        </Section>
      </Card>
    </div>
  );
};

export default UserManual;