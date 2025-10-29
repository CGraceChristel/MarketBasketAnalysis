import React, { useState } from 'react';
import { Container, Box, Button, Typography } from '@mui/material';
import UploadArea from './components/UploadArea';
import AnalysisPanel from './components/AnalysisPanel';
import ChatbotWidget from './components/ChatbotWidget';
import ErrorBoundary from './components/ErrorBoundary';
import banner from './assets/banner.jpg'; 
export default function App() {
  const [transactions, setTransactions] = useState(null);
  const [meta, setMeta] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const handleDataParsed = ({ transactions, meta }) => {
    setTransactions(transactions);
    setMeta(meta);
    setShowResults(false);
  };

  return (
    <ErrorBoundary>
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Typography variant="overline" color="text.secondary">Market Basket Analysis System </Typography>
        {/* Top hero / initial screen */}
        {!transactions && (
          <Box sx={{ textAlign: 'center', mt: 6, background: 'transparent' }}>
            <img
            src={banner}            alt="Banner"
            style={{ maxWidth: '50%', height: '450px', borderRadius: 5 }}
            />
            <Typography variant="h6" sx={{ mt: 3, whiteSpace: 'pre-line' }}>
              {"Drop your dataset below and get instant market analysis results.\nUpload your transactions file and choose your analysis type.\nGet Descriptive, Predictive, and Differential MBA insights quickly!"}
            </Typography>

            <UploadArea onDataParsed={handleDataParsed} />
          </Box>
        )}

        {/* After upload: show preview + Generate Results button */}
        {transactions && !showResults && (
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Typography>Parsed {transactions.length} transactions.</Typography>
            <Button variant="contained" sx={{ mt: 2 }} onClick={() => setShowResults(true)}>
              Generate Results
            </Button>
            <Button variant="text" sx={{ mt: 2, ml: 2 }} onClick={() => { setTransactions(null); setMeta(null); }}>
              Upload another file
            </Button>
          </Box>
        )}

        {/* Results view: 2/3 left = accordions, 1/3 right = chatbot */}
        {showResults && (
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mt: 4 }}>
   <Box sx={{ flex: 2 }}>
     {transactions && meta ? <AnalysisPanel transactions={transactions} meta={meta} /> : null}
   </Box>
   <Box sx={{ flex: 1 }}>
     {transactions && meta ? <ChatbotWidget transactions={transactions} meta={meta} /> : null}
   </Box>
 </Box>
 
        )}
      </Container>
    </ErrorBoundary>
  );
}
