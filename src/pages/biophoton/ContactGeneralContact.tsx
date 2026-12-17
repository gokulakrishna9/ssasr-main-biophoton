import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Alert, Box, Button, Card, CardContent, Link, Stack, TextField, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import type { TextFieldProps } from '@mui/material/TextField';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import homeContent from '../../data/biophoton/homeContent';

type FieldKey = 'name' | 'email' | 'subject' | 'message';
type FormValues = Record<FieldKey, string>;
type FormErrors = Partial<Record<FieldKey, string>>;

const EMPTY: FormValues = { name: '', email: '', subject: '', message: '' };
const LABELS: Record<FieldKey, string> = { name: 'Name', email: 'Email', subject: 'Subject', message: 'Message' };

const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {};
  (Object.keys(LABELS) as FieldKey[]).forEach((key) => {
    if (!values[key].trim()) errors[key] = `${LABELS[key]} is required`;
  });
  if (!errors.email && !values.email.includes('@')) {
    errors.email = 'Email must contain "@"';
  }
  return errors;
};

const ContactGeneralContact = () => {
  const { address, phone, email } = homeContent.contactInfo;
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (key: FieldKey) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
    setValues(EMPTY);
  };

  const field = (key: FieldKey, extra: TextFieldProps = {}) => {
    const helperId = `contact-${key}-helper`;
    return (
      <TextField
        id={`contact-${key}`}
        label={LABELS[key]}
        value={values[key]}
        onChange={handleChange(key)}
        required
        fullWidth
        error={Boolean(errors[key])}
        helperText={errors[key] || ''}
        inputProps={errors[key] ? { 'aria-describedby': helperId } : {}}
        FormHelperTextProps={{ id: helperId }}
        {...extra}
      />
    );
  };

  return (
    <PageShell
      title="General Contact"
      subtitle="Get in touch with the Sai Society for Advanced Scientific Research."
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }, { label: 'General Contact' }]}
    >
      <Grid container spacing={4}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>Contact details</Typography>
              <Box component="address" sx={{ fontStyle: 'normal', lineHeight: 1.8 }}>
                <Typography>{address}</Typography>
                <Typography>
                  Phone:{' '}
                  <Link href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</Link>
                </Typography>
                <Typography>
                  Email: <Link href={`mailto:${email}`}>{email}</Link>
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <ContentCard>
          <Box component="form" noValidate onSubmit={handleSubmit} aria-label="Contact form">
            <Stack spacing={2}>
              {submitted && (
                <Alert severity="success">Thank you. Your message has been recorded.</Alert>
              )}
              <Alert severity="info">
                This form does not send email yet. To reach us now, write to{' '}
                <Link href={`mailto:${email}`}>{email}</Link>.
              </Alert>
              {field('name')}
              {field('email', { type: 'email' })}
              {field('subject')}
              {field('message', { multiline: true, minRows: 5 })}
              <Box>
                <Button type="submit" variant="contained" disableElevation>Send message</Button>
              </Box>
            </Stack>
          </Box>
          </ContentCard>
        </Grid>
      </Grid>
    </PageShell>
  );
};

export default ContactGeneralContact;
