import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ResumeAnalysis from './pages/ResumeAnalysis';
import InterviewPrep from './pages/InterviewPrep';
import CareerGuidance from './pages/CareerGuidance';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/resume" element={<ResumeAnalysis />} />
        <Route path="/interview" element={<InterviewPrep />} />
        <Route path="/career" element={<CareerGuidance />} />
      </Routes>
    </BrowserRouter>
  );
}
