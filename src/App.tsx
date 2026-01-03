import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Record from './pages/Record';
import Replay from './pages/Replay';
import Shared from './pages/Shared';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/record/new/:size" element={<Record />} />
        <Route path="/record/:gameId" element={<Record />} />
        <Route path="/replay/:gameId" element={<Replay />} />
        <Route path="/g/:shareId" element={<Shared />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
