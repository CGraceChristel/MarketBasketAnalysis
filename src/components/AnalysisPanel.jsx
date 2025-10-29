import React from 'react';
import { Accordion, AccordionSummary, AccordionDetails, Typography, Box, List, ListItem, ListItemText } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { descriptiveMBA, predictiveMBA, differentialMBA } from '../utils/mbaAnalysis';

export default function AnalysisPanel({ transactions, meta }) {
const itemTransactions = transactions.map(t => t);
const dateIdx = meta.fields.findIndex(f => f.toLowerCase() === 'date');
const countryIdx = meta.fields.findIndex(f => f.toLowerCase() === 'country');
const dateArray = dateIdx !== -1 ? meta.rawRows.map(r => r[dateIdx]) : null;
const countryArray = countryIdx !== -1 ? meta.rawRows.map(r => String(r[countryIdx] || 'Unknown').trim()) : null;
const descriptive = descriptiveMBA(itemTransactions, 0.1); 
const predictive = predictiveMBA(itemTransactions, dateArray);
const differential = countryArray && countryArray.length > 0 ? differentialMBA(itemTransactions, countryArray, 0.1) : [];


  return (
    <Box>
      {/* Descriptive */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Top Sellers</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {descriptive.length === 0 ? (
            <Typography>No frequent items or item sets found.</Typography>
          ) : (
            <List>
              {descriptive.map((d, idx) => (
                <ListItem key={idx}>
                  <ListItemText
                    primary={d.items.join(', ')}
                    secondary={`Support: ${(d.support * 100).toFixed(2)}%`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </AccordionDetails>
      </Accordion>

      {/* Predictive */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Future Trends</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {predictive.length === 0 ? (
            <Typography>No trending items found.</Typography>
          ) : (
            <List>
              {predictive.map((d, idx) => (
                <ListItem key={idx}>
                  <ListItemText
                    primary={d.item}
                    secondary={`Confidence: ${d.confidence.toFixed(2)}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </AccordionDetails>
      </Accordion>

      {/* Differential */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Top Sellers (by Country)</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {differential.length === 0 ? (
            <Typography>No Country Data is provided.</Typography>
          ) : (
            differential.map((seg, idx) => (
              <Box key={idx} sx={{ mb: 2 }}>
                <Typography variant="subtitle1">{seg.segment}</Typography>
                <List>
                  {seg.topItemsets.map((d2, idx2) => (
                    <ListItem key={idx2}>
                      <ListItemText
                        primary={d2.items.join(', ')}
                        secondary={`Support: ${(d2.support * 100).toFixed(2)}%`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            ))
          )}
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
