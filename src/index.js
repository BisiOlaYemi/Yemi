import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import App from './App';
import Portfolio from './components/Portfolio';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/human" element={<Portfolio key="human" />} />
      <Route path="/techie" element={<Portfolio key="techie" tech />} />
      <Route path="/Contact" element={<Navigate to="/human#contact" replace />} />
      <Route path="/projects" element={<Navigate to="/human#projects" replace />} />
      <Route path="/ProjectList" element={<Navigate to="/human#projects" replace />} />
    </Routes>
  </BrowserRouter>,
);
