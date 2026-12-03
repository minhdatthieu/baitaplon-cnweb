import React from 'react';

function ProductList({ products, isLoggedIn, onViewDetail, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="alert alert-info text-center">
        Hiện chưa có sản phẩm nào trong cơ sở dữ liệu Redis.
      </div>
    );
  }

  return (
    <div className="row g-4">
      {products.map((product) => (
        <div className="col-md-4" key={product.id}>
          <div className="card h-100 shadow-sm">
            <img
              src={product.image}
              className="card-img-top"
              alt={product.name}
              style={{ height: '200px', objectFit: 'cover' }}
            />
            <div className="card-body d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h5 className="card-title mb-0">{product.name}</h5>
                <span className="badge bg-info text-dark">{product.category}</span>
              </div>
              <p className="text-danger fw-bold fs-5 mb-2">
                {Number(product.price).toLocaleString('vi-VN')} VNĐ
              </p>
              <p className="card-text text-muted small flex-grow-1">
                {product.description}
              </p>
              <div className="d-flex gap-2 mt-3">
                <button
                  className="btn btn-outline-primary btn-sm flex-grow-1"
                  onClick={() => onViewDetail(product)}
                >
                  Chi tiết
                </button>
                {isLoggedIn && (
                  <>
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => onEdit(product)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(product.id)}
                    >
                      Xóa
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductList;