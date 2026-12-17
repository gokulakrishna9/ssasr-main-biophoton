import PageContainer from "../components/PageContainer";
import ContentCard from '../components/ContentCard';
import ContentSection from '../components/ContentSection';
import Grid from '@mui/material/Grid';
import DataTable from '../components/DataTable';
import PageTitle from '../components/PageTitle';
import { advisors, researchTeam } from '../data/people';
import type { PersonRecord } from '../data/types';

const columns = ['Name', 'Designation', 'Institution'];
const toRows = (people: PersonRecord[]): string[][] =>
  people.map((p) => [p.name, p.designation, p.institution ?? '']);

export default function ResearchTeamPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Research Team"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Research Team' }]}
      />
      <Grid container spacing={{ xs: 2, md: 4 }}>
        <Grid item xs={12} md={6} xl={8}>
          <ContentCard dense>
            <ContentSection heading="Research Team" paragraphs={[]} />
            <DataTable columns={columns} rows={toRows(researchTeam)} framed={false} />
          </ContentCard>
        </Grid>
        <Grid item xs={12} md={6} xl={4}>
          <ContentCard dense>
            <ContentSection heading="Advisors" paragraphs={[]} />
            <DataTable columns={columns} rows={toRows(advisors)} framed={false} />
          </ContentCard>
        </Grid>
      </Grid>
    </PageContainer>
  );
}
