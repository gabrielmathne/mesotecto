import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './data/hooks/useAuth';
import { CadastroPage, LoginPage, NaoEncontradoPage } from './pages/AuthPages';
import { ContaPage } from './pages/ContaPage';
import { DetalhePage } from './pages/DetalhePage';
import { EstatisticasPage } from './pages/EstatisticasPage';
import { ListaPage } from './pages/ListaPage';
import { MapaPage } from './pages/MapaPage';
import { RotaPrivada } from './ui/components/Estados';
import { Layout } from './ui/partials/Layout';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rota pai: renderiza o Layout; as filhas aparecem no <Outlet /> */}
          <Route element={<Layout />}>
            <Route path="/" element={<MapaPage />} />
            <Route path="/sismos" element={<ListaPage />} />
            <Route path="/sismos/:id" element={<DetalhePage />} />
            <Route path="/estatisticas" element={<EstatisticasPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<CadastroPage />} />
            <Route path="/conta" element={<RotaPrivada><ContaPage /></RotaPrivada>} />
            <Route path="*" element={<NaoEncontradoPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
