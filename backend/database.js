const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;
const JSON_DB_PATH = path.join(__dirname, 'data', 'db.json');

// Ensure data directory exists
const dataDir = path.dirname(JSON_DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial Seed Data
const getSeedData = () => {
  const books = [
    {
      id: "b1",
      title: "Autumn Whispers & Warm Tea",
      author: "Evelyn Sterling",
      category: "Romance",
      price: 12.99,
      rating: 4.8,
      condition: "Used",
      description: "A heart-warming tale of a cozy bookshop owner in a small rainy town who finds letters hidden inside vintage novels. Perfect for reading by the fireplace.",
      image: "/images/image5.png", // Cozy reading bed
      exchangeAvailable: true,
      exchangePreference: "Fiction, Thriller",
      seller: {
        id: "u2",
        name: "Clara Bennett",
        email: "clara@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
        rating: 4.9
      },
      reviews: [
        { id: "r1", user: "BookLover99", rating: 5, comment: "Pure magic. This book felt like a warm hug on a cold day!" },
        { id: "r2", user: "NovelNook", rating: 4, comment: "Super sweet romance with beautiful descriptions of books and pastries." }
      ],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
    },
    {
      id: "b2",
      title: "A Crimson Journal",
      author: "Arthur Conan Doyle",
      category: "Fiction",
      price: 8.50,
      rating: 4.5,
      condition: "New",
      description: "A deluxe edition of vintage mystery stories featuring beautiful canvas cover art and detailed notes on the margins. A beautiful addition to any bookshelf.",
      image: "/images/image3.png", // Red book cover "Book Title"
      exchangeAvailable: true,
      exchangePreference: "Academic, History",
      seller: {
        id: "u3",
        name: "Julian Brooks",
        email: "julian@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
        rating: 4.7
      },
      reviews: [
        { id: "r3", user: "MysteryFanatic", rating: 5, comment: "The binding is stunning and the stories are classics. Loved it!" }
      ],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "b3",
      title: "The Book Club Companion",
      author: "Florence Hughes",
      category: "Self-help",
      price: 15.00,
      rating: 4.6,
      condition: "Used",
      description: "An interactive planner designed for reading clubs, containing discussion starters, journal entry pages, and templates to keep track of shared readings.",
      image: "/images/image2.png", // Journal planner style
      exchangeAvailable: false,
      seller: {
        id: "u4",
        name: "Eleanor Vance",
        email: "eleanor@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
        rating: 4.8
      },
      reviews: [],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "b4",
      title: "Algorithms of Tomorrow",
      author: "Dr. Ryan Patel",
      category: "Technology",
      price: 45.00,
      rating: 4.9,
      condition: "New",
      description: "A modern guide to deep learning, algorithmic trading systems, and computer vision architectures, written for students and software professionals alike.",
      image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500",
      exchangeAvailable: true,
      exchangePreference: "Technology, Self-help",
      seller: {
        id: "u5",
        name: "Marcus Dev",
        email: "marcus@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
        rating: 4.5
      },
      reviews: [
        { id: "r4", user: "TechGuru", rating: 5, comment: "Exceptionally clear explanations. Best machine learning reference out there." }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: "b5",
      title: "Shadows in the library",
      author: "H. P. Craft",
      category: "Thriller",
      price: 9.99,
      rating: 4.2,
      condition: "Used",
      description: "A gothic mystery set in a prestigious university where old, cursed texts start disappearing and the student research assistants are the primary suspects.",
      image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500",
      exchangeAvailable: true,
      exchangePreference: "Fantasy, Romance",
      seller: {
        id: "u2",
        name: "Clara Bennett",
        email: "clara@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
        rating: 4.9
      },
      reviews: [],
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "b6",
      title: "The Chronicles of Eldoria",
      author: "J.R. Silverwood",
      category: "Fantasy",
      price: 18.50,
      rating: 4.7,
      condition: "New",
      description: "An epic adventure across floating islands and hidden valleys where ancient magic is rediscovered by a young librarian apprentice.",
      image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500",
      exchangeAvailable: false,
      seller: {
        id: "u3",
        name: "Julian Brooks",
        email: "julian@bookworm.com",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
        rating: 4.7
      },
      reviews: [],
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const users = [
    {
      id: "u1",
      name: "Admin User",
      email: "admin@bookworm.com",
      password: "password123",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
      balance: 150.00,
      wishlist: ["b1", "b4"],
      readingTracker: {
        bookId: "b1",
        currentPage: 45,
        totalPages: 320,
        status: "Reading"
      },
      purchaseHistory: [],
      savedCollections: ["c1"]
    },
    {
      id: "u2",
      name: "Clara Bennett",
      email: "clara@bookworm.com",
      password: "password123",
      role: "user",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      balance: 45.50,
      wishlist: ["b2"],
      readingTracker: {
        bookId: "b3",
        currentPage: 210,
        totalPages: 240,
        status: "Reading"
      },
      purchaseHistory: ["b6"],
      savedCollections: []
    },
    {
      id: "u3",
      name: "Julian Brooks",
      email: "julian@bookworm.com",
      password: "password123",
      role: "user",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      balance: 80.00,
      wishlist: [],
      readingTracker: null,
      purchaseHistory: [],
      savedCollections: []
    }
  ];

  const exchanges = [
    {
      id: "e1",
      senderBook: {
        id: "b2",
        title: "A Crimson Journal",
        author: "Arthur Conan Doyle",
        image: "/images/image3.png",
        owner: { id: "u3", name: "Julian Brooks" }
      },
      receiverBook: {
        id: "b1",
        title: "Autumn Whispers & Warm Tea",
        author: "Evelyn Sterling",
        image: "/images/image5.png",
        owner: { id: "u2", name: "Clara Bennett" }
      },
      senderId: "u3",
      receiverId: "u2",
      status: "Pending", // Pending, Accepted, Rejected, Completed
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const communityPosts = [
    {
      id: "p1",
      user: {
        id: "u2",
        name: "Clara Bennett",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100"
      },
      type: "recommendation", // recommendation, reading_list, collection
      title: "Cozy Books for Rainy Sunday Afternoons",
      content: "Here is my ultimate list of cozy books. If you love warm tea, rain tapping against the window, and slow-burn mysteries, you'll love these selections! I recently uploaded 'Autumn Whispers' if anyone wants to buy or exchange it.",
      likes: 12,
      bookDetails: {
        id: "b1",
        title: "Autumn Whispers & Warm Tea"
      },
      comments: [
        { id: "c1", user: "Julian Brooks", text: "This list looks amazing, sending you an exchange request for Autumn Whispers!" }
      ],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      bannerImage: "/images/image1.png" // What to read now
    },
    {
      id: "p2",
      user: {
        id: "u3",
        name: "Julian Brooks",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"
      },
      type: "collection",
      title: "Borcelle Readers Pick - June 2026",
      content: "Our reading group just decided on our picks for next month. Check out the collection and join our weekly chat sessions on Friday evenings!",
      likes: 8,
      comments: [],
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      bannerImage: "/images/image4.jpg" // Pick our next read
    }
  ];

  const chats = [
    {
      id: "chat_u2_u3_b1",
      bookId: "b1",
      bookTitle: "Autumn Whispers & Warm Tea",
      buyerId: "u3",
      buyerName: "Julian Brooks",
      sellerId: "u2",
      sellerName: "Clara Bennett",
      messages: [
        { senderId: "u3", text: "Hi Clara! I am interested in exchanging your book 'Autumn Whispers'. I have 'A Crimson Journal' available for swap.", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString() },
        { senderId: "u2", text: "Hi Julian! That sounds like a wonderful trade. Let me look at the exchange page and approve it.", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 20 * 60 * 1000).toISOString() }
      ]
    }
  ];

  const reports = [
    {
      id: "rep1",
      reporter: "Clara Bennett",
      type: "spam",
      reason: "Listing offers fake textbook downloads.",
      targetId: "b4",
      targetTitle: "Algorithms of Tomorrow",
      status: "Open",
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
    }
  ];

  return { books, users, exchanges, communityPosts, chats, reports };
};

// JSON Database Helper Object
const jsonDb = {
  read: () => {
    if (!fs.existsSync(JSON_DB_PATH)) {
      const initialData = getSeedData();
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
    try {
      const raw = fs.readFileSync(JSON_DB_PATH, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error("Error reading JSON database, resetting to seed:", err);
      const initialData = getSeedData();
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
  },
  write: (data) => {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  }
};

// Database interface
const db = {
  isMongo: false,
  
  init: async () => {
    if (MONGODB_URI) {
      try {
        await mongoose.connect(MONGODB_URI);
        db.isMongo = true;
        console.log("Connected successfully to MongoDB Atlas/Instance!");
        // We could define schema models dynamically here if MongoDB is connected.
        return;
      } catch (err) {
        console.warn("Failed connecting to MONGODB_URI. Falling back to local JSON database.");
      }
    }
    console.log("Using JSON file database fallback stored at:", JSON_DB_PATH);
    jsonDb.read(); // Initialize file
  },

  // BOOKS
  getBooks: async () => {
    const data = jsonDb.read();
    return data.books;
  },

  getBookById: async (id) => {
    const data = jsonDb.read();
    return data.books.find(b => b.id === id);
  },

  addBook: async (bookData) => {
    const data = jsonDb.read();
    const newBook = {
      id: 'b' + (data.books.length + 1) + '_' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
      reviews: [],
      ...bookData
    };
    data.books.unshift(newBook);
    jsonDb.write(data);
    return newBook;
  },

  updateBook: async (id, updateData) => {
    const data = jsonDb.read();
    const index = data.books.findIndex(b => b.id === id);
    if (index !== -1) {
      data.books[index] = { ...data.books[index], ...updateData };
      jsonDb.write(data);
      return data.books[index];
    }
    return null;
  },

  deleteBook: async (id) => {
    const data = jsonDb.read();
    const lengthBefore = data.books.length;
    data.books = data.books.filter(b => b.id !== id);
    jsonDb.write(data);
    return data.books.length < lengthBefore;
  },

  // USERS
  getUsers: async () => {
    const data = jsonDb.read();
    return data.users;
  },

  getUserById: async (id) => {
    const data = jsonDb.read();
    return data.users.find(u => u.id === id);
  },

  getUserByEmail: async (email) => {
    const data = jsonDb.read();
    return data.users.find(u => u.email === email);
  },

  addUser: async (userData) => {
    const data = jsonDb.read();
    const newUser = {
      id: 'u' + (data.users.length + 1),
      balance: 100.00,
      wishlist: [],
      readingTracker: null,
      purchaseHistory: [],
      savedCollections: [],
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
      ...userData
    };
    data.users.push(newUser);
    jsonDb.write(data);
    return newUser;
  },

  updateUser: async (id, updateData) => {
    const data = jsonDb.read();
    const index = data.users.findIndex(u => u.id === id);
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updateData };
      jsonDb.write(data);
      return data.users[index];
    }
    return null;
  },

  // EXCHANGES
  getExchanges: async () => {
    const data = jsonDb.read();
    return data.exchanges;
  },

  addExchange: async (exchangeData) => {
    const data = jsonDb.read();
    const newExchange = {
      id: 'e' + (data.exchanges.length + 1) + '_' + Math.random().toString(36).substring(2, 6),
      status: "Pending",
      createdAt: new Date().toISOString(),
      ...exchangeData
    };
    data.exchanges.unshift(newExchange);
    jsonDb.write(data);
    return newExchange;
  },

  updateExchange: async (id, updateData) => {
    const data = jsonDb.read();
    const index = data.exchanges.findIndex(e => e.id === id);
    if (index !== -1) {
      data.exchanges[index] = { ...data.exchanges[index], ...updateData };
      jsonDb.write(data);
      return data.exchanges[index];
    }
    return null;
  },

  // COMMUNITY POSTS
  getCommunityPosts: async () => {
    const data = jsonDb.read();
    return data.communityPosts;
  },

  addCommunityPost: async (postData) => {
    const data = jsonDb.read();
    const newPost = {
      id: 'p' + (data.communityPosts.length + 1) + '_' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: [],
      ...postData
    };
    data.communityPosts.unshift(newPost);
    jsonDb.write(data);
    return newPost;
  },

  addCommunityComment: async (postId, commentData) => {
    const data = jsonDb.read();
    const index = data.communityPosts.findIndex(p => p.id === postId);
    if (index !== -1) {
      const newComment = {
        id: 'c' + (data.communityPosts[index].comments.length + 1),
        createdAt: new Date().toISOString(),
        ...commentData
      };
      data.communityPosts[index].comments.push(newComment);
      jsonDb.write(data);
      return data.communityPosts[index];
    }
    return null;
  },

  likeCommunityPost: async (postId) => {
    const data = jsonDb.read();
    const index = data.communityPosts.findIndex(p => p.id === postId);
    if (index !== -1) {
      data.communityPosts[index].likes += 1;
      jsonDb.write(data);
      return data.communityPosts[index];
    }
    return null;
  },

  // CHATS / MESSAGES
  getChats: async () => {
    const data = jsonDb.read();
    return data.chats;
  },

  addChatMessage: async (chatId, messageData) => {
    const data = jsonDb.read();
    let index = data.chats.findIndex(c => c.id === chatId);
    const newMessage = {
      senderId: messageData.senderId,
      text: messageData.text,
      timestamp: new Date().toISOString()
    };
    
    if (index !== -1) {
      data.chats[index].messages.push(newMessage);
    } else {
      // Create chat if it doesn't exist
      const chatDetails = {
        id: chatId,
        bookId: messageData.bookId,
        bookTitle: messageData.bookTitle,
        buyerId: messageData.buyerId,
        buyerName: messageData.buyerName,
        sellerId: messageData.sellerId,
        sellerName: messageData.sellerName,
        messages: [newMessage]
      };
      data.chats.push(chatDetails);
      index = data.chats.length - 1;
    }
    jsonDb.write(data);
    return data.chats[index];
  },

  // ADMIN REPORTS
  getReports: async () => {
    const data = jsonDb.read();
    return data.reports;
  },

  addReport: async (reportData) => {
    const data = jsonDb.read();
    const newReport = {
      id: 'rep' + (data.reports.length + 1),
      createdAt: new Date().toISOString(),
      status: "Open",
      ...reportData
    };
    data.reports.unshift(newReport);
    jsonDb.write(data);
    return newReport;
  },

  updateReport: async (id, status) => {
    const data = jsonDb.read();
    const index = data.reports.findIndex(r => r.id === id);
    if (index !== -1) {
      data.reports[index].status = status;
      jsonDb.write(data);
      return data.reports[index];
    }
    return null;
  }
};

module.exports = db;
