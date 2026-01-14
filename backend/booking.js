class BookingSystem {
  constructor() {
    this.services = {
      'Fast Clean': { price: 35000, description: 'Pembersihan luar (Upper & Midsole)' },
      'Deep Clean': { price: 60000, description: 'Pembersihan menyeluruh' },
      'Unyellowing': { price: 50000, description: 'Putihkan sole kuning' },
      'Helmet Care': { price: 40000, description: 'Cuci helm + anti bakteri' }
    };

    this.deliveryOptions = {
      'Drop di Toko': 0,
      'Pick Up Delivery': 15000
    };

    this.init();
  }

  init() {
    if (document.getElementById('bookingForm')) {
      this.setupBookingForm();
    }
  }

  setupBookingForm() {
    if (auth.isLoggedIn()) {
      const nameInput = document.getElementById('name');
      const whatsappInput = document.getElementById('whatsapp');
      
      if (nameInput && !nameInput.value) {
        nameInput.value = auth.currentUser.name;
      }
      if (whatsappInput && !whatsappInput.value) {
        whatsappInput.value = auth.currentUser.phone;
      }

      const userBadge = document.getElementById('userInfoBadge');
      const bookingAsUser = document.getElementById('bookingAsUser');
      if (userBadge && bookingAsUser) {
        bookingAsUser.textContent = auth.currentUser.name;
        userBadge.style.display = 'flex';
      }
    }

    const dateInput = document.getElementById('pickupDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
      dateInput.value = today;
    }

    this.updateTotal();
  }

  calculateTotal() {
    const selectedService = document.querySelector('input[name="service"]:checked');
    const selectedDelivery = document.querySelector('input[name="delivery"]:checked');
    const quantity = parseInt(document.getElementById('quantity').value) || 1;

    if (!selectedService || !selectedDelivery) {
      return { serviceTotal: 0, deliveryCost: 0, grandTotal: 0 };
    }

    const serviceName = selectedService.value;
    const unitPrice = parseInt(selectedService.getAttribute('data-price'));
    const deliveryCost = parseInt(selectedDelivery.getAttribute('data-cost')) || 0;

    const serviceTotal = unitPrice * quantity;
    const grandTotal = serviceTotal + deliveryCost;

    return {
      serviceName,
      unitPrice,
      quantity,
      serviceTotal,
      deliveryMethod: selectedDelivery.value,
      deliveryCost,
      grandTotal
    };
  }

  updateTotal() {
    const totals = this.calculateTotal();

    const serviceName = document.getElementById('summary-service-name');
    const serviceTotal = document.getElementById('summary-service-total');
    
    if (serviceName) {
      serviceName.textContent = `${totals.serviceName} (x${totals.quantity})`;
    }
    if (serviceTotal) {
      serviceTotal.textContent = formatCurrency(totals.serviceTotal);
    }

    const deliveryCost = document.getElementById('summary-delivery-cost');
    if (deliveryCost) {
      if (totals.deliveryCost === 0) {
        deliveryCost.textContent = 'Gratis';
        deliveryCost.classList.remove('text-white');
        deliveryCost.classList.add('text-primary');
      } else {
        deliveryCost.textContent = formatCurrency(totals.deliveryCost);
        deliveryCost.classList.remove('text-primary');
        deliveryCost.classList.add('text-white');
      }
    }

    const totalPrice = document.getElementById('total-price');
    if (totalPrice) {
      totalPrice.textContent = formatCurrency(totals.grandTotal);
    }
  }

  validateBooking() {
    const name = document.getElementById('name').value.trim();
    const whatsapp = document.getElementById('whatsapp').value.trim();
    const date = document.getElementById('pickupDate').value;

    if (!name) {
      alert('⚠️ Mohon isi Nama Lengkap!');
      return false;
    }

    if (!whatsapp) {
      alert('⚠️ Mohon isi Nomor WhatsApp!');
      return false;
    }

    if (!date) {
      alert('⚠️ Mohon pilih Tanggal Booking!');
      return false;
    }

    const selectedService = document.querySelector('input[name="service"]:checked');
    if (!selectedService) {
      alert('⚠️ Mohon pilih Paket Layanan!');
      return false;
    }

    return true;
  }

  createBooking() {
    if (!this.validateBooking()) {
      return null;
    }

    const totals = this.calculateTotal();
    const name = document.getElementById('name').value.trim();
    const whatsapp = document.getElementById('whatsapp').value.trim();
    const date = document.getElementById('pickupDate').value;
    const notes = document.getElementById('notes').value.trim();

    const bookingData = {
      name,
      phone: whatsapp,
      service: totals.serviceName,
      quantity: totals.quantity,
      date,
      delivery: totals.deliveryMethod,
      notes,
      total: totals.grandTotal
    };

    const result = auth.createOrder(bookingData);

    if (result.success) {
      console.log('✅ Booking created:', result.order.id);
      return result.order;
    } else {
      console.error('❌ Failed to create booking:', result.message);
      return null;
    }
  }

  sendToWhatsApp() {
    const order = this.createBooking();
    
    if (!order) {
      return;
    }

    const adminNumber = '6285881872733'; 

    const message = `🔔 *BOOKING BARU - ShoeHelmet.ID*%0A%0A` +
      `📋 *ID Pesanan:* ${order.id}%0A` +
      `👤 *Nama:* ${order.customerName}%0A` +
      `📱 *WhatsApp:* ${order.phone}%0A%0A` +
      `👟 *Layanan:* ${order.service}%0A` +
      `🔢 *Jumlah:* ${order.quantity} Pcs%0A` +
      `📅 *Tanggal:* ${formatDate(order.date)}%0A` +
      `🚚 *Metode:* ${order.delivery}%0A` +
      `💰 *Total:* ${formatCurrency(order.total)}%0A%0A` +
      `📝 *Catatan:* ${order.notes || '-'}%0A%0A` +
      `_Terima kasih telah mempercayai ShoeHelmet.ID! 🙏_`;

    window.open(`https://wa.me/${adminNumber}?text=${message}`, '_blank');

    alert(`✅ Booking Berhasil!\n\nID: ${order.id}\nTotal: ${formatCurrency(order.total)}\n\nSilakan lanjutkan ke WhatsApp untuk konfirmasi.`);
    
    setTimeout(() => {
      document.getElementById('bookingForm').reset();
      this.updateTotal();
      if (auth.isLoggedIn()) {
        this.setupBookingForm();
      }
    }, 1000);
  }
}

const bookingSystem = new BookingSystem();

function updateTotal() {
  bookingSystem.updateTotal();
}

function sendToWhatsapp() {
  bookingSystem.sendToWhatsApp();
}

console.log('✅ Booking System Loaded');