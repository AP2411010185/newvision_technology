const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/newvision';
const dbFilePath = path.join(__dirname, 'database.json');

let useMongo = false;

// Helper to hash passwords
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// User Schema
const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

// Product Schema
const ProductSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  soldCount: { type: Number, default: 0 },
  category: { type: String, default: 'General' },
  imageUrl: { type: String },
  features: [String]
});

// Order Schema
const OrderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  subtotal: { type: Number, required: true }
});

const OrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  userEmail: { type: String, required: true },
  items: [OrderItemSchema],
  totalAmount: { type: Number, required: true },
  orderDate: { type: String, default: () => new Date().toISOString() },
  invoiceNumber: { type: String, required: true },
  status: { type: String, default: 'completed' }
});

const MongoUser = mongoose.model('User', UserSchema);
const MongoProduct = mongoose.model('Product', ProductSchema);
const MongoOrder = mongoose.model('Order', OrderSchema);

// Initial seed data
const initialUsers = [
  {
    id: "u_admin",
    username: "Security Director",
    email: "admin@cctv.com",
    password: hashPassword("admin123"),
    role: "admin"
  },
  {
    id: "u_user1",
    username: "Newvision User",
    email: "user@cctv.com",
    password: hashPassword("user123"),
    role: "user"
  }
];

const initialProducts = [
  {
    id: "p1",
    name: "CCTV Security Systems (4 Cam Kit)",
    description: "Full setup including 4 HD security cameras (CP Plus/Hikvision/Samsung/Panasonic), 4-Channel DVR, power supply adapters, and 90m coaxial cables.",
    price: 13500.00,
    quantity: 20,
    soldCount: 6,
    category: "CCTV Systems",
    imageUrl: "https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&w=400&q=80",
    features: ["4 Cameras + DVR", "Mobile App Remote View", "High-Definition Night Vision", "Full Cable Kit Included"]
  },
  {
    id: "p2",
    name: "Single Camera (Dome/Bullet)",
    description: "Single high-performance indoor Dome or outdoor Bullet camera with infrared night vision. Supports CP Plus, Hikvision, and Samsung systems.",
    price: 1500.00,
    quantity: 45,
    soldCount: 18,
    category: "CCTV Systems",
    imageUrl: "https://images.unsplash.com/photo-1524055988636-43565a789004?auto=format&fit=crop&w=400&q=80",
    features: ["2MP Full HD Resolution", "IP66 Weatherproof (Bullet)", "30m IR Range", "Wide Angle Coverage"]
  },
  {
    id: "p3",
    name: "Wireless CC TV Camera",
    description: "Robotic smart Wi-Fi camera with 360° pan-tilt, two-way audio talkback, motion tracking alerts, and local SD card storage slot.",
    price: 2200.00,
    quantity: 30,
    soldCount: 12,
    category: "Wireless",
    imageUrl: "https://images.unsplash.com/photo-1548345680-f5475ea5df84?auto=format&fit=crop&w=400&q=80",
    features: ["360° Pan & Tilt", "Wi-Fi Connected", "Two-Way Audio Talk", "Auto Motion Tracking"]
  },
  {
    id: "p4",
    name: "Visiontek GSM Desk Phone",
    description: "Wireless tabletop GSM phone with SIM slot. Clear voice quality, SMS message board, built-in speakerphone, and emergency battery backup.",
    price: 3100.00,
    quantity: 15,
    soldCount: 4,
    category: "Telecom",
    imageUrl: "https://images.unsplash.com/photo-1520607117406-d2ca2a3e0f9b?auto=format&fit=crop&w=400&q=80",
    features: ["SIM Slot Desk Phone", "SMS Receiving/Sending", "Speakerphone", "FM Radio & Alarm"]
  },
  {
    id: "p5",
    name: "Aadhar Biometric Scanner",
    description: "RD Service registered USB fingerprint scanner. Perfect for Aadhar-enabled banking (AePS), KYC verifications, and digital signature portals.",
    price: 2400.00,
    quantity: 25,
    soldCount: 9,
    category: "Biometrics",
    imageUrl: "https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?auto=format&fit=crop&w=400&q=80",
    features: ["RD Service Ready", "STQC Certified Sensor", "USB Connectivity", "Aadhar Portal Synced"]
  },
  {
    id: "p6",
    name: "Biometric Attendance System",
    description: "Wall-mounted corporate attendance device with fingerprint scanner, RFID card sensor, digital screen, and network Excel report downloading.",
    price: 5500.00,
    quantity: 10,
    soldCount: 3,
    category: "Biometrics",
    imageUrl: "https://images.unsplash.com/photo-1601524909162-be87252be298?auto=format&fit=crop&w=400&q=80",
    features: ["1,000 Fingerprint Space", "TCP/IP Network Port", "RFID Card Reader", "Excel Auto-Report"]
  },
  {
    id: "p7",
    name: "Intercom System Node",
    description: "PBX intercom receiver console. Connects office desks, multiple rooms, or security guard cabins for instant internal communications.",
    price: 4200.00,
    quantity: 12,
    soldCount: 2,
    category: "Intercom",
    imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=400&q=80",
    features: ["Caller ID Display", "Flexible Room Paging", "Door Opener Sync", "Wall Mountable"]
  },
  {
    id: "p8",
    name: "Video Door Phone Set",
    description: "Dual unit smart set containing 7-inch indoor color LCD monitor and outdoor door bell camera station with night vision capabilities.",
    price: 8500.00,
    quantity: 8,
    soldCount: 1,
    category: "Intercom",
    imageUrl: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80",
    features: ["7-inch Color Monitor", "Hands-free Talk", "Waterproof Door Bell", "Clear Night View"]
  },
  {
    id: "p9",
    name: "Home Theater Projector",
    description: "High-definition multimedia LED projector with HDMI, USB inputs, built-in surround speakers, and manual focus adjustments.",
    price: 12500.00,
    quantity: 7,
    soldCount: 2,
    category: "Multimedia",
    imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=400&q=80",
    features: ["1080p Resolution Supported", "HDMI/VGA/USB Ports", "Dolby Audio Speaker", "30,000 Hours Lamp Life"]
  }
];

const initialOrders = [
  {
    id: "o1",
    userId: "u_user1",
    userEmail: "user@cctv.com",
    items: [
      { productId: "p1", name: "CCTV Security Systems (4 Cam Kit)", price: 13500.00, quantity: 1, subtotal: 13500.00 },
      { productId: "p3", name: "Wireless CC TV Camera", price: 2200.00, quantity: 1, subtotal: 2200.00 }
    ],
    totalAmount: 15700.00,
    orderDate: "2026-05-18T14:30:00Z",
    invoiceNumber: "INV-2026-1001",
    status: "completed"
  },
  {
    id: "o2",
    userId: "u_user1",
    userEmail: "user@cctv.com",
    items: [
      { productId: "p5", name: "Aadhar Biometric Scanner", price: 2400.00, quantity: 2, subtotal: 4800.00 }
    ],
    totalAmount: 4800.00,
    orderDate: "2026-05-19T09:15:00Z",
    invoiceNumber: "INV-2026-1002",
    status: "completed"
  }
];

// Fallback JSON operations
function readJSON() {
  try {
    if (!fs.existsSync(dbFilePath)) {
      const defaultState = { users: initialUsers, products: initialProducts, orders: initialOrders };
      fs.writeFileSync(dbFilePath, JSON.stringify(defaultState, null, 2), 'utf8');
      return defaultState;
    }
    return JSON.parse(fs.readFileSync(dbFilePath, 'utf8'));
  } catch (err) {
    return { users: initialUsers, products: initialProducts, orders: initialOrders };
  }
}

function writeJSON(data) {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing fallback database file:', err.message);
  }
}

// Hybrid User Model
class User {
  constructor(data) {
    Object.assign(this, data);
  }

  async save() {
    if (useMongo) {
      const mongoInstance = new MongoUser(this);
      await mongoInstance.save();
      return this;
    }
    const db = readJSON();
    const index = db.users.findIndex(u => u.id === this.id);
    if (index !== -1) {
      db.users[index] = { ...this };
    } else {
      db.users.push({ ...this });
    }
    writeJSON(db);
    return this;
  }
}

User.findOne = async (query) => {
  if (useMongo) {
    return await MongoUser.findOne(query);
  }
  const db = readJSON();
  let user;
  if (query.email) {
    user = db.users.find(u => u.email.toLowerCase() === query.email.toLowerCase());
  } else if (query.id) {
    user = db.users.find(u => u.id === query.id);
  }
  return user ? new User(user) : null;
};

User.find = async (query) => {
  if (useMongo) {
    return await MongoUser.find(query);
  }
  const db = readJSON();
  let users = db.users;
  if (query && query.role && query.role.$ne === 'admin') {
    users = users.filter(u => u.role !== 'admin');
  }
  return users.map(u => new User(u));
};

// Hybrid Product Model
class Product {
  constructor(data) {
    Object.assign(this, data);
  }

  async save() {
    if (useMongo) {
      const mongoInstance = new MongoProduct(this);
      await mongoInstance.save();
      return this;
    }
    const db = readJSON();
    const index = db.products.findIndex(p => p.id === this.id);
    if (index !== -1) {
      db.products[index] = { ...this };
    } else {
      db.products.push({ ...this });
    }
    writeJSON(db);
    return this;
  }
}

Product.find = async (query) => {
  if (useMongo) {
    return await MongoProduct.find(query);
  }
  const db = readJSON();
  return db.products.map(p => new Product(p));
};

Product.findOne = async (query) => {
  if (useMongo) {
    return await MongoProduct.findOne(query);
  }
  const db = readJSON();
  const product = db.products.find(p => p.id === query.id);
  return product ? new Product(product) : null;
};

Product.deleteOne = async (query) => {
  if (useMongo) {
    return await MongoProduct.deleteOne(query);
  }
  const db = readJSON();
  const index = db.products.findIndex(p => p.id === query.id);
  if (index !== -1) {
    db.products.splice(index, 1);
    writeJSON(db);
    return { deletedCount: 1 };
  }
  return { deletedCount: 0 };
};

// Hybrid Order Model
class Order {
  constructor(data) {
    Object.assign(this, data);
  }

  async save() {
    if (useMongo) {
      const mongoInstance = new MongoOrder(this);
      await mongoInstance.save();
      return this;
    }
    const db = readJSON();
    const index = db.orders.findIndex(o => o.id === this.id);
    if (index !== -1) {
      db.orders[index] = { ...this };
    } else {
      db.orders.push({ ...this });
    }
    writeJSON(db);
    return this;
  }
}

Order.find = (query) => {
  if (useMongo) {
    return MongoOrder.find(query);
  }
  const db = readJSON();
  let orders = db.orders;
  if (query && query.userId) {
    orders = orders.filter(o => o.userId === query.userId);
  }
  const result = orders.map(o => new Order(o));
  
  return {
    sort: function(sortQuery) {
      const sorted = [...result].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
      return {
        then: function(resolve) {
          resolve(sorted);
        }
      };
    },
    then: function(resolve) {
      resolve(result);
    }
  };
};

async function seedDB() {
  try {
    const userCount = await MongoUser.countDocuments();
    if (userCount === 0) {
      await MongoUser.insertMany(initialUsers);
      console.log('Seeded initial users into MongoDB.');
    }

    const productCount = await MongoProduct.countDocuments();
    if (productCount === 0) {
      await MongoProduct.insertMany(initialProducts);
      console.log('Seeded initial products into MongoDB.');
    }

    const orderCount = await MongoOrder.countDocuments();
    if (orderCount === 0) {
      await MongoOrder.insertMany(initialOrders);
      console.log('Seeded initial orders into MongoDB.');
    }
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
}

async function connectDB() {
  try {
    console.log(`Connecting to MongoDB at URI: ${MONGO_URI}...`);
    // Connect with a 3 second timeout for quick fallback detection
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 3000
    });
    useMongo = true;
    console.log('MongoDB connection successful.');
    await seedDB();
  } catch (error) {
    useMongo = false;
    console.warn('MongoDB connection failed:', error.message);
    console.warn('FALLING BACK: Running on local JSON file database. System is fully operational.');
  }
}

module.exports = {
  connectDB,
  User,
  Product,
  Order,
  hashPassword
};
