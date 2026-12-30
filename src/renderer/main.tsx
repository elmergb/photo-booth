import React from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/inter/wght-italic.css';
import './styles/theme.css';
import './styles/camera.css';
import {App} from './app/App';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
