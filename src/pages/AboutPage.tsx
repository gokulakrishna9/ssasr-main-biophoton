import PageContainer from "../components/PageContainer";
import ContentCard from '../components/ContentCard';
import ContentSection from '../components/ContentSection';
import PageTitle from '../components/PageTitle';
import { societyInfo } from '../data/society';

export default function AboutPage() {
  return (
    <PageContainer>
      <PageTitle
        title="About SSASR"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'About SSASR' }]}
      />
      <ContentCard>
        <ContentSection
          heading={societyInfo.name}
          paragraphs={[
            `Society Reg. No: ${societyInfo.regNumber}`,
            `Registered on ${societyInfo.regDate}`,
          ]}
        />
      </ContentCard>
      <ContentCard>
        <ContentSection heading="Motivation" paragraphs={[societyInfo.motivation]} />
      </ContentCard>
      <ContentCard>
        <ContentSection paragraphs={societyInfo.aboutParagraphs} columns={{ xs: 1, lg: 2 }} />
      </ContentCard>
    </PageContainer>
  );
}
