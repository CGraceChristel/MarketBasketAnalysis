import React from 'react';
import { Button, Box, Typography } from '@mui/material';
import Papa from 'papaparse';

export default function UploadArea({ onDataParsed }) {
  const fileRef = React.useRef();

  const handleFile = (file) => {
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        const fields = results.meta.fields || [];

        let transactions = [];
        let meta = { fields, detectedFormat: 'unknown', rawRows: rows };

        // Case A: Transaction ID + Item column
        const tidIdx = fields.findIndex(f =>
          ['billno', 'transaction_id', 'tran_id'].includes(f.toLowerCase())
        );
        const itemIdx = fields.findIndex(f =>
          ['itemname', 'item', 'product', 'sku'].includes(f.toLowerCase())
        );

        if (tidIdx !== -1 && itemIdx !== -1) {
          meta.detectedFormat = 'tid_item';
          const groups = {};
          rows.forEach(r => {
            const tid = String(r[fields[tidIdx]] || '').trim();
            const item = String(r[fields[itemIdx]] || '').trim();
            if (!tid || !item) return;
            groups[tid] = groups[tid] || [];
            groups[tid].push(item);
          });
          transactions = Object.values(groups);
        } else {
          // Case B: Single column with comma-separated items
          const itemsCol = fields.find(f =>
            ['items', 'basket', 'products'].includes(f.toLowerCase())
          );
          if (itemsCol) {
            meta.detectedFormat = 'items_col';
            transactions = rows.map(r =>
              String(r[itemsCol] || '')
                .split(/[,;|]+/)
                .map(s => s.trim())
                .filter(Boolean)
            );
          } else {
            // Case C: Each column is an item
            meta.detectedFormat = 'columns_as_items';
            transactions = rows.map(r =>
              fields.map(f => String(r[f] || '').trim()).filter(Boolean)
            );
          }
        }

        // Return parsed transactions and metadata
        onDataParsed({ transactions, meta });
      },
      error: (err) => {
        console.error('PapaParse error', err);
        alert('Error parsing CSV: ' + err.message);
      }
    });
  };

  return (
    <Box sx={{ mt: 3, textAlign: 'center' }}>
      <input
        type="file"
        accept=".csv"
        ref={fileRef}
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
      <Button variant="contained" onClick={() => fileRef.current && fileRef.current.click()}>
        Drop your dataset
      </Button>
      <Typography variant="caption" display="block" sx={{ mt: 1 }}>
        CSV formats supported: (BillNo + Itemname) rows OR one column with comma-separated items OR multiple item-columns
      </Typography>
    </Box>
  );
}
