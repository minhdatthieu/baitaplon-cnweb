import React from 'react';

function ProductDetailModal({ product, onClose }) {
  if (!product) return null;

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title fw-bold">{product.name}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row">
              <div className="col-md-5">
                <img
                  src={product.image}
                  alt={product.name}
                  className="img-fluid rounded border"
                />
              </div>
              <div className="col-md-7">
                <p>
                  <span className="badge bg-secondary">Mã SP: #{product.id}</span>{' '}
                  <span className="badge bg-info text-dark">{product.category}</span>
                </p>
                <h4 className="text-danger fw-bold">
                  {Number(product.price).toLocaleString('vi-VN')} VNĐ
                </h4>
                <hr />
                <h6>Thông tin giới thiệu sản phẩm:</h6>
                <p>{product.description || 'Chưa có mô tả chi tiết.'}</p>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;