import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import ScrollManager from './components/ScrollManager';
import Heritage from './pages/Heritage';
import HeritageReader from './pages/HeritageReader';
import Library from './pages/Library';
import NotFound from './pages/NotFound';
import Reader from './pages/Reader';
import NightSky from './sky/NightSky';

export default function App() {
  return (
    <>
      <NightSky />
      <Header />
      <Routes>
        <Route path="/" element={<Library />} />
        <Route path="/read/:slug" element={<Reader />} />
        <Route path="/heritage" element={<Heritage />} />
        <Route path="/heritage/read/:slug" element={<HeritageReader />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ScrollManager />
    </>
  );
}
