import React from 'react';
import ReactDOM from 'react-dom/client';
import { flushSync } from 'react-dom';
import '@fontsource/belleza/latin-400.css';
import './style.css';
import App from './App';
// The first render happens at once, so the page the browser reveals already holds its content.
const root = ReactDOM.createRoot(document.getElementById('root')!);
flushSync(() => root.render(<React.StrictMode><App /></React.StrictMode>));
