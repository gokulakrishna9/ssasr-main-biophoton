import PageContainer from "../components/PageContainer";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Typography from "@mui/material/Typography";
import ContentCard from "../components/ContentCard";
import PageTitle from "../components/PageTitle";
import ImageGallery from "../components/ImageGallery";
import { publications, publicationImages } from "../data/publications";

export default function PublicationsPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Publications"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Publications" }]}
      />
      <ContentCard>
        <List>
          {publications.map((pub) => (
            <ListItem key={pub.title} sx={{ display: "block" }}>
              <Typography variant="body1">{pub.title}</Typography>
              {pub.authors && pub.authors.length > 0 && (
                <Typography variant="body2" color="text.secondary">
                  {pub.authors.join(", ")}
                </Typography>
              )}
              {pub.link && (
                <Link href={pub.link} target="_blank" rel="noopener noreferrer">
                  View publication
                </Link>
              )}
            </ListItem>
          ))}
        </List>
      </ContentCard>
      <ContentCard>
        <ImageGallery items={publicationImages} />
      </ContentCard>
    </PageContainer>
  );
}
