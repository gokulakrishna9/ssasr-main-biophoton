import PageContainer from "../components/PageContainer";
import ContentCard from '../components/ContentCard';
import ContentSection from '../components/ContentSection';
import Grid from '@mui/material/Grid';
import DataTable from '../components/DataTable';
import PageTitle from '../components/PageTitle';
import { patrons, societyMembers, societyMembersIntro } from '../data/people';
import type { PersonRecord } from '../data/types';

const columns = ['Name', 'Designation', 'Institution'];
const toRows = (people: PersonRecord[]): string[][] =>
  people.map((p) => [p.name, p.designation, p.institution ?? '']);

export default function MembersPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Members/Patrons"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Members/Patrons' }]}
      />
      <Grid container spacing={{ xs: 2, md: 4 }}>
        <Grid item xs={12} md={6} xl={8}>
          <ContentCard>
            <ContentSection
              heading="Society Members"
              paragraphs={[societyMembersIntro]}
              columns={{ xs: 1, lg: 2 }}
            />
            <DataTable columns={columns} rows={toRows(societyMembers)} framed={false} />
          </ContentCard>
        </Grid>
        <Grid item xs={12} md={6} xl={4}>
          <ContentCard>
            <ContentSection heading="Patrons" paragraphs={[]} />
            <DataTable columns={columns} rows={toRows(patrons)} framed={false} />
          </ContentCard>
        </Grid>
      </Grid>
    </PageContainer>
  );
}
