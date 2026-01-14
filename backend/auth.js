class AuthSystem {
  constructor() {
    this.init();
    this.currentUser = this.getCurrentUser();
  }

  init() {
    if (!localStorage.getItem('users')) {
      const defaultUsers = [
        {
          id: 1,
          name: 'Admin ShoeHelmet',
          email: 'admin@shoehelmet.id',
          password: 'admin123',
          role: 'admin',
          phone: '081234567890',
          avatar: 'https://ui-avatars.com/api/?name=Admin+ShoeHelmet&background=fbbf24&color=000&bold=true',
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          name: 'Muhammad Zein',
          email: 'user@example.com',
          password: 'user123',
          role: 'user',
          phone: '081234567891',
          avatar: 'https://ui-avatars.com/api/?name=Muhammad+Zein&background=65A373&color=fff&bold=true',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem('users', JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem('orders')) {
      localStorage.setItem('orders', JSON.stringify([]));
    }

    if (!localStorage.getItem('activities')) {
      localStorage.setItem('activities', JSON.stringify([]));
    }

    console.log('✅ Auth System Initialized');
  }

  
  login(email, password) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      const userSession = { ...user };
      delete userSession.password;
      
      localStorage.setItem('currentUser', JSON.stringify(userSession));
      this.currentUser = userSession;
      
      this.logActivity(userSession.id, 'login', `${userSession.name} logged in`);
      
      return { 
        success: true, 
        user: userSession,
        message: `Selamat datang, ${userSession.name}!`
      };
    }
    
    return { 
      success: false, 
      message: 'Email atau password salah' 
    };
  }

  register(userData) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.email === userData.email)) {
      return { 
        success: false, 
        message: 'Email sudah terdaftar' 
      };
    }

    const newUser = {
      id: Date.now(),
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: 'user',
      phone: userData.phone || '',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=65A373&color=fff&bold=true`,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    this.logActivity(newUser.id, 'register', `New user registered: ${newUser.name}`);
    
    return { 
      success: true, 
      message: 'Registrasi berhasil!',
      user: newUser
    };
  }

  logout() {
    if (this.currentUser) {
      this.logActivity(this.currentUser.id, 'logout', `${this.currentUser.name} logged out`);
    }
    
    localStorage.removeItem('currentUser');
    this.currentUser = null;
    window.location.href = 'index.html';
  }

 
  getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn() {
    return this.currentUser !== null;
  }

  isAdmin() {
    return this.currentUser && this.currentUser.role === 'admin';
  }

  isUser() {
    return this.currentUser && this.currentUser.role === 'user';
  }

  requireAuth(requiredRole = null) {
    if (!this.isLoggedIn()) {
      alert('⛔ Anda harus login terlebih dahulu!');
      window.location.href = 'login.html';
      return false;
    }

    if (requiredRole === 'admin' && !this.isAdmin()) {
      alert('⛔ Akses Ditolak!\n\nHalaman ini hanya untuk Administrator.');
      window.location.href = 'index.html';
      return false;
    }

    return true;
  }

  getAllUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    return users.map(u => {
      const user = { ...u };
      delete user.password;
      return user;
    });
  }


  createOrder(orderData) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    const newOrder = {
      id: `ORD-${Date.now()}`,
      customerName: orderData.name,
      phone: orderData.phone,
      service: orderData.service,
      quantity: orderData.quantity,
      date: orderData.date,
      delivery: orderData.delivery,
      notes: orderData.notes || '-',
      total: orderData.total,
      status: 'pending',
      userId: this.currentUser ? this.currentUser.id : null,
      createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    if (this.currentUser) {
      this.logActivity(this.currentUser.id, 'order', `New order created: ${newOrder.id}`);
    }
    
    return { success: true, order: newOrder };
  }

  getAllOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
  }

  getOrdersByUser(userId) {
    const orders = this.getAllOrders();
    return orders.filter(o => o.userId === userId);
  }

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getAllOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
      orders[orderIndex].status = newStatus;
      orders[orderIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('orders', JSON.stringify(orders));
      
      this.logActivity(this.currentUser.id, 'order_update', `Order ${orderId} status changed to ${newStatus}`);
      
      return { success: true, order: orders[orderIndex] };
    }
    
    return { success: false, message: 'Order not found' };
  }


  getStats() {
    const orders = this.getAllOrders();
    const users = this.getAllUsers();
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    });

    const monthlyRevenue = monthlyOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);

    const pendingOrders = orders.filter(o => o.status === 'pending').length;

    return {
      totalOrders: monthlyOrders.length,
      totalRevenue: monthlyRevenue,
      pendingOrders: pendingOrders,
      totalCustomers: users.length
    };
  }


  logActivity(userId, action, description) {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    
    activities.push({
      id: Date.now(),
      userId: userId,
      action: action,
      description: description,
      timestamp: new Date().toISOString()
    });
    
    if (activities.length > 100) {
      activities.shift();
    }
    
    localStorage.setItem('activities', JSON.stringify(activities));
  }

  getRecentActivities(limit = 10) {
    const activities = JSON.parse(localStorage.getItem('activities')) || [];
    return activities.slice(-limit).reverse();
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}


const auth = new AuthSystem();


function updateAuthUI() {
  const loginBtn = document.getElementById('loginBtn');
  const userProfile = document.getElementById('userProfile');
  const userName = document.getElementById('userName');
  const userRole = document.getElementById('userRole');
  const dashboardLink = document.getElementById('dashboardLink');
  const userAvatar = document.getElementById('userAvatar');

  if (auth.isLoggedIn()) {
    if (loginBtn) loginBtn.style.display = 'none';
    
    if (userProfile) {
      userProfile.style.display = 'flex';
      
      if (userName) userName.textContent = auth.currentUser.name;
      
      if (userRole) {
        if (auth.isAdmin()) {
          userRole.textContent = 'Administrator';
          userRole.style.color = '#fbbf24';
        } else {
          userRole.textContent = 'Member';
          userRole.style.color = '#65A373';
        }
      }
      
      if (userAvatar && auth.currentUser.avatar) {
        userAvatar.src = auth.currentUser.avatar;
      }
    }
    
    if (dashboardLink && auth.isAdmin()) {
      dashboardLink.style.display = 'flex';
    }
  } else {
    if (loginBtn) loginBtn.style.display = 'flex';
    if (userProfile) userProfile.style.display = 'none';
    if (dashboardLink) dashboardLink.style.display = 'none';
  }
}

function handleLogout() {
  if (confirm('Yakin ingin keluar?')) {
    auth.logout();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', updateAuthUI);
} else {
  updateAuthUI();
}

console.log('✅ Auth System Loaded');