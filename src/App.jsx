import { useState } from 'react';
import Header from './components/Header';
import Pokedex from './pages/Pokedex';
import Games from './pages/Games';

export default function App() {
  const [page, setPage] = useState('pokedex');

  return (
    <>
      <Header page={page} onNavigate={setPage} />
      <main className="app-main">
        {page === 'pokedex' ? <Pokedex /> : <Games />}
      </main>
    </>
  );
}
