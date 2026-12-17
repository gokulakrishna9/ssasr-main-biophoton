import { useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import type { FeedbackValues } from '../data/types';
import { isValidEmail } from '../utils/validation';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface FeedbackFormProps extends WithSx {
  onSubmit: (values: FeedbackValues) => Promise<void>;
}

type Status = 'idle' | 'submitting' | 'success' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    boxShadow: 'none',
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
    '& fieldset': { border: 'none' },
    '&.Mui-focused': { borderBottomColor: 'primary.main', boxShadow: 'none' },
  },
};

const EMPTY: FeedbackValues = { name: '', email: '', subject: '', message: '' };

export default function FeedbackForm({ onSubmit, sx }: FeedbackFormProps) {
  const [values, setValues] = useState<FeedbackValues>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');

  const setField = (field: keyof FeedbackValues) => (e: { target: { value: string } }) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (values.name.trim() === '') next.name = 'Name is required';
    if (values.email.trim() === '') next.email = 'Email is required';
    else if (!isValidEmail(values.email)) next.email = 'Please enter a valid email address';
    if (values.message.trim() === '') next.message = 'Message is required';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus('idle');
      return;
    }
    setStatus('submitting');
    try {
      await onSubmit({ ...values });
      setValues(EMPTY);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit}
      aria-label="Feedback form"
      sx={mergeSx({ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }, sx)}
    >
      <TextField
        sx={fieldSx}
        label="Name"
        name="name"
        required
        value={values.name}
        onChange={setField('name')}
        error={Boolean(errors.name)}
        helperText={errors.name}
      />
      <TextField
        sx={fieldSx}
        label="Email"
        name="email"
        type="email"
        required
        value={values.email}
        onChange={setField('email')}
        error={Boolean(errors.email)}
        helperText={errors.email}
      />
      <TextField
        sx={fieldSx}
        label="Subject"
        name="subject"
        value={values.subject}
        onChange={setField('subject')}
      />
      <TextField
        sx={fieldSx}
        label="Message"
        name="message"
        required
        multiline
        minRows={4}
        value={values.message}
        onChange={setField('message')}
        error={Boolean(errors.message)}
        helperText={errors.message}
      />
      {status === 'success' && (
        <Alert severity="success">Thank you! Your feedback has been submitted.</Alert>
      )}
      {status === 'error' && (
        <Alert severity="error">
          Sorry, your feedback could not be submitted. Please try again.
        </Alert>
      )}
      <Box>
        <Button type="submit" variant="contained" color="primary" disabled={status === 'submitting'}>
          Submit
        </Button>
      </Box>
    </Box>
  );
}
