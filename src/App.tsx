import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Route,Routes } from 'react-router-dom';

import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LocationPage from './pages/LocationPage';
import PickupFormPage from './pages/PickupFormPage';
import PrescriptionTransferPage from './pages/PrescriptionTransferPage';
import ServicesPage from './pages/ServicesPage';

const DevAxeAudit = import.meta.env.DEV
  ? lazy(() => import('./components/DevAxeAudit'))
  : null;

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      {DevAxeAudit && (
        <Suspense fallback={null}>
          <DevAxeAudit />
        </Suspense>
      )}
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/location" element={<LocationPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/pickup-form" element={<PickupFormPage />} />
          <Route path="/prescription-transfer" element={<PrescriptionTransferPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;