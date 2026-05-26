const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors({
  origin: '*', // For development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());

// Server and Socket.io setup
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Seed DB & Start server
db.init().then(() => {
  server.listen(PORT, () => {
    console.log(`Book Worm server listening on port ${PORT}`);
  });
}).catch(err => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});

// API Routes

// AUTHENTICATION
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await db.getUserByEmail(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    // Return user object (without password)
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await db.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: "Email is already registered" });
    }
    const newUser = await db.addUser({ name, email, password, role: 'user' });
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await db.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const updated = await db.updateUser(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "User not found" });
    const { password, ...userWithoutPassword } = updated;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// BOOKS
app.get('/api/books', async (req, res) => {
  const { search, category, condition, maxPrice, sort } = req.query;
  try {
    let books = await db.getBooks();
    
    // Filtering
    if (search) {
      const q = search.toLowerCase();
      books = books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.description.toLowerCase().includes(q));
    }
    if (category && category !== 'All') {
      books = books.filter(b => b.category.toLowerCase() === category.toLowerCase());
    }
    if (condition && condition !== 'All') {
      books = books.filter(b => b.condition.toLowerCase() === condition.toLowerCase());
    }
    if (maxPrice) {
      books = books.filter(b => b.price <= parseFloat(maxPrice));
    }

    // Sorting
    if (sort) {
      if (sort === 'price-low') {
        books.sort((a, b) => a.price - b.price);
      } else if (sort === 'price-high') {
        books.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating') {
        books.sort((a, b) => b.rating - a.rating);
      } else if (sort === 'recent') {
        books.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    }

    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await db.getBookById(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/books', async (req, res) => {
  try {
    const { title, author, category, price, condition, description, exchangeAvailable, exchangePreference, seller } = req.body;
    if (!title || !author || !category || price === undefined || !condition) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    // Assign a default cover image if none is provided
    let image = req.body.image;
    if (!image) {
      image = "/images/image3.png"; // default red book cover
    }

    const newBook = await db.addBook({
      title,
      author,
      category,
      price: parseFloat(price),
      condition,
      description,
      exchangeAvailable: !!exchangeAvailable,
      exchangePreference: exchangePreference || "",
      image,
      seller,
      rating: 5.0
    });
    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/books/:id', async (req, res) => {
  try {
    const updated = await db.updateBook(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Book not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    const success = await db.deleteBook(req.params.id);
    if (!success) return res.status(404).json({ error: "Book not found" });
    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// EXCHANGES
app.get('/api/exchanges', async (req, res) => {
  try {
    const exchanges = await db.getExchanges();
    res.json(exchanges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/exchanges', async (req, res) => {
  try {
    const { senderBook, receiverBook, senderId, receiverId } = req.body;
    if (!senderBook || !receiverBook || !senderId || !receiverId) {
      return res.status(400).json({ error: "Missing exchange details" });
    }
    const newExchange = await db.addExchange({
      senderBook,
      receiverBook,
      senderId,
      receiverId,
    });
    res.status(201).json(newExchange);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/exchanges/:id', async (req, res) => {
  const { status } = req.body;
  try {
    const updated = await db.updateExchange(req.params.id, { status });
    if (!updated) return res.status(404).json({ error: "Exchange not found" });
    
    // If completed, we could swap owners or do other backend updates
    if (status === 'Completed') {
      // Swapping simulation
      const exchangeObj = updated;
      const senderBook = await db.getBookById(exchangeObj.senderBook.id);
      const receiverBook = await db.getBookById(exchangeObj.receiverBook.id);
      if (senderBook && receiverBook) {
        // Exchange details
        await db.updateBook(senderBook.id, { seller: receiverBook.seller });
        await db.updateBook(receiverBook.id, { seller: senderBook.seller });
      }
    }
    
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COMMUNITY
app.get('/api/community', async (req, res) => {
  try {
    const posts = await db.getCommunityPosts();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/community', async (req, res) => {
  const { user, type, title, content, bookDetails, bannerImage } = req.body;
  try {
    if (!user || !type || !title || !content) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const newPost = await db.addCommunityPost({
      user, type, title, content, bookDetails, bannerImage: bannerImage || "/images/image2.png"
    });
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/community/:id/like', async (req, res) => {
  try {
    const updated = await db.likeCommunityPost(req.params.id);
    if (!updated) return res.status(404).json({ error: "Post not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/community/:id/comment', async (req, res) => {
  const { user, text } = req.body;
  try {
    if (!user || !text) return res.status(400).json({ error: "Missing comment data" });
    const updated = await db.addCommunityComment(req.params.id, { user, text });
    if (!updated) return res.status(404).json({ error: "Post not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CHATS
app.get('/api/chats', async (req, res) => {
  try {
    const chats = await db.getChats();
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chats/message', async (req, res) => {
  const { chatId, bookId, bookTitle, buyerId, buyerName, sellerId, sellerName, senderId, text } = req.body;
  try {
    if (!chatId || !text) return res.status(400).json({ error: "Missing details" });
    const updatedChat = await db.addChatMessage(chatId, {
      bookId, bookTitle, buyerId, buyerName, sellerId, sellerName, senderId, text
    });
    res.json(updatedChat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN ENDPOINTS
app.get('/api/admin/reports', async (req, res) => {
  try {
    const reports = await db.getReports();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/reports', async (req, res) => {
  try {
    const newReport = await db.addReport(req.body);
    res.status(201).json(newReport);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/reports/:id', async (req, res) => {
  const { status } = req.body;
  try {
    const updated = await db.updateReport(req.params.id, status);
    if (!updated) return res.status(404).json({ error: "Report not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/stats', async (req, res) => {
  try {
    const books = await db.getBooks();
    const users = await db.getUsers();
    const exchanges = await db.getExchanges();
    const reports = await db.getReports();
    
    // Calculate simple stats
    const totalTransactions = books.filter(b => b.condition === 'New').length * 20; // Simulated transaction sales
    
    res.json({
      totalUsers: users.length,
      totalBooks: books.length,
      activeExchanges: exchanges.filter(e => e.status !== 'Completed' && e.status !== 'Rejected').length,
      pendingReports: reports.filter(r => r.status === 'Open').length,
      totalSales: totalTransactions + 150 // Mock sales + seed listings
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Socket.io connections
io.on('connection', (socket) => {
  console.log('User connected to live chat socket:', socket.id);
  
  socket.on('join_room', (chatId) => {
    socket.join(chatId);
    console.log(`Socket ${socket.id} joined chat room: ${chatId}`);
  });
  
  socket.on('send_message', async (data) => {
    const { chatId, bookId, bookTitle, buyerId, buyerName, sellerId, sellerName, senderId, text } = data;
    
    try {
      // Save message to JSON db
      const updatedChat = await db.addChatMessage(chatId, {
        bookId, bookTitle, buyerId, buyerName, sellerId, sellerName, senderId, text
      });
      
      // Broadcast back to room
      io.to(chatId).emit('message_received', {
        senderId,
        text,
        timestamp: new Date().toISOString()
      });
      
      console.log(`Socket message broadcasted in room ${chatId}: ${text}`);
    } catch (err) {
      console.error("Socket error processing message:", err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from live chat socket:', socket.id);
  });
});
