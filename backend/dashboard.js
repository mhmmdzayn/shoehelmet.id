class DashboardApp {
  constructor() {
    this.checkAdminAuth();
    this.initializeProfile();
    this.initializeEventListeners();
    this.loadDashboardData();
  }

  checkAdminAuth() {
    if (!auth.requireAuth('admin')) {
      return;
    }
  }

  initializeProfile() {
    const currentUser = auth.getCurrentUser();
    if (currentUser) {
      const adminName = document.getElementById('adminName');
      const adminNameTop = document.getElementById('adminNameTop');
      const adminAvatarTop = document.getElementById('adminAvatarTop');

      if (adminName) adminName.textContent = currentUser.name;
      if (adminNameTop) adminNameTop.textContent = currentUser.name;
      if (adminAvatarTop && currentUser.avatar) {
        adminAvatarTop.src = currentUser.avatar;
      }
    }
  }

  initializeEventListeners() {
  }

  loadDashboardData() {
    this.loadStatistics();
    this.loadRecentOrders();
    this.loadRecentActivities();
  }

  loadStatistics() {
    const stats = auth.getStats();
    
    const elements = {
      totalOrders: document.getElementById('statTotalOrders'),
      totalRevenue: document.getElementById('statTotalRevenue'),
      pendingOrders: document.getElementById('statPendingOrders'),
      totalCustomers: document.getElementById('statTotalCustomers'),
      pendingCount: document.getElementById('statPendingCount'),
      pendingBadge: document.getElementById('pendingOrdersBadge')
    };

    if (elements.totalOrders) elements.totalOrders.textContent = stats.totalOrders || 0;
    if (elements.totalRevenue) elements.totalRevenue.textContent = formatCurrency(stats.totalRevenue || 0);
    if (elements.pendingOrders) elements.pendingOrders.textContent = stats.pendingOrders || 0;
    if (elements.totalCustomers) elements.totalCustomers.textContent = stats.totalCustomers || 0;
    if (elements.pendingCount) elements.pendingCount.textContent = stats.pendingOrders || 0;
    if (elements.pendingBadge) elements.pendingBadge.textContent = stats.pendingOrders || 0;

    console.log('📊 Statistics loaded:', stats);
  }

  loadRecentOrders() {
    const orders = auth.getAllOrders();
    const recentOrders = orders.slice(-5).reverse();
    const tbody = document.getElementById('recentOrdersBody');
    
    if (!tbody) return;

    if (recentOrders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-400">Belum ada pesanan</td></tr>';
      return;
    }

    tbody.innerHTML = recentOrders.map(order => `
      <tr class="border-b hover:bg-gray-50">
        <td class="py-3 px-4 text-sm">${order.id}</td>
        <td class="py-3 px-4">${order.customerName}</td>
        <td class="py-3 px-4">${order.service}</td>
        <td class="py-3 px-4">${formatDate(order.createdAt)}</td>
        <td class="py-3 px-4">${this.getStatusBadge(order.status)}</td>
        <td class="py-3 px-4 font-bold">${formatCurrency(order.total)}</td>
      </tr>
    `).join('');
  }

  loadRecentActivities() {
    const activities = auth.getRecentActivities(5);
    const container = document.getElementById('recentActivitiesContainer');
    
    if (!container) return;

    if (activities.length === 0) {
      container.innerHTML = '<p class="text-gray-400 text-sm">Belum ada aktivitas</p>';
      return;
    }

    container.innerHTML = activities.map(activity => `
      <div class="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
        <div class="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
          <i class="fas fa-${this.getActivityIcon(activity.action)} text-primary text-sm"></i>
        </div>
        <div class="flex-1">
          <p class="text-sm text-gray-800">${activity.description}</p>
          <p class="text-xs text-gray-500 mt-1">${formatDateTime(activity.timestamp)}</p>
        </div>
      </div>
    `).join('');
  }

  getStatusBadge(status) {
    const badges = {
      pending: '<span class="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Pending</span>',
      processing: '<span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Processing</span>',
      completed: '<span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Completed</span>',
      cancelled: '<span class="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Cancelled</span>'
    };
    return badges[status] || badges.pending;
  }

  getActivityIcon(action) {
    const icons = {
      login: 'sign-in-alt',
      logout: 'sign-out-alt',
      register: 'user-plus',
      order: 'shopping-cart',
      order_update: 'edit'
    };
    return icons[action] || 'circle';
  }
}

function loadOrdersData() {
  const orders = auth.getAllOrders();
  const tbody = document.getElementById('allOrdersBody');
  
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center py-8 text-gray-400">Belum ada pesanan</td></tr>';
    return;
  }

  tbody.innerHTML = orders.reverse().map(order => `
    <tr class="border-b hover:bg-gray-50">
      <td class="py-3 px-4 text-sm">${order.id}</td>
      <td class="py-3 px-4">
        <div>
          <p class="font-semibold">${order.customerName}</p>
          <p class="text-xs text-gray-500">${order.phone}</p>
        </div>
      </td>
      <td class="py-3 px-4">${order.service}</td>
      <td class="py-3 px-4 text-center">${order.quantity}</td>
      <td class="py-3 px-4">${formatDate(order.createdAt)}</td>
      <td class="py-3 px-4">${getStatusBadgeForTable(order.status)}</td>
      <td class="py-3 px-4 font-bold">${formatCurrency(order.total)}</td>
      <td class="py-3 px-4">
        <select onchange="updateOrderStatus('${order.id}', this.value)" class="text-sm border border-gray-300 rounded px-2 py-1">
          <option value="">Ubah Status</option>
          <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
          <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
          <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
    </tr>
  `).join('');
}

function getStatusBadgeForTable(status) {
  const badges = {
    pending: '<span class="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Pending</span>',
    processing: '<span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Processing</span>',
    completed: '<span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Completed</span>',
    cancelled: '<span class="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Cancelled</span>'
  };
  return badges[status] || badges.pending;
}

function updateOrderStatus(orderId, newStatus) {
  if (!newStatus) return;
  
  const result = auth.updateOrderStatus(orderId, newStatus);
  
  if (result.success) {
    showToast(`Status pesanan ${orderId} diubah menjadi ${newStatus}`, 'success');
    loadOrdersData();
    if (window.dashboardApp) {
      window.dashboardApp.loadDashboardData();
    }
  } else {
    showToast('Gagal mengubah status: ' + result.message, 'error');
  }
}

function loadCustomersData() {
  const customers = auth.getAllUsers();
  const tbody = document.getElementById('customersBody');
  
  if (!tbody) return;

  tbody.innerHTML = customers.map(customer => `
    <tr class="border-b hover:bg-gray-50">
      <td class="py-3 px-4">${customer.id}</td>
      <td class="py-3 px-4">
        <div class="flex items-center gap-3">
          <img src="${customer.avatar}" alt="${customer.name}" class="w-8 h-8 rounded-lg">
          <span class="font-semibold">${customer.name}</span>
        </div>
      </td>
      <td class="py-3 px-4">${customer.email}</td>
      <td class="py-3 px-4">${customer.phone}</td>
      <td class="py-3 px-4">
        <span class="px-3 py-1 rounded-full text-xs font-bold ${
          customer.role === 'admin' 
            ? 'bg-yellow-100 text-yellow-700' 
            : 'bg-green-100 text-green-700'
        }">
          ${customer.role.toUpperCase()}
        </span>
      </td>
      <td class="py-3 px-4">${formatDate(customer.createdAt)}</td>
    </tr>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  window.dashboardApp = new DashboardApp();
  console.log('✅ Dashboard initialized');
});

console.log('✅ Dashboard.js Loaded');