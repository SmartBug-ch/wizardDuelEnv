import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {GameEngine} from "./core/engine/GameEngine";
import {attachWindowSimulator} from "./adapters/windowSimulator";

const engine = new GameEngine();
attachWindowSimulator(engine);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App engine={engine} />
  </StrictMode>,
)
