import { Step, StepContent, StepLabel, Stepper, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import news from '../../data/biophoton/news';
import type { NewsItem } from '../../data/biophoton/types';

const fmt = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const findNews = (id: string) => news.find((n) => n.id === id);

const staticItems = [
  { date: '2014-09-20', label: 'Sep 2014: SSASR founded', text: 'Established on 20 September 2014 and registered on 25 September 2014, under the guidance of Bhagawan Sri Sathya Sai Baba.' },
  { date: '2014-10-01', label: '2014–15: Exploratory research', text: 'Exploratory research led to the Thought-to-Speech project. The team visited Prof. Roeland van Wijk (Meluna Research, Netherlands) and Prof. Masaki Kobayashi (Tohoku Institute of Technology, Japan).' },
  { date: '2018-01-01', label: 'Jan 2018: BPE Lab fully operational', text: 'The Biophoton Electrophysiology (BPE) Lab became fully operational at Sathya Sai Grama.' },
];

const items = [
  ...staticItems,
  ...['upe-webinar-2024', 'arabidopsis-publication-2025', 'palacky-mou-2026']
    .map(findNews)
    .filter((n): n is NewsItem => Boolean(n))
    .map((n) => ({
      date: n.date,
      label: `${fmt(n.date)}: ${n.title}`,
      text: n.summary,
    })),
].sort((a, b) => a.date.localeCompare(b.date));

const AboutSSASRHistory = () => (
  <PageShell title="History" subtitle="Key milestones since 2014">
    <ContentCard dense>
      <Stepper
        orientation="vertical"
        activeStep={-1}
        nonLinear
        sx={{ '& .MuiStepConnector-line': { minHeight: 16 } }}
      >
        {items.map((item) => (
          <Step key={item.label} active expanded>
            <StepLabel>{item.label}</StepLabel>
            <StepContent>
              <Typography variant="body2">{item.text}</Typography>
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </ContentCard>
  </PageShell>
);

export default AboutSSASRHistory;
