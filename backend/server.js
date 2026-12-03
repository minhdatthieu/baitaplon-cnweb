const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { createClient } = require('redis');

const app = express();
const PORT = 5000;

// Cấu hình Middleware
app.use(cors()); // Cho phép ReactJS (localhost:3000) gọi API sang NodeJS (localhost:5000)
app.use(express.json()); // Đọc dữ liệu JSON từ request body

// Khởi tạo kết nối đến CSDL NoSQL Redis
const client = createClient({
  url: 'redis://localhost:6379'
});

client.on('error', (err) => console.error('Lỗi kết nối Redis:', err));

// Tài khoản quản trị mặc định để đăng nhập
const ADMIN_USER = 'admin';
const ADMIN_PASS = '123456';

// Hàm khởi tạo dữ liệu sản phẩm mẫu nếu Redis đang trống
async function seedInitialData() {
  const count = await client.sCard('products:ids');
  if (count === 0) {
    const sampleProducts = [
      {
        name: 'Laptop Dell XPS 13',
        price: '28500000',
        category: 'Laptop',
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
        description: 'Laptop mỏng nhẹ, màn hình InfinityEdge 13.4 inch sắc nét, phù hợp lập trình và văn phòng.'
      },
      {
        name: 'Bàn phím cơ Keychron K2',
        price: '1850000',
        category: 'Phụ kiện',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
        description: 'Bàn phím cơ không dây 75%, hỗ trợ kết nối đa thiết bị Windows và macOS.'
      },
      {
        name: 'Tai nghe Sony WH-1000XM5',
        price: '6990000',
        category: 'Âm thanh',
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500',
        description: 'Tai nghe chụp tai chống ồn chủ động hàng đầu, thời lượng pin lên đến 30 giờ.'
      }
    ];

    for (const item of sampleProducts) {
      const newId = String(await client.incr('product:next_id'));
      await client.hSet(`product:${newId}`, {
        id: newId,
        name: item.name,
        price: item.price,
        category: item.category,
        image: item.image,
        description: item.description
      });
      await client.sAdd('products:ids', newId);
    }
  }
}

// Middleware kiểm tra trạng thái đăng nhập qua Token lưu trên Redis
async function loginRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập để thực hiện chức năng này!' });
  }

  const token = authHeader.split(' ')[1];
  const username = await client.get(`session:${token}`);
  if (!username) {
    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn!' });
  }

  req.user = username;
  next();
}

// ==================== API XÁC THỰC (LOGIN / LOGOUT) ====================

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = crypto.randomUUID();
    // Lưu phiên đăng nhập vào Redis với thời hạn 3600 giây (1 giờ)
    await client.setEx(`session:${token}`, 3600, username);
    return res.status(200).json({
      message: 'Đăng nhập thành công!',
      token,
      username
    });
  }

  return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu!' });
});

app.post('/api/logout', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    // Xóa khóa session khỏi Redis
    await client.del(`session:${token}`);
  }
  return res.status(200).json({ message: 'Đăng xuất thành công!' });
});

// ==================== API QUẢN LÝ SẢN PHẨM (CRUD) ====================

// 1. READ: Lấy danh sách toàn bộ sản phẩm
app.get('/api/products', async (req, res) => {
  try {
    const ids = await client.sMembers('products:ids');
    const sortedIds = ids.sort((a, b) => Number(a) - Number(b));

    const products = [];
    for (const pid of sortedIds) {
      const productData = await client.hGetAll(`product:${pid}`);
      if (Object.keys(productData).length > 0) {
        products.push(productData);
      }
    }
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách sản phẩm!' });
  }
});

// 2. READ: Lấy thông tin chi tiết 1 sản phẩm theo ID
app.get('/api/products/:id', async (req, res) => {
  const pid = req.params.id;
  const exists = await client.sIsMember('products:ids', pid);
  if (!exists) {
    return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
  }

  const productData = await client.hGetAll(`product:${pid}`);
  return res.status(200).json(productData);
});

// 3. CREATE: Thêm mới một sản phẩm (Yêu cầu đăng nhập)
app.post('/api/products', loginRequired, async (req, res) => {
  const { name, price, category, image, description } = req.body;
  if (!name || !price) {
    return res.status(400).json({ message: 'Tên sản phẩm và giá không được để trống!' });
  }

  const newId = String(await client.incr('product:next_id'));
  const product = {
    id: newId,
    name: String(name),
    price: String(price),
    category: String(category || 'Khác'),
    image: String(image || 'https://via.placeholder.com/400x250?text=No+Image'),
    description: String(description || '')
  };

  await client.hSet(`product:${newId}`, product);
  await client.sAdd('products:ids', newId);

  return res.status(201).json({
    message: 'Thêm sản phẩm thành công!',
    product
  });
});

// 4. UPDATE: Cập nhật thông tin sản phẩm (Yêu cầu đăng nhập)
app.put('/api/products/:id', loginRequired, async (req, res) => {
  const pid = req.params.id;
  const exists = await client.sIsMember('products:ids', pid);
  if (!exists) {
    return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
  }

  const { name, price, category, image, description } = req.body;
  const updatedProduct = {
    id: String(pid),
    name: String(name || ''),
    price: String(price || '0'),
    category: String(category || 'Khác'),
    image: String(image || 'https://via.placeholder.com/400x250?text=No+Image'),
    description: String(description || '')
  };

  await client.hSet(`product:${pid}`, updatedProduct);

  return res.status(200).json({
    message: 'Cập nhật sản phẩm thành công!',
    product: updatedProduct
  });
});

// 5. DELETE: Xóa sản phẩm (Yêu cầu đăng nhập)
app.delete('/api/products/:id', loginRequired, async (req, res) => {
  const pid = req.params.id;
  const exists = await client.sIsMember('products:ids', pid);
  if (!exists) {
    return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
  }

  await client.del(`product:${pid}`);
  await client.sRem('products:ids', pid);

  return res.status(200).json({ message: 'Đã xóa sản phẩm thành công!' });
});

// Khởi động kết nối Redis và chạy máy chủ NodeJS
async function startServer() {
  await client.connect();
  console.log('Đã kết nối thành công tới Redis!');
  await seedInitialData();

  app.listen(PORT, () => {
    console.log(`Server NodeJS REST API đang chạy tại http://localhost:${PORT}`);
  });
}

startServer();