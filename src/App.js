import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Tabs, Tab } from '@mui/material';
import Auth from './component/Auth';
import Product from './component/Product';
import Cart from './component/Cart';
import ProtectedRoute from './component/ProtectedRoute';

function App() {
  return (
    <Router>
      <Tabs>
        <Tab label="homepage" component={Link} to="/" />
        <Tab label="product" component={Link} to="/products" />
        <Tab label="product cart" component={Link} to="/cart" />
      </Tabs>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/products" element={<ProtectedRoute><Product /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;