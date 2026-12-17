import Box from '@mui/material/Box';
import PageContainer from './PageContainer';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import type { ContactInfo, RelatedSite } from '../data/types';
import ContactDetails from './ContactDetails';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface SiteFooterProps extends WithSx {
  contact: ContactInfo;
  relatedSites: RelatedSite[];
  contactHeading?: string;
  relatedSitesHeading?: string;
}

export default function SiteFooter({
  contact,
  relatedSites,
  contactHeading,
  relatedSitesHeading,
  sx,
}: SiteFooterProps) {
  const headingSx = {
    fontFamily: 'inherit',
    fontSize: '1rem',
    fontWeight: 'normal',
    fontStyle: 'normal',
    color: 'common.white',
  } as const;

  return (
    <Box
      component="footer"
      sx={mergeSx(
        {
          bgcolor: 'grey.900',
          color: 'common.white',
          py: 1.5,
          '& p, & address, & li, & .MuiTypography-body1': { color: 'grey.600' },
          '& .MuiTypography-body1, & .MuiListItem-root, & address': { fontSize: '0.875rem', lineHeight: 1.5 },
          '& a': { color: 'grey.600', textDecoration: 'none' },
          '& a:hover': { color: 'primary.main' },
        },
        sx,
      )}
    >
      <PageContainer>
        <Grid container spacing={{ xs: 2, lg: 4 }} sx={{ alignItems: { lg: 'flex-end' } }}>
          <Grid item xs={12} lg={4}>
            {contactHeading && (
              <Typography variant="h6" component="h2" sx={headingSx}>
                {contactHeading}
              </Typography>
            )}
            <ContactDetails
              address={contact.address}
              phone={contact.phone}
              email={contact.email}
              sx={{ my: 0, '& p': { mb: 0 } }}
            />
          </Grid>
          <Grid item xs={12} lg={5}>
            {relatedSitesHeading && (
              <Typography variant="h6" component="h2" sx={headingSx}>
                {relatedSitesHeading}
              </Typography>
            )}
            <List dense disablePadding sx={{ columnCount: { xs: 1, sm: 2, lg: 3 }, columnGap: 3 }}>
              {relatedSites.map((site) => (
                <ListItem
                  key={site.url}
                  disableGutters
                  sx={{ breakInside: 'avoid', boxSizing: 'border-box' }}
                >
                  <Link href={site.url} target="_blank" rel="noopener noreferrer">
                    {site.label}
                  </Link>
                </ListItem>
              ))}
            </List>
          </Grid>
          <Grid
            item
            xs={12}
            lg={3}
            sx={{ fontSize: '13px', opacity: 0.5, textAlign: { xs: 'center', lg: 'right' } }}
          >
            &copy; {new Date().getFullYear()} SSASR
          </Grid>
        </Grid>
      </PageContainer>
    </Box>
  );
}