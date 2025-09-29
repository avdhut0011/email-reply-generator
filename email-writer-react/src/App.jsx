import { useState } from 'react'
import './App.css'
import { Box, Button, CircularProgress, Container, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import axios from 'axios';

function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [generatedReply, setGeneratedReply] = useState(''); // ✅ Fixed typo: was generatedRely
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
     const response = await axios.post('http://localhost:8080/api/email/generate', {
  emailcontent: emailContent, // ✅ correct key
  tone: tone
});

      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data, null, 2));
    } catch (error) {
      setError('Failed to generate email reply. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant='h3' component='h1' gutterBottom> {/* ✅ Fixed typo: guutterBottom */}
        Email Reply Generator
      </Typography>

      <Box>
        <TextField
          fullWidth
          multiline
          rows={6}
          variant='outlined'
          label='Original Email Content'
          value={emailContent || ''}
          onChange={(e) => setEmailContent(e.target.value)}
          sx={{ mb: 2 }}
        />
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Tone(Optional)</InputLabel>
          <Select
            value={tone || ''}
            label={"Tone(Optional)"}
            onChange={(e) => setTone(e.target.value)}
          >
            <MenuItem value=""></MenuItem>
            <MenuItem value="Formal">Professional</MenuItem>
            <MenuItem value="Informal">Casual</MenuItem>
            <MenuItem value="Friendly">Friendly</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={!emailContent || loading}
          fullWidth>
          {loading ? <CircularProgress size={24} /> : "Generate Reply"}
        </Button>
      </Box>

      {error && (
        <Typography color='error' sx={{ mt: 2 }}>
          {error}
        </Typography>
      )}

      {generatedReply && ( // ✅ Fixed: was generatedRely
        <Box sx={{ mt: 4 }}>
          <Typography variant='h6' gutterBottom>
            Generated Reply:
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={6}
            variant='outlined'
            value={generatedReply || ''} // ✅ Fixed: was generatedRely
            InputProps={{
              readOnly: true
            }}
          />
          <Button
            variant='contained'
            sx={{ mt: 2 }}
            onClick={() => {
              navigator.clipboard.writeText(generatedReply); // ✅ Fixed: was generatedRely
            }}>
            Copy to Clipboard
          </Button>
        </Box>
      )}
    </Container>
  )
}

export default App
