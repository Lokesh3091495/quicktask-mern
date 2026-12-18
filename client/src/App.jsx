import { Routes, Route } from 'react-router-dom';
import TaskManager from './components/TaskManager';
import './styles/App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<TaskManager />} />
    </Routes>
  );
}

export default App;
