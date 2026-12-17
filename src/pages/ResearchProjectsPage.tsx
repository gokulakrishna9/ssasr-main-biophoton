import PageContainer from "../components/PageContainer";
import Typography from "@mui/material/Typography";
import PageTitle from "../components/PageTitle";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import {
  researchProjects,
  researchProjectsIntro,
  researchProjectsListIntro,
} from "../data/research";

export default function ResearchProjectsPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Research Projects"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Research Projects" }]}
      />
      <ContentCard>
        <ContentSection paragraphs={[researchProjectsIntro, researchProjectsListIntro]} />
      </ContentCard>
      {researchProjects.map((project, i) => (
        <ContentCard component="section" key={project.title}>
          <Typography variant="h2" gutterBottom>
            {`${i + 1}. ${project.title}`}
          </Typography>
          <Typography variant="body1" paragraph>
            {project.description}
          </Typography>
        </ContentCard>
      ))}
    </PageContainer>
  );
}
