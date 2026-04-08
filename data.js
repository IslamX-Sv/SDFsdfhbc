// ========== СИСТЕМА АВТОРИЗАЦИИ ==========
let currentUser = null;

const users = [
    { id: 1, login: 'admin', password: 'admin123', role: 'admin', name: 'Администратор', phone: '+79289998877', email: 'admin@avtoprokat.ru' },
    { id: 2, login: 'manager', password: 'manager123', role: 'manager', name: 'Менеджер', phone: '+79289998878', email: 'manager@avtoprokat.ru' },
    { id: 3, login: 'driver', password: 'driver123', role: 'driver', name: 'Водитель', phone: '+79289998879', email: 'driver@avtoprokat.ru' }
];

// Текущий пользователь
function login(login, password) {
    const user = users.find(u => u.login === login && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('avtoprokat_user', JSON.stringify(user));
        logUserAction(user.id, user.name, 'Вход в систему');
        return true;
    }
    return false;
}

function logout() {
    if (currentUser) {
        logUserAction(currentUser.id, currentUser.name, 'Выход из системы');
    }
    currentUser = null;
    localStorage.removeItem('avtoprokat_user');
}

function checkAuth() {
    const savedUser = localStorage.getItem('avtoprokat_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        return true;
    }
    return false;
}

function isAdmin() { return currentUser && currentUser.role === 'admin'; }
function isManager() { return currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager'); }
function isDriver() { return currentUser && (currentUser.role === 'admin' || currentUser.role === 'driver'); }

// ========== ЛОГИРОВАНИЕ ДЕЙСТВИЙ ==========
let userLogs = [];

function logUserAction(userId, userName, action) {
    const log = {
        id: Date.now(),
        userId: userId,
        userName: userName,
        action: action,
        ip: '127.0.0.1',
        timestamp: new Date().toLocaleString()
    };
    userLogs.unshift(log);
    if (userLogs.length > 1000) userLogs.pop();
    localStorage.setItem('avtoprokat_logs', JSON.stringify(userLogs));
}

function getUserLogs() { return JSON.parse(localStorage.getItem('avtoprokat_logs') || '[]'); }

// ========== ЧЕРНЫЙ СПИСОК ==========
let blacklist = [];

function isUserBlocked(phone) {
    const blocked = JSON.parse(localStorage.getItem('avtoprokat_blacklist') || '[]');
    return blocked.find(b => b.phone === phone);
}

function addToBlacklist(phone, reason) {
    let blocked = JSON.parse(localStorage.getItem('avtoprokat_blacklist') || '[]');
    blocked.push({ phone: phone, reason: reason, date: new Date().toLocaleString() });
    localStorage.setItem('avtoprokat_blacklist', JSON.stringify(blocked));
}

function removeFromBlacklist(phone) {
    let blocked = JSON.parse(localStorage.getItem('avtoprokat_blacklist') || '[]');
    blocked = blocked.filter(b => b.phone !== phone);
    localStorage.setItem('avtoprokat_blacklist', JSON.stringify(blocked));
}

// ========== БАЗА ДАННЫХ ==========
let carsData = [
    {
        id: 1,
        name: "Mercedes-Benz E-Class",
        price: 6900,
        image: null,
        features: "Премиум, Кожа, Wi-Fi",
        transmission: "Автомат",
        engine: "2.0 л / 258 л.с.",
        fuel: "95",
        consumption: "8.5 л/100км"
    },
    {
        id: 2,
        name: "BMW X5",
        price: 9900,
        image: null,
        features: "Полный привод, 350 л.с.",
        transmission: "Автомат",
        engine: "3.0 л / 350 л.с.",
        fuel: "95",
        consumption: "11.5 л/100км"
    },
    {
        id: 3,
        name: "Hyundai Solaris",
        price: 2500,
        image: null,
        features: "Эконом, Кондиционер",
        transmission: "Автомат",
        engine: "1.6 л / 123 л.с.",
        fuel: "92",
        consumption: "7.2 л/100км"
    },
    {
        id: 4,
        name: "Kia Sportage",
        price: 4200,
        image: null,
        features: "Кроссовер, Bluetooth",
        transmission: "Автомат",
        engine: "2.0 л / 150 л.с.",
        fuel: "92",
        consumption: "9.0 л/100км"
    }
];

let ordersData = [];
let bookingsData = []; // Бронирования с датами

// ========== ДОПОЛНИТЕЛЬНЫЕ УСЛУГИ ==========
let extraServices = [
    { id: 'delivery', name: 'Доставка авто', price: 500, type: 'one_time', icon: 'fa-truck' },
    { id: 'airport', name: 'Встреча в аэропорту', price: 1000, type: 'one_time', icon: 'fa-plane' },
    { id: 'child_seat', name: 'Детское кресло', price: 300, type: 'per_day', icon: 'fa-child' },
    { id: 'navigator', name: 'Навигатор', price: 200, type: 'per_day', icon: 'fa-map' },
    { id: 'dashcam', name: 'Видеорегистратор', price: 150, type: 'per_day', icon: 'fa-video' }
];

// ========== ПРОМОКОДЫ ==========
let promocodesData = [
    {
        id: 1,
        code: 'WELCOME10',
        discount_type: 'percent',
        discount_value: 10,
        max_uses: 100,
        used_count: 0,
        valid_from: '2024-01-01',
        valid_to: '2024-12-31',
        min_order_amount: 1000,
        active: true
    },
    {
        id: 2,
        code: 'WEEKEND15',
        discount_type: 'percent',
        discount_value: 15,
        max_uses: 50,
        used_count: 0,
        valid_from: '2024-01-01',
        valid_to: '2024-12-31',
        min_order_amount: 5000,
        active: true
    },
    {
        id: 3,
        code: 'LONGTERM1000',
        discount_type: 'fixed',
        discount_value: 1000,
        max_uses: 30,
        used_count: 0,
        valid_from: '2024-01-01',
        valid_to: '2024-12-31',
        min_order_amount: 10000,
        active: true
    }
];

// ========== ОТЗЫВЫ ==========
let reviewsData = [
    {
        id: 1,
        name: "Ахмед",
        rating: 5,
        text: "Отличный сервис! Машина чистая, менеджеры вежливые. Обязательно обращусь еще!",
        date: "2024-01-15",
        status: "approved"
    },
    {
        id: 2,
        name: "Мадина",
        rating: 5,
        text: "Брала BMW X5 на выходные. Все прошло отлично, машина в идеальном состоянии.",
        date: "2024-01-20",
        status: "approved"
    }
];

// ========== ЧАТ ==========
let chatMessagesData = [
    {
        id: 1,
        name: "Менеджер",
        message: "Добро пожаловать! Чем могу помочь?",
        time: new Date().toLocaleTimeString(),
        isAdmin: true,
        userId: null
    }
];

// ========== СТАТУСЫ БРОНИРОВАНИЯ ==========
const bookingStatuses = {
    pending: { name: 'Ожидает подтверждения', color: '#ffc107', icon: 'fa-clock' },
    confirmed: { name: 'Подтверждено', color: '#17a2b8', icon: 'fa-check-circle' },
    paid: { name: 'Оплачено', color: '#28a745', icon: 'fa-credit-card' },
    issued: { name: 'Выдан', color: '#007bff', icon: 'fa-car' },
    returned: { name: 'Возвращен', color: '#6c757d', icon: 'fa-undo' },
    cancelled: { name: 'Отменен', color: '#dc3545', icon: 'fa-times-circle' }
};

// ========== ИСТОРИЯ ЗАКАЗОВ КЛИЕНТОВ ==========
let clientOrders = [];

// ========== ФУНКЦИИ ДЛЯ РАБОТЫ С ДАННЫМИ ==========
function loadData() {
    const savedCars = localStorage.getItem('avtoprokat_cars');
    const savedOrders = localStorage.getItem('avtoprokat_orders');
    const savedBookings = localStorage.getItem('avtoprokat_bookings');
    const savedReviews = localStorage.getItem('avtoprokat_reviews');
    const savedChat = localStorage.getItem('avtoprokat_chat');
    const savedPromocodes = localStorage.getItem('avtoprokat_promocodes');
    const savedClientOrders = localStorage.getItem('avtoprokat_client_orders');
    const savedLogs = localStorage.getItem('avtoprokat_logs');
    
    if (savedCars) carsData = JSON.parse(savedCars);
    if (savedOrders) ordersData = JSON.parse(savedOrders);
    if (savedBookings) bookingsData = JSON.parse(savedBookings);
    if (savedReviews) reviewsData = JSON.parse(savedReviews);
    if (savedChat) chatMessagesData = JSON.parse(savedChat);
    if (savedPromocodes) promocodesData = JSON.parse(savedPromocodes);
    if (savedClientOrders) clientOrders = JSON.parse(savedClientOrders);
    if (savedLogs) userLogs = JSON.parse(savedLogs);
    
    checkAuth();
}

function saveData() {
    localStorage.setItem('avtoprokat_cars', JSON.stringify(carsData));
    localStorage.setItem('avtoprokat_orders', JSON.stringify(ordersData));
    localStorage.setItem('avtoprokat_bookings', JSON.stringify(bookingsData));
    localStorage.setItem('avtoprokat_reviews', JSON.stringify(reviewsData));
    localStorage.setItem('avtoprokat_chat', JSON.stringify(chatMessagesData));
    localStorage.setItem('avtoprokat_promocodes', JSON.stringify(promocodesData));
    localStorage.setItem('avtoprokat_client_orders', JSON.stringify(clientOrders));
}

// ========== ФУНКЦИИ ДЛЯ МАШИН ==========
function getCars() { return carsData; }
function getCarById(id) { return carsData.find(c => c.id == id); }

function addCar(car) {
    const newId = carsData.length > 0 ? Math.max(...carsData.map(c => c.id)) + 1 : 1;
    carsData.push({ ...car, id: newId });
    saveData();
}

function updateCar(id, updatedCar) {
    const index = carsData.findIndex(c => c.id == id);
    if (index !== -1) {
        carsData[index] = { ...carsData[index], ...updatedCar, id: id };
        saveData();
    }
}

function deleteCar(id) {
    carsData = carsData.filter(c => c.id != id);
    saveData();
}

// ========== ФУНКЦИИ ДЛЯ БРОНИРОВАНИЙ ==========
function getBookings() { return bookingsData; }

function getCarBookings(carId) {
    return bookingsData.filter(b => b.carId == carId && b.status !== 'cancelled');
}

function isCarAvailable(carId, startDate, endDate, excludeBookingId = null) {
    const bookings = getCarBookings(carId);
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let booking of bookings) {
        if (excludeBookingId && booking.id === excludeBookingId) continue;
        
        const bookingStart = new Date(booking.startDate);
        const bookingEnd = new Date(booking.endDate);
        
        if ((start <= bookingEnd && end >= bookingStart)) {
            return false;
        }
    }
    return true;
}

function addBooking(booking) {
    const newBooking = {
        id: Date.now(),
        ...booking,
        createdAt: new Date().toISOString(),
        status: 'pending'
    };
    bookingsData.push(newBooking);
    saveData();
    
    // Создаем заказ
    addOrder({
        name: booking.clientName,
        phone: booking.clientPhone,
        car: getCarById(booking.carId)?.name || 'Автомобиль',
        bookingId: newBooking.id,
        startDate: booking.startDate,
        endDate: booking.endDate,
        totalAmount: booking.totalAmount,
        services: booking.services
    });
    
    return newBooking;
}

function updateBookingStatus(id, status) {
    const index = bookingsData.findIndex(b => b.id == id);
    if (index !== -1) {
        bookingsData[index].status = status;
        if (status === 'confirmed') {
            sendNotification(bookingsData[index].clientPhone, `Ваше бронирование подтверждено!`);
        }
        if (status === 'cancelled') {
            sendNotification(bookingsData[index].clientPhone, `Бронирование отменено.`);
        }
        saveData();
    }
}

function deleteBooking(id) {
    bookingsData = bookingsData.filter(b => b.id != id);
    saveData();
}

// ========== ФУНКЦИИ ДЛЯ ЗАЯВОК ==========
function addOrder(order) {
    const newOrder = {
        id: Date.now(),
        ...order,
        date: new Date().toLocaleString('ru-RU'),
        status: 'pending'
    };
    ordersData.push(newOrder);
    saveData();
    
    // Сохраняем в историю клиента
    if (order.phone) {
        addToClientHistory(order.phone, newOrder);
    }
    
    // Уведомление
    sendTelegramMessage(`🆕 НОВАЯ ЗАЯВКА!\n\n👤 Имя: ${order.name}\n📞 Телефон: ${order.phone}\n🚗 Авто: ${order.car || 'Не указана'}\n📅 С: ${order.startDate || '—'} По: ${order.endDate || '—'}\n💰 Сумма: ${order.totalAmount || 0}₽\n⏰ Время: ${newOrder.date}`);
    
    return newOrder;
}

function getOrders() { return ordersData; }

function updateOrderStatus(id, status) {
    const index = ordersData.findIndex(o => o.id == id);
    if (index !== -1) {
        ordersData[index].status = status;
        saveData();
    }
}

// ========== ИСТОРИЯ КЛИЕНТОВ ==========
function addToClientHistory(phone, order) {
    let history = JSON.parse(localStorage.getItem(`client_history_${phone}`) || '[]');
    history.unshift(order);
    if (history.length > 50) history.pop();
    localStorage.setItem(`client_history_${phone}`, JSON.stringify(history));
}

function getClientHistory(phone) {
    return JSON.parse(localStorage.getItem(`client_history_${phone}`) || '[]');
}

// ========== РАСЧЕТ СТОИМОСТИ ==========
function calculateRentCost(carPrice, startDate, endDate, selectedServices = []) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    
    let baseCost = carPrice * days;
    
    // Скидка за долгосрочную аренду
    let discount = 0;
    if (days >= 30) discount = 0.20; // 20% скидка на 30+ дней
    else if (days >= 7) discount = 0.10; // 10% скидка на 7+ дней
    else if (days >= 3) discount = 0.05; // 5% скидка на 3+ дней
    
    let discountedCost = baseCost * (1 - discount);
    
    // Дополнительные услуги
    let servicesCost = 0;
    for (let service of selectedServices) {
        const serviceInfo = extraServices.find(s => s.id === service.id);
        if (serviceInfo) {
            if (serviceInfo.type === 'per_day') {
                servicesCost += serviceInfo.price * days;
            } else {
                servicesCost += serviceInfo.price;
            }
        }
    }
    
    return {
        days: days,
        baseCost: baseCost,
        discount: discount,
        discountAmount: baseCost * discount,
        discountedCost: discountedCost,
        servicesCost: servicesCost,
        totalCost: discountedCost + servicesCost
    };
}

// ========== ПРОМОКОДЫ ==========
function validatePromocode(code, orderAmount) {
    const promocode = promocodesData.find(p => p.code === code && p.active);
    
    if (!promocode) return { valid: false, message: 'Промокод не найден' };
    
    const today = new Date().toISOString().split('T')[0];
    if (promocode.valid_to && today > promocode.valid_to) {
        return { valid: false, message: 'Срок действия промокода истек' };
    }
    
    if (promocode.valid_from && today < promocode.valid_from) {
        return { valid: false, message: 'Промокод еще не активен' };
    }
    
    if (promocode.max_uses && promocode.used_count >= promocode.max_uses) {
        return { valid: false, message: 'Лимит использований промокода исчерпан' };
    }
    
    if (promocode.min_order_amount && orderAmount < promocode.min_order_amount) {
        return { valid: false, message: `Минимальная сумма заказа для промокода: ${promocode.min_order_amount}₽` };
    }
    
    let discountAmount = 0;
    if (promocode.discount_type === 'percent') {
        discountAmount = orderAmount * (promocode.discount_value / 100);
    } else {
        discountAmount = promocode.discount_value;
    }
    
    return {
        valid: true,
        discountAmount: discountAmount,
        finalAmount: orderAmount - discountAmount,
        promocode: promocode
    };
}

function usePromocode(code) {
    const promocode = promocodesData.find(p => p.code === code);
    if (promocode) {
        promocode.used_count++;
        saveData();
    }
}

function addPromocode(promocode) {
    const newId = promocodesData.length > 0 ? Math.max(...promocodesData.map(p => p.id)) + 1 : 1;
    promocodesData.push({ ...promocode, id: newId });
    saveData();
}

function deletePromocode(id) {
    promocodesData = promocodesData.filter(p => p.id != id);
    saveData();
}

// ========== ОТЗЫВЫ ==========
function getReviews() { return reviewsData; }
function getApprovedReviews() { return reviewsData.filter(r => r.status === 'approved'); }

function addReview(review) {
    const newReview = {
        id: Date.now(),
        ...review,
        date: new Date().toISOString().split('T')[0],
        status: 'pending'
    };
    reviewsData.push(newReview);
    saveData();
    sendTelegramMessage(`⭐ НОВЫЙ ОТЗЫВ!\n\n👤 ${review.name}\n⭐ Оценка: ${review.rating}/5\n💬 ${review.text}`);
    return newReview;
}

function updateReviewStatus(id, status) {
    const index = reviewsData.findIndex(r => r.id == id);
    if (index !== -1) {
        reviewsData[index].status = status;
        saveData();
    }
}

function deleteReview(id) {
    reviewsData = reviewsData.filter(r => r.id != id);
    saveData();
}

// ========== ЧАТ ==========
let managerOnline = false;

function setManagerOnline(online) {
    managerOnline = online;
    localStorage.setItem('manager_online', online);
}

function isManagerOnline() {
    const saved = localStorage.getItem('manager_online');
    return saved === 'true';
}

function getChatMessages() { return chatMessagesData; }

function addChatMessage(name, message, isAdmin = false, userId = null) {
    const newMessage = {
        id: Date.now(),
        name: name,
        message: message,
        time: new Date().toLocaleTimeString(),
        isAdmin: isAdmin,
        userId: userId
    };
    chatMessagesData.push(newMessage);
    saveData();
    return newMessage;
}

function clearChat() {
    chatMessagesData = [];
    saveData();
}

// ========== УВЕДОМЛЕНИЯ ==========
function sendNotification(phone, message) {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    notifications.unshift({
        phone: phone,
        message: message,
        time: new Date().toLocaleString(),
        read: false
    });
    localStorage.setItem('notifications', JSON.stringify(notifications));
}

function getNotifications() {
    return JSON.parse(localStorage.getItem('notifications') || '[]');
}

// ========== TELEGRAM ==========
function sendTelegramMessage(message) {
    const notifications = JSON.parse(localStorage.getItem('telegram_notifications') || '[]');
    notifications.unshift({
        message: message,
        time: new Date().toLocaleString(),
        read: false
    });
    if (notifications.length > 100) notifications.pop();
    localStorage.setItem('telegram_notifications', JSON.stringify(notifications));
}

function getTelegramNotifications() {
    return JSON.parse(localStorage.getItem('telegram_notifications') || '[]');
}

// ========== СТАТИСТИКА ==========
function getDashboardStats() {
    const orders = ordersData;
    const bookings = bookingsData;
    const cars = carsData;
    
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.date?.startsWith(today));
    
    // Самая популярная машина
    const carPopularity = {};
    orders.forEach(order => {
        if (order.car) {
            carPopularity[order.car] = (carPopularity[order.car] || 0) + 1;
        }
    });
    let mostPopularCar = '';
    let maxCount = 0;
    for (let [car, count] of Object.entries(carPopularity)) {
        if (count > maxCount) {
            maxCount = count;
            mostPopularCar = car;
        }
    }
    
    // Общая выручка
    let totalRevenue = 0;
    bookings.forEach(booking => {
        if (booking.totalAmount && (booking.status === 'paid' || booking.status === 'issued' || booking.status === 'returned')) {
            totalRevenue += booking.totalAmount;
        }
    });
    
    // Средний чек
    const paidBookings = bookings.filter(b => b.totalAmount && b.status !== 'cancelled');
    const averageCheck = paidBookings.length > 0 ? totalRevenue / paidBookings.length : 0;
    
    return {
        totalOrders: orders.length,
        totalBookings: bookings.length,
        totalCars: cars.length,
        todayOrders: todayOrders.length,
        mostPopularCar: mostPopularCar || 'Нет данных',
        totalRevenue: totalRevenue,
        averageCheck: averageCheck,
        conversionRate: orders.length > 0 ? (bookings.length / orders.length * 100).toFixed(1) : 0
    };
}

// ========== ЭКСПОРТ ДАННЫХ ==========
function exportToExcel(data, filename) {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header] || '';
            return `"${String(value).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
    }
    
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function exportBookingsToExcel() {
    const exportData = bookingsData.map(b => ({
        'ID': b.id,
        'Клиент': b.clientName,
        'Телефон': b.clientPhone,
        'Автомобиль': getCarById(b.carId)?.name || 'Неизвестно',
        'Дата начала': b.startDate,
        'Дата окончания': b.endDate,
        'Сумма': b.totalAmount,
        'Статус': bookingStatuses[b.status]?.name || b.status,
        'Дата создания': b.createdAt
    }));
    exportToExcel(exportData, 'bookings_export');
}

// Загружаем данные при старте
loadData();

// Обновляем статус онлайн менеджера при загрузке админки
setInterval(() => {
    const adminPage = window.location.pathname.includes('admin.html');
    if (adminPage && (isAdmin() || isManager())) {
        setManagerOnline(true);
    }
}, 5000);

window.addEventListener('beforeunload', () => {
    setManagerOnline(false);
});

// ========== РАСШИРЕННАЯ СИСТЕМА ПОЛЬЗОВАТЕЛЕЙ ==========

// База данных пользователей сайта
let siteUsersData = [];

// Настройки чата
let chatSettings = {
    managerName: 'Менеджер',
    adminName: 'Администратор',
    welcomeMessage: 'Добро пожаловать! Чем могу помочь?'
};

// Временные коды для верификации
let verificationCodes = {};

// Инициализация пользователей
function initUsers() {
    const savedUsers = localStorage.getItem('avtoprokat_site_users');
    if (savedUsers) {
        siteUsersData = JSON.parse(savedUsers);
    } else {
        // Тестовый пользователь
        siteUsersData = [
            {
                id: 1,
                email: 'user@example.com',
                phone: '+79289998877',
                password: '$2y$10$encrypted_demo', // В реальном проекте хешировать
                name: 'Тестовый Пользователь',
                authProvider: 'email', // email, google, phone
                isVerified: true,
                createdAt: new Date().toISOString(),
                lastLogin: null,
                bookings: [],
                favorites: []
            }
        ];
        saveUsers();
    }
    
    const savedChatSettings = localStorage.getItem('avtoprokat_chat_settings');
    if (savedChatSettings) {
        chatSettings = JSON.parse(savedChatSettings);
    } else {
        saveChatSettings();
    }
}

function saveUsers() {
    localStorage.setItem('avtoprokat_site_users', JSON.stringify(siteUsersData));
}

function saveChatSettings() {
    localStorage.setItem('avtoprokat_chat_settings', JSON.stringify(chatSettings));
}

// ========== РЕГИСТРАЦИЯ И АВТОРИЗАЦИЯ ==========

// Генерация случайного кода
function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Отправка кода на email (демо-режим - показывает в alert)
function sendCodeToEmail(email, code) {
    console.log(`Код подтверждения для ${email}: ${code}`);
    // В реальном проекте здесь был бы API запрос к почтовому сервису
    alert(`📧 Демо-режим: Код подтверждения для ${email}: ${code}`);
    return true;
}

// Отправка SMS кода (демо-режим)
function sendCodeToPhone(phone, code) {
    console.log(`SMS код для ${phone}: ${code}`);
    alert(`📱 Демо-режим: SMS код для ${phone}: ${code}`);
    return true;
}

// Запрос кода верификации
function requestVerificationCode(contact, type) {
    const code = generateVerificationCode();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 минут
    
    verificationCodes[contact] = { code, expiresAt, type };
    
    if (type === 'email') {
        sendCodeToEmail(contact, code);
    } else if (type === 'phone') {
        sendCodeToPhone(contact, code);
    }
    
    return true;
}

// Проверка кода верификации
function verifyCode(contact, code) {
    const record = verificationCodes[contact];
    if (!record) {
        return { success: false, message: 'Код не найден. Запросите новый код.' };
    }
    
    if (Date.now() > record.expiresAt) {
        delete verificationCodes[contact];
        return { success: false, message: 'Код истек. Запросите новый код.' };
    }
    
    if (record.code !== code) {
        return { success: false, message: 'Неверный код. Попробуйте снова.' };
    }
    
    delete verificationCodes[contact];
    return { success: true, message: 'Код подтвержден!' };
}

// Регистрация нового пользователя
function registerUser(userData) {
    // Проверка на существующего пользователя
    const existingUser = siteUsersData.find(u => 
        (userData.email && u.email === userData.email) || 
        (userData.phone && u.phone === userData.phone)
    );
    
    if (existingUser) {
        return { success: false, message: 'Пользователь с таким email или телефоном уже существует' };
    }
    
    const newUser = {
        id: Date.now(),
        email: userData.email || null,
        phone: userData.phone || null,
        password: userData.password, // В реальном проекте хешировать!
        name: userData.name || 'Пользователь',
        authProvider: userData.authProvider || 'email',
        isVerified: userData.isVerified || false,
        createdAt: new Date().toISOString(),
        lastLogin: null,
        bookings: [],
        favorites: []
    };
    
    siteUsersData.push(newUser);
    saveUsers();
    
    return { success: true, message: 'Регистрация успешна!', user: newUser };
}

// Вход пользователя
function loginUser(login, password) {
    const user = siteUsersData.find(u => 
        (u.email === login || u.phone === login) && u.password === password
    );
    
    if (user) {
        user.lastLogin = new Date().toISOString();
        saveUsers();
        
        // Сохраняем сессию
        const session = {
            userId: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            isAuthenticated: true,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('avtoprokat_user_session', JSON.stringify(session));
        
        return { success: true, user: session };
    }
    
    return { success: false, message: 'Неверный логин или пароль' };
}

// Google вход (демо-режим)
function googleLogin() {
    // В реальном проекте здесь была бы интеграция с Google OAuth
    const googleUser = {
        email: prompt('Введите ваш Google Email для демо:'),
        name: prompt('Введите ваше имя:'),
        authProvider: 'google'
    };
    
    if (googleUser.email) {
        let existingUser = siteUsersData.find(u => u.email === googleUser.email);
        
        if (!existingUser) {
            existingUser = {
                id: Date.now(),
                email: googleUser.email,
                name: googleUser.name,
                authProvider: 'google',
                isVerified: true,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                bookings: [],
                favorites: []
            };
            siteUsersData.push(existingUser);
            saveUsers();
        }
        
        const session = {
            userId: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
            isAuthenticated: true,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('avtoprokat_user_session', JSON.stringify(session));
        
        return { success: true, user: session };
    }
    
    return { success: false, message: 'Вход через Google отменен' };
}

// Выход из системы
function logoutUser() {
    localStorage.removeItem('avtoprokat_user_session');
    return { success: true };
}

// Получение текущего сеанса
function getCurrentSession() {
    const session = localStorage.getItem('avtoprokat_user_session');
    if (session) {
        return JSON.parse(session);
    }
    return null;
}

// Проверка авторизации
function isUserAuthenticated() {
    return getCurrentSession() !== null;
}

// Обновление профиля пользователя
function updateUserProfile(userId, updates) {
    const index = siteUsersData.findIndex(u => u.id == userId);
    if (index !== -1) {
        siteUsersData[index] = { ...siteUsersData[index], ...updates };
        saveUsers();
        
        // Обновляем сессию
        const session = getCurrentSession();
        if (session && session.userId == userId) {
            session.name = updates.name || session.name;
            localStorage.setItem('avtoprokat_user_session', JSON.stringify(session));
        }
        
        return { success: true };
    }
    return { success: false };
}

// Получение всех пользователей для админки
function getAllUsers() {
    return siteUsersData.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        authProvider: u.authProvider,
        isVerified: u.isVerified,
        createdAt: u.createdAt,
        lastLogin: u.lastLogin,
        bookingsCount: u.bookings.length
    }));
}

// Удаление пользователя (админ)
function deleteUser(userId) {
    siteUsersData = siteUsersData.filter(u => u.id != userId);
    saveUsers();
}

// ========== НАСТРОЙКИ ЧАТА ==========
function getChatSettings() {
    return chatSettings;
}

function updateChatSettings(settings) {
    chatSettings = { ...chatSettings, ...settings };
    saveChatSettings();
    return chatSettings;
}

// Обновляем функцию addChatMessage для использования имени менеджера из настроек
const originalAddChatMessage = addChatMessage;
window.addChatMessage = function(name, message, isAdmin = false, userId = null) {
    let displayName = name;
    if (isAdmin) {
        displayName = chatSettings.managerName || (name === 'Менеджер (Админ)' ? chatSettings.adminName : name);
    }
    return originalAddChatMessage(displayName, message, isAdmin, userId);
};

// ========== ВСЕ ИКОНКИ FONT AWESOME ==========
const fontAwesomeIcons = {
    solid: [
        'fa-car', 'fa-car-side', 'fa-truck', 'fa-motorcycle', 'fa-bicycle',
        'fa-id-card', 'fa-credit-card', 'fa-money-bill-wave', 'fa-coins',
        'fa-clock', 'fa-calendar', 'fa-calendar-check', 'fa-calendar-day',
        'fa-phone', 'fa-envelope', 'fa-map-marker-alt', 'fa-location-dot',
        'fa-user', 'fa-users', 'fa-user-shield', 'fa-user-tie',
        'fa-star', 'fa-star-half-alt', 'fa-heart', 'fa-thumbs-up',
        'fa-check', 'fa-check-circle', 'fa-times', 'fa-times-circle',
        'fa-exclamation-triangle', 'fa-info-circle', 'fa-question-circle',
        'fa-cog', 'fa-tools', 'fa-wrench', 'fa-screwdriver-wrench',
        'fa-gas-pump', 'fa-tachometer-alt', 'fa-road', 'fa-traffic-light',
        'fa-shield-alt', 'fa-lock', 'fa-key', 'fa-keycard',
        'fa-wifi', 'fa-bluetooth', 'fa-headset', 'fa-comment-dots',
        'fa-face-smile', 'fa-face-frown', 'fa-face-meh'
    ],
    regular: [
        'fa-circle', 'fa-square', 'fa-check-square', 'fa-calendar-alt'
    ],
    brands: [
        'fa-google', 'fa-apple', 'fa-windows', 'fa-android', 'fa-facebook', 'fa-instagram', 'fa-telegram', 'fa-whatsapp', 'fa-vk'
    ]
};

function getAllIcons() {
    return [...fontAwesomeIcons.solid, ...fontAwesomeIcons.regular, ...fontAwesomeIcons.brands];
}

function getIconHtml(iconName, className = '') {
    return `<i class="fas ${iconName} ${className}"></i>`;
}

// Инициализация
initUsers();
// ========== НАСТРОЙКИ SMS (SMS.ru) ==========
let smsSettings = {
    apiKey: '', // Ваш API ключ от SMS.ru
    sender: 'PRIME DRIVE', // Имя отправителя
    testMode: false // Режим тестирования
};

// Инициализация настроек SMS
function initSmsSettings() {
    const saved = localStorage.getItem('avtoprokat_sms_settings');
    if (saved) {
        smsSettings = JSON.parse(saved);
    }
}

function saveSmsSettings() {
    localStorage.setItem('avtoprokat_sms_settings', JSON.stringify(smsSettings));
}

// Реальная отправка SMS через SMS.ru API
async function sendRealSms(phone, message) {
    if (!smsSettings.apiKey) {
        console.warn('SMS API ключ не настроен');
        return { success: false, error: 'API ключ не настроен' };
    }
    
    // Очищаем номер телефона (оставляем только цифры)
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    
    // Формируем запрос к SMS.ru API
    const formData = new FormData();
    formData.append('api_id', smsSettings.apiKey);
    formData.append('to', cleanPhone);
    formData.append('msg', message);
    formData.append('json', '1');
    
    try {
        const response = await fetch('https://sms.ru/sms/send', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.status === 'OK') {
            return { success: true, messageId: data.sms[cleanPhone]?.sms_id };
        } else {
            return { success: false, error: data.status_text };
        }
    } catch (error) {
        console.error('SMS отправка ошибка:', error);
        return { success: false, error: error.message };
    }
}

// Отправка кода подтверждения через SMS
async function sendVerificationCodeSms(phone, code) {
    const message = `PRIME DRIVE: Ваш код подтверждения: ${code}. Никому не сообщайте этот код!`;
    
    if (smsSettings.apiKey && !smsSettings.testMode) {
        // Реальная отправка через API
        return await sendRealSms(phone, message);
    } else {
        // Демо-режим
        console.log(`[DEMO] SMS для ${phone}: ${code}`);
        alert(`📱 ДЕМО-РЕЖИМ: SMS код для ${phone}: ${code}\n\nДля реальной отправки SMS настройте API ключ в админ-панели.`);
        return { success: true, demo: true };
    }
}

// ========== ОТПРАВКА EMAIL (через SMTP или Email API) ==========
let emailSettings = {
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    fromEmail: 'noreply@prime-drive.ru',
    fromName: 'PRIME DRIVE'
};

function initEmailSettings() {
    const saved = localStorage.getItem('avtoprokat_email_settings');
    if (saved) {
        emailSettings = JSON.parse(saved);
    }
}

function saveEmailSettings() {
    localStorage.setItem('avtoprokat_email_settings', JSON.stringify(emailSettings));
}

// Отправка email через SMTP.js (используем EmailJS для простоты или SMTP)
async function sendRealEmail(toEmail, subject, htmlContent) {
    // Для реальной отправки email рекомендую использовать:
    // 1. EmailJS (бесплатно до 200 писем/месяц) - https://www.emailjs.com
    // 2. SendGrid
    // 3. SMTP сервер
    
    // Здесь пример с EmailJS (нужно зарегистрироваться и получить ключи)
    if (emailSettings.smtpUser && emailSettings.smtpPassword) {
        // Реальная SMTP отправка через бекенд
        // Так как у нас фронтенд, лучше использовать EmailJS
        return await sendViaEmailJS(toEmail, subject, htmlContent);
    } else {
        console.log(`[DEMO] Email для ${toEmail}: ${subject}`);
        alert(`📧 ДЕМО-РЕЖИМ: Письмо отправлено на ${toEmail}\n\nДля реальной отправки email настройте EmailJS в админ-панели.`);
        return { success: true, demo: true };
    }
}

// EmailJS интеграция (бесплатно)
async function sendViaEmailJS(toEmail, subject, htmlContent) {
    // Регистрация: https://www.emailjs.com
    // Нужно добавить в HTML:
    // <script type="text/javascript" src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
    
    if (typeof emailjs === 'undefined') {
        console.warn('EmailJS не загружен');
        return { success: false, error: 'EmailJS не настроен' };
    }
    
    try {
        const templateParams = {
            to_email: toEmail,
            subject: subject,
            message: htmlContent,
            from_name: 'PRIME DRIVE'
        };
        
        const response = await emailjs.send(
            'YOUR_SERVICE_ID',    // Ваш Service ID
            'YOUR_TEMPLATE_ID',   // Ваш Template ID
            templateParams,
            'YOUR_PUBLIC_KEY'     // Ваш Public Key
        );
        
        return { success: true, response };
    } catch (error) {
        console.error('EmailJS ошибка:', error);
        return { success: false, error: error.message };
    }
}

// Отправка кода подтверждения на Email
async function sendVerificationCodeEmail(email, code) {
    const subject = 'Подтверждение регистрации - PRIME DRIVE';
    const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #D4AF37, #B8960C); padding: 20px; text-align: center;">
                <h1 style="color: #0A0A0A;">PRIME DRIVE</h1>
            </div>
            <div style="padding: 30px; background: #1a1a1a; color: white;">
                <h2>Подтверждение регистрации</h2>
                <p>Ваш код подтверждения:</p>
                <div style="font-size: 32px; font-weight: bold; color: #D4AF37; padding: 20px; text-align: center; letter-spacing: 5px;">
                    ${code}
                </div>
                <p>Код действителен в течение 5 минут.</p>
                <p>Если вы не регистрировались на нашем сайте, просто проигнорируйте это письмо.</p>
                <hr style="border-color: #333;">
                <p style="font-size: 12px; color: #666;">© 2025 PRIME DRIVE - Автопрокат в Грозном</p>
            </div>
        </div>
    `;
    
    return await sendRealEmail(email, subject, htmlContent);
}

// ========== ОБНОВЛЕННАЯ ФУНКЦИЯ ЗАПРОСА КОДА ==========
async function requestVerificationCode(contact, type) {
    const code = generateVerificationCode();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 минут
    
    verificationCodes[contact] = { code, expiresAt, type };
    
    let result = { success: false };
    
    if (type === 'email') {
        result = await sendVerificationCodeEmail(contact, code);
    } else if (type === 'phone') {
        result = await sendVerificationCodeSms(contact, code);
    }
    
    if (result.success) {
        // Сохраняем информацию об отправке в лог
        addToSmsLog(contact, type, code, 'sent');
        return true;
    } else {
        console.error('Ошибка отправки:', result.error);
        alert(`❌ Не удалось отправить код. ${result.error || 'Попробуйте позже.'}`);
        return false;
    }
}

// ========== ЛОГ ОТПРАВКИ SMS/EMAIL ==========
let smsLogs = [];

function addToSmsLog(contact, type, code, status) {
    const log = {
        id: Date.now(),
        contact: contact,
        type: type,
        code: code,
        status: status,
        timestamp: new Date().toLocaleString()
    };
    smsLogs.unshift(log);
    if (smsLogs.length > 100) smsLogs.pop();
    localStorage.setItem('avtoprokat_sms_logs', JSON.stringify(smsLogs));
}

function getSmsLogs() {
    return JSON.parse(localStorage.getItem('avtoprokat_sms_logs') || '[]');
}

// ========== НАСТРОЙКИ В АДМИН-ПАНЕЛИ ==========
function getSmsSettings() {
    return smsSettings;
}

function updateSmsSettings(settings) {
    smsSettings = { ...smsSettings, ...settings };
    saveSmsSettings();
}

function getEmailSettings() {
    return emailSettings;
}

function updateEmailSettings(settings) {
    emailSettings = { ...emailSettings, ...settings };
    saveEmailSettings();
}

// Инициализация
initSmsSettings();
initEmailSettings();