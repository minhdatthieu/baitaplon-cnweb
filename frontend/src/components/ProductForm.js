import React, { useState, useEffect } from 'react';

function ProductForm({ editingProduct, onSave, onCancelEdit }) {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Laptop',
    image: '',
    description: ''
  });

  useEffect(() => {
    if (editingProduct) {
      setFormData(editingProduct);
    } else {
      setFormData({
        name: '',
        price: '',
        category: 'Laptop',
        image: '',
        description: ''
      });
    }
  }, [editingProduct]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    if (!editingProduct) {
      setFormData({ name: '', price: '', category: 'Laptop', image: '', description: '' });
    }
  };

  return (
    <div className="card shadow-sm mb-4 border-primary">
      <div className="card-header bg-primary text-white fw-bold">
        {editingProduct ? `Cập nhật sản phẩm #${editingProduct.id}` : 'Thêm sản phẩm mới'}
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Tên sản phẩm (*)</label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="VD: iPhone 16 Pro Max"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Giá bán (VNĐ) (*)</label>
              <input
                type="number"
                name="price"
                className="form-control"
                placeholder="VD: 25000000"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Danh mục</label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Laptop">Laptop</option>
                <option value="Điện thoại">Điện thoại</option>
                <option value="Phụ kiện">Phụ kiện</option>
                <option value="Âm thanh">Âm thanh</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Link hình ảnh (URL)</label>
              <input
                type="text"
                name="image"
                className="form-control"
                placeholder="https://..."
                value={formData.image}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Mô tả giới thiệu sản phẩm</label>
              <textarea
                name="description"
                className="form-control"
                rows="2"
                placeholder="Nhập thông số kỹ thuật và điểm nổi bật của sản phẩm..."
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
          <div className="mt-3">
            <button type="submit" className="btn btn-success me-2">
              {editingProduct ? 'Lưu cập nhật' : 'Thêm sản phẩm'}
            </button>
            {editingProduct && (
              <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
                Hủy chỉnh sửa
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProductForm;