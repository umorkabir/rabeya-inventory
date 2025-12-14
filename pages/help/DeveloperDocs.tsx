import React from 'react';
import Card from '../../components/common/Card';
import { useLocalization } from '../../context/LocalizationContext';

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 border-b-2 border-primary/50 pb-2 mb-4">{title}</h2>
    <div className="prose prose-slate dark:prose-invert max-w-none">
      {children}
    </div>
  </div>
);

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg text-sm overflow-x-auto">
        <code>
            {children}
        </code>
    </pre>
);

const DeveloperDocs: React.FC = () => {
  const { t } = useLocalization();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <header>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('dev_docs')}</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-400">{t('dev_docs_subtitle')}</p>
        </header>

      <Card>
        <Section title={t('dev_docs_section1_title')}>
          <p>{t('dev_docs_section1_p1')}</p>
          <p dangerouslySetInnerHTML={{ __html: t('dev_docs_section1_p2') }} />
        </Section>
        
        <Section title={t('dev_docs_section2_title')}>
          <p dangerouslySetInnerHTML={{ __html: t('dev_docs_section2_p1') }} />
          <CodeBlock>
            {`Authorization: Bearer YOUR_API_KEY`}
          </CodeBlock>
        </Section>
        
        <Section title={t('dev_docs_section3_title')}>
          <h3 className="text-xl font-semibold mt-4 mb-2">{t('dev_docs_section3_h3_1')}</h3>
          <p>{t('dev_docs_section3_p1')}</p>
          <CodeBlock>
            {`GET /products`}
          </CodeBlock>
          <h4 className="font-semibold mt-2">{t('dev_docs_section3_h4_1')}</h4>
          <CodeBlock>
{`[
  {
    "id": "prod-1",
    "name": "Tylenol Extra Strength",
    "brand": "Johnson & Johnson",
    "variations": [
      {
        "id": "var-1",
        "name": "50 Caplets",
        "sku": "TYL500-50",
        "mrp": 10.99,
        "stock": 25
      }
    ]
  }
]`}
          </CodeBlock>
        </Section>
        
      </Card>
    </div>
  );
};

export default DeveloperDocs;