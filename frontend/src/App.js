import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LoginModal from './components/LoginModal';
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import ProductDetailModal from './components/ProductDetailModal';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [showLogin, setShowLogin] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [notification, setNotification] = useState('');

  const isLoggedIn = Boolean(token);

  const showMessage = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  // Lấy danh sách sản phẩm từ Backend NodeJS (READ)
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Lỗi khi tải danh sách sản phẩm:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Xử lý lưu thông tin sau khi Login thành công
  const handleLoginSuccess = (newToken, loggedUser) => {
    setToken(newToken);
    setUsername(loggedUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('username', loggedUser);
    showMessage('Đăng nhập thành công! Bạn đã có quyền thêm, sửa, xóa sản phẩm.');
  };

  // Xử lý Logout
  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Lỗi khi đăng xuất:', error);
    }
    setToken('');
    setUsername('');
    setEditingProduct(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    showMessage('Đã đăng xuất khỏi hệ thống.');
  };

  // Xử lý Thêm mới (CREATE) hoặc Cập nhật (UPDATE) sản phẩm
  const handleSaveProduct = async (productData) => {
    const isUpdate = Boolean(editingProduct);
    const url = isUpdate
      ? `${API_URL}/products/${editingProduct.id}`
      : `${API_URL}/products`;
    const method = isUpdate ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });
      const data = await response.json();

      if (response.ok) {
        showMessage(data.message);
        setEditingProduct(null);
        fetchProducts();
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Lỗi kết nối tới máy chủ NodeJS!');
    }
  };

  // Xử lý Xóa sản phẩm (DELETE)
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) return;

    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        showMessage(data.message);
        fetchProducts();
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Lỗi kết nối tới máy chủ NodeJS!');
    }
  };

  return (
    <div className="bg-light min-vh-100 pb-5">
      <Navbar
        isLoggedIn={isLoggedIn}
        username={username}
        onOpenLogin={() => setShowLogin(true)}
        onLogout={handleLogout}
      />

      <div className="container">
        {notification && (
          <div className="alert alert-success alert-dismissible fade show">
            {notification}
          </div>
        )}

        {/* Chỉ hiển thị Form Thêm/Sửa khi người dùng đã đăng nhập */}
        {isLoggedIn && (
          <ProductForm
            editingProduct={editingProduct}
            onSave={handleSaveProduct}
            onCancelEdit={() => setEditingProduct(null)}
          />
        )}

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="fw-bold text-dark mb-0">Danh sách sản phẩm nổi bật</h3>
          <span className="text-muted">Tổng cộng: {products.length} sản phẩm</span>
        </div>

        <ProductList
          products={products}
          isLoggedIn={isLoggedIn}
          onViewDetail={(product) => setSelectedProduct(product)}
          onEdit={(product) => setEditingProduct(product)}
          onDelete={handleDeleteProduct}
        />
      </div>

      <LoginModal
        show={showLogin}
        onClose={() => setShowLogin(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

export default App;