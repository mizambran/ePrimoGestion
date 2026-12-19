import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LayoutPrincipal } from './modules/shared/components/LayoutPrincipal';
import { ReportesPage } from './modules/reportes/pages/ReportesPage';
import { StockPage } from './modules/stock/pages/StockPage';
import { VentasPage } from './modules/ventas/pages/VentasPage';
import { ComprasPage } from './modules/compras/pages/ComprasPage';
import { ClientesPage } from './modules/clientes/pages/ClientesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LayoutPrincipal />}>
          <Route index element={<ReportesPage />} />
          <Route path="stock" element={<StockPage />} />
          <Route path="ventas" element={<VentasPage />} />
          <Route path="compras" element={<ComprasPage />} />
          <Route path="clientes" element={<ClientesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;