import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
  Chip,
  CircularProgress,
  Box,
  Divider
} from '@mui/material';
import { descriptiveMBA, predictiveMBA } from '../utils/mbaAnalysis';

const API_BASE = "http://localhost:5000"; // Change if needed

// Fallback questions per category
const FALLBACK_QUESTIONS = {
  overview: [
    // { id: 1, q: "Which products have the strongest associations overall?" },
    { id: 2, q: "Which category shows the most cross-selling opportunities?" },
    { id: 3, q: "Which items should be bundled together for promotions?" },
    { id: 4, q: "Which items could increase sales if offered together?" }
  ],
  trends: [
    { id: 2, q: "Which items are trending?" },
    { id: 3, q: "Which product relationships are new or emerging?" },
    { id: 5, q: "How do associations change over time?" },
    // { id: 6, q: "Which product relationships are new or emerging?" }
  ],
  explain: [
    { id: 7, q: "What’s the difference between support and lift?" },
    { id: 8, q: "Suggest a marketing campaign based on the results." },
    { id: 9, q: "How can I use this data for inventory management?" },
    { id: 10, q: "What are the most profitable item pairs for cross-promotion?" }
  ]
};
const EXPLAIN_ANSWERS = {
  7: "Support measures how frequently items appear together in transactions, while lift indicates how much more often items occur together than expected if they were independent.",
  8: "Based on these results, you could run a targeted marketing campaign for products that appear together frequently.",
  9: "You can adjust inventory by identifying which products are often bought together and ensuring stock levels match demand.",
  10: "Most profitable item pairs for cross-promotion are those with high lift and confidence values, meaning they sell well together."
};

// Static answers for trends questions (except Q2 & Q3)
const TREND_ANSWERS = {
  5: "You can analyze how associations between products evolve over time by grouping transactions monthly or quarterly.",
  6: "New or emerging product relationships are those item pairs whose support or confidence increased significantly in recent periods."
};

export default function ChatbotWidget({ transactions = [], transactionDates = [] }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const [answerPayload, setAnswerPayload] = useState(null);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [error, setError] = useState(null);
  const [manualInput, setManualInput] = useState('');

  // Load categories on mount
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch(`${API_BASE}/categories`);
        if (!res.ok) throw new Error('categories fetch failed');
        const data = await res.json();
        setCategories(data.categories || ['trends','explain']);
      } catch (err) {
        setCategories(['trends','explain']);
        // setCategories(['Trends','Explain','explain']);
      }
    }
    fetchCategories();
  }, []);

  // When category changes, load questions
  useEffect(() => {
    if (!selectedCategory) {
      setQuestions([]);
      return;
    }
    setLoadingQuestions(true);
    setQuestions([]);
    setError(null);

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/questions/${selectedCategory}`);
        if (!res.ok) throw new Error('questions fetch failed');
        const data = await res.json();
        setAnswerPayload(null);
        setQuestions(data.questions || FALLBACK_QUESTIONS[selectedCategory] || []);
      } 
      catch (err) {
        setQuestions(FALLBACK_QUESTIONS[selectedCategory] || []);
        // setError('Could not fetch questions from backend — using fallback.');
      } 
      finally {
        setLoadingQuestions(false);
      }
    })();
  }, [selectedCategory]);

  // Ask question handler
 async function askQuestion(q) {
  setAnswerPayload(null);
  setLoadingAnswer(true);
  setError(null);

  try {
    let data = {};

    // 1️⃣ Explain category → static answers
    if (selectedCategory === 'explain') {
      data.answer_text = EXPLAIN_ANSWERS[q.id] || "No answer found.";
      setAnswerPayload({ question: q.q, data });
      setLoadingAnswer(false);
      return;
    }

    // 2️⃣ Trends category
    if (selectedCategory === 'trends') {
      if (q.id === 2) {
        // Predictive MBA
        const topPredictive = predictiveMBA(transactions, transactionDates);
        data.answer_text = "Top trending items based on Predictive MBA analysis:";
        data.top_rules = topPredictive.map(t => ({
          antecedent: [t.item],
          consequent: [],
          support: '',
          confidence: t.confidence,
          lift: ''
        }));
      } else if (q.id === 3) {
        // Descriptive + Predictive MBA
        const topDescriptive = descriptiveMBA(transactions);
        const topPredictive = predictiveMBA(transactions, transactionDates);
        data.answer_text = "Combined Descriptive and Predictive MBA insights:";
        data.top_rules = [
          ...topDescriptive.map(d => ({
            antecedent: d.items,
            consequent: [],
            support: d.support,
            confidence: '',
            lift: ''
          })),
          ...topPredictive.map(t => ({
            antecedent: [t.item],
            consequent: [],
            support: '',
            confidence: t.confidence,
            lift: ''
          }))
        ];
      } else if (TREND_ANSWERS[q.id]) {
        // Static answers for other trend questions
        data.answer_text = TREND_ANSWERS[q.id];
      }

      setAnswerPayload({ question: q.q, data });
      setLoadingAnswer(false);
      return;
    }

    // 3️⃣ Overview category
    if (selectedCategory === 'overview') {
      if (q.id === 2 || q.id === 3) {
        // Descriptive MBA
        const topDescriptive = descriptiveMBA(transactions);
        data.answer_text = q.id === 2
          ? "Top categories for cross-selling based on Descriptive MBA:"
          : "Items suggested for bundling based on Descriptive MBA:";
        data.top_rules = topDescriptive.map(d => ({
          antecedent: d.items,
          consequent: [],
          support: d.support,
          confidence: '',
          lift: ''
        }));
      } else if (q.id === 4) {
        const topPredictive = predictiveMBA(transactions, transactionDates);
        data.answer_text = "Items that could increase sales if offered together (Predictive MBA):";
        data.top_rules = topPredictive.map(t => ({
          antecedent: [t.item],
          consequent: [],
          support: '',
          confidence: t.confidence,
          lift: ''
        }));
      } else {
        const body = { question_id: q.id, params: {} };
        const res = await fetch(`${API_BASE}/answer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error(await res.text());
        data = await res.json();
      }
      setAnswerPayload({ question: q.q, data });
      setLoadingAnswer(false);
      return;
    }
    const body = { question_id: q.id, params: {} };
    const res = await fetch(`${API_BASE}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    const backendData = await res.json();
    setAnswerPayload({ question: q.q, data: backendData });
  } catch (err) {
    setError(String(err));
    setLoadingAnswer(false);
  }
}


  // Manual input handler
  async function askManual() {
    if (!manualInput.trim()) return;
    const t = manualInput.toLowerCase();
    let qid = 1;
    if (t.includes('support') || t.includes('lift')) qid = 7;
    else if (t.includes('bundle') || t.includes('promotion')) qid = 3;
    else if (t.includes('time') || t.includes('trend')) qid = 5;
    else if (t.includes('category') && t.includes('cross')) qid = 2;

    const q = { id: qid, q: manualInput };
    setSelectedCategory(null);
    setQuestions([]);
    setAnswerPayload(null);
    await askQuestion(q);
    setManualInput('');
  }

  // Render answer area
  function renderAnswer(data) {
    if (!data) return null;
    const payload = data;
    return (
      <Box sx={{ mt: 1 }}>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
          {payload.answer_text || 'No textual answer provided.'}
        </Typography>

        {payload.top_rules && payload.top_rules.length > 0 && (
          <>
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle2">Top rules / itemsets</Typography>
            <List dense>
              {payload.top_rules.slice(0, 10).map((r, i) => (
                <ListItem key={i}>
                  <ListItemText
                    primary={`${r.antecedent.join(', ')} → ${r.consequent.join(', ')}`}
                    secondary={`support: ${round(r.support)} • conf: ${round(r.confidence)} • lift: ${round(r.lift)}`}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 2, width: 640 }}>
      <Typography variant="h6">Chatbot (Dataset QA)</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
        Click a category, choose a question, or type one below.
      </Typography>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {categories.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            color={selectedCategory === cat ? 'primary' : 'default'}
            onClick={() => { setSelectedCategory(cat); setAnswerPayload(null); }}
            sx={{ textTransform: 'capitalize' }}
          />
        ))}
      </Box>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Box sx={{ width: '45%' }}>
          <Typography variant="subtitle2">Questions</Typography>
          <Box sx={{ mt: 1, minHeight: 120, border: '1px solid #eee', borderRadius: 1, p: 1 }}>
            {loadingQuestions ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={20} /></Box>
            ) : questions.length ? (
              <Stack spacing={1}>
                {questions.map((q) => (
                  <Button key={`${q.id}-${q.q}`} variant="outlined" onClick={() => askQuestion(q)} sx={{ justifyContent: 'flex-start' }}>
                    {q.q}
                  </Button>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">Select a category to load questions.</Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ width: '55%' }}>
          <Typography variant="subtitle2">Answer</Typography>
          <Box sx={{ mt: 1, minHeight: 200, border: '1px solid #eee', borderRadius: 1, p: 2 }}>
            {loadingAnswer ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Typography color="error">{error}</Typography>
            ) : answerPayload ? (
              <>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>{answerPayload.question}</Typography>
                {renderAnswer(answerPayload.data)}
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">Answer will appear here.</Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

// Helper to round numbers nicely
function round(x) {
  if (x === undefined || x === null) return '';
  return (Math.round((x) * 1000) / 1000).toString();
}
