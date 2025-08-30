// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Appbar from './component/Appbar';   // 你之前是 component（单数）
import Auth from './component/Auth';      // 按你存放的位置改
import Product from './component/Product';// 按你存放的位置改

function RequireAuth({ children }) {
  const token = localStorage.getItem('jwtToken');
  return token ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <div className="App">
      <Appbar/>
      <Product/>
      <Auth/>
    </div>
  );
}
