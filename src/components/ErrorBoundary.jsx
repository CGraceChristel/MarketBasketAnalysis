import React from 'react';
import { Alert, AlertTitle, Button } from '@mui/material';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('UI ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    const { hasError, error } = this.state;
    if (hasError) {
      return (
        <Alert severity="error" sx={{ m: 2 }}>
          <AlertTitle>Something went wrong</AlertTitle>
          {String(error?.message || error)}
          <div>
            <Button variant="outlined" size="small" onClick={this.handleReload} sx={{ mt: 1 }}>
              Reload
            </Button>
          </div>
        </Alert>
      );
    }
    return this.props.children;
  }
}
