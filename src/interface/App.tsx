import { useEffect, useState } from 'react';
import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ProvedorApp } from './Contexto';
import { Icone, type NomeIcone } from './componentes/Icones';
import { FundoMotivacional } from './componentes/Cenario';
import { Dashboard } from './telas/Dashboard';
import { Missao } from './telas/Missao';
import { AtividadeConsulta, Calendario, DiaConsulta } from './telas/Consulta';
import { Fisico, Intelectual } from './telas/Modulos';
import { RelatorioDados, RelatorioDia, RelatorioEvolucao, RelatorioHistorico, RelatorioMes } from './telas/Relatorios';

const ABAS: { para: string; texto: string; icone: NomeIcone; fim?: boolean }[] = [
  { para: '/', texto: 'Dashboard', icone: 'painel', fim: true },
  { para: '/fisico', texto: 'Físico', icone: 'fisico' },
  { para: '/intelectual', texto: 'Intelectual', icone: 'intelectual' },
  { para: '/calendario', texto: 'Calendário', icone: 'calendario' },
  { para: '/relatorios', texto: 'Relatórios', icone: 'relatorios' }
];

function BarraInferior() {
  return (
    <nav className="barra-inferior" aria-label="Navegação principal">
      {ABAS.map((a) => (
        <NavLink key={a.para} to={a.para} end={a.fim} className={({ isActive }) => (isActive ? 'ativo' : '')}>
          <Icone nome={a.icone} />
          {a.texto}
        </NavLink>
      ))}
    </nav>
  );
}

function Splash() {
  const [visivel, setVisivel] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisivel(false), 1100);
    return () => clearTimeout(t);
  }, []);
  if (!visivel) return null;
  return (
    <div className="splash" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}brasao.svg`} alt="" />
      <div className="marca">HARD TO KILL</div>
    </div>
  );
}

export function App() {
  return (
    <ProvedorApp>
      <HashRouter>
        <Splash />
        <FundoMotivacional />
        <div className="app">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/missao/:id" element={<Missao />} />
            <Route path="/atividade/:id" element={<AtividadeConsulta />} />
            <Route path="/dia/:data" element={<DiaConsulta />} />
            <Route path="/calendario" element={<Calendario />} />
            <Route path="/fisico" element={<Fisico />} />
            <Route path="/intelectual" element={<Intelectual />} />
            <Route path="/relatorios" element={<Navigate to="/relatorios/dia" replace />} />
            <Route path="/relatorios/dia" element={<RelatorioDia />} />
            <Route path="/relatorios/dia/:data" element={<RelatorioDia />} />
            <Route path="/relatorios/mes" element={<RelatorioMes />} />
            <Route path="/relatorios/mes/:mes" element={<RelatorioMes />} />
            <Route path="/relatorios/evolucao" element={<RelatorioEvolucao />} />
            <Route path="/relatorios/historico" element={<RelatorioHistorico />} />
            <Route path="/relatorios/dados" element={<RelatorioDados />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <BarraInferior />
      </HashRouter>
    </ProvedorApp>
  );
}
