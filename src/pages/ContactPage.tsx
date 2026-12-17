import PageContainer from "../components/PageContainer";
import Grid from '@mui/material/Grid';
import ContactDetails from '../components/ContactDetails';
import ContentCard from '../components/ContentCard';
import ContentSection from '../components/ContentSection';
import FeedbackForm from '../components/FeedbackForm';
import PageTitle from '../components/PageTitle';
import { contactInfo, contactPeople } from '../data/contact';
import type { FeedbackValues } from '../data/types';

// Stub submission handler. Replace with a real endpoint call (e.g. fetch POST) when available.
export async function submitFeedback(values: FeedbackValues): Promise<void> {
  void values;
  await Promise.resolve();
}

const roleLabels: Record<string, string> = {
  chairman: 'Chairman',
  secretary: 'Secretary',
};

export default function ContactPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Contact"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Contact' }]}
      />
      <Grid container spacing={{ xs: 2, md: 4 }}>
        <Grid item xs={12} md={5}>
          <ContentCard>
            <ContactDetails
              address={contactInfo.address}
              phone={contactInfo.phone}
              email={contactInfo.email}
            />
          </ContentCard>
          {contactPeople.map((person) => (
            <ContentCard key={person.role}>
              <ContentSection
                heading={roleLabels[person.role] ?? person.role}
                paragraphs={[
                  person.name,
                  ...(person.email ? [`Email: ${person.email}`] : []),
                  ...(person.phone ? [`Phone: ${person.phone}`] : []),
                ]}
              />
            </ContentCard>
          ))}
        </Grid>
        <Grid item xs={12} md={7}>
          <ContentCard>
            <ContentSection heading="Feedback" paragraphs={[]} />
            <FeedbackForm onSubmit={submitFeedback} />
          </ContentCard>
        </Grid>
      </Grid>
    </PageContainer>
  );
}
