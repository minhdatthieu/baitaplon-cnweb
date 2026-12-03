import React from 'react';

function Navbar({ isLoggedIn, username, onOpenLogin, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div className="container">
        <a className="navbar-brand fw-bold" href="#home">
          TechStore - Giới Thiệu Sản Phẩm
        </a>
        <div className="d-flex align-items-center">
          {isLoggedIn ? (
            <>
              <span className="text-white me-3">
                Xin chào, <strong>{username}</strong>
              </span>
              <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <button className="btn btn-light btn-sm fw-semibold" onClick={onOpenLogin}>
              Đăng nhập quản trị
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;