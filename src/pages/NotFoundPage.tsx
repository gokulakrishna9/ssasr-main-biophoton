import PageContainer from "../components/PageContainer";
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import ContentCard from '../components/ContentCard';
import PageTitle from '../components/PageTitle';

export default function NotFoundPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Page Not Found"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Page Not Found' }]}
      />
      <ContentCard>
        <Typography paragraph>The page you are looking for does not exist.</Typography>
        <Link component={RouterLink} to="/">
          Return to Home
        </Link>
      </ContentCard>
    </PageContainer>
  );
}
