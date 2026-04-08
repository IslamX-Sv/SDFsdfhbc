// booking.js - Скрипт для страницы бронирования

let currentCar = null;
let selectedServices = [];
let appliedPromocode = null;

function initBooking() {
    const urlParams = new URLSearchParams(window.location.search);
    const carId = urlParams.get('car');
    
    if (carId) {
        currentCar = getCarById(parseInt(carId));
        if (currentCar) {
            displayCarInfo();
        }
    }
    
    setupDatePickers();
    setupServices();
    setupCalculation();
}

function displayCarInfo() {
    document.getElementById('bookingCarName').textContent = currentCar.name;
    document.getElementById('bookingCarPrice').textContent = `${currentCar.price.toLocaleString()} ₽/сутки`;
    document.getElementById('bookingCarFeatures').textContent = currentCar.features;
    
    const carImage = document.getElementById('bookingCarImage');
    if (currentCar.image) {
        carImage.innerHTML = `<img src="${currentCar.image}" alt="${currentCar.name}" style="width:100%; border-radius:24px;">`;
    } else {
        carImage.innerHTML = `<i class="fas fa-car" style="font-size:100px; color:#ff6b6b;"></i>`;
    }
}

function setupDatePickers() {
    const today = new Date().toISOString().split('T')[0];
    const startInput = document.getElementById('startDate');
    const endInput = document.getElementById('endDate');
    
    startInput.min = today;
    startInput.value = today;
    
    startInput.addEventListener('change', () => {
        endInput.min = startInput.value;
        if (endInput.value && endInput.value < startInput.value) {
            endInput.value = startInput.value;
        }
        calculateTotal();
        checkAvailability();
    });
    
    endInput.addEventListener('change', () => {
        calculateTotal();
        checkAvailability();
    });
    
    endInput.value = today;
}

function setupServices() {
    const container = document.getElementById('servicesContainer');
    if (!container) return;
    
    container.innerHTML = extraServices.map(service => `
        <div class="service-item" style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid rgba(255,255,255,0.1);">
            <div>
                <i class="fas ${service.icon}" style="color:#ff8e53; width:30px;"></i>
                <strong>${service.name}</strong>
                <span style="color:rgba(255,255,255,0.6); margin-left:10px;">
                    ${service.type === 'per_day' ? `${service.price} ₽/сутки` : `${service.price} ₽`}
                </span>
            </div>
            <label style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" class="service-checkbox" data-service-id="${service.id}" data-service-price="${service.price}" data-service-type="${service.type}">
                <span class="checkbox-custom"></span>
            </label>
        </div>
    `).join('');
    
    document.querySelectorAll('.service-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const serviceId = e.target.dataset.serviceId;
            const service = extraServices.find(s => s.id === serviceId);
            
            if (e.target.checked) {
                selectedServices.push({ id: serviceId, name: service.name, price: service.price, type: service.type });
            } else {
                selectedServices = selectedServices.filter(s => s.id !== serviceId);
            }
            calculateTotal();
        });
    });
}

function setupCalculation() {
    document.getElementById('promocodeInput')?.addEventListener('input', () => {
        applyPromocode();
    });
    
    calculateTotal();
}

function calculateTotal() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    
    if (!startDate || !endDate || !currentCar) return;
    
    const calculation = calculateRentCost(currentCar.price, startDate, endDate, selectedServices);
    
    document.getElementById('rentalDays').textContent = `${calculation.days} суток`;
    document.getElementById('baseCost').textContent = `${Math.round(calculation.baseCost).toLocaleString()} ₽`;
    
    if (calculation.discount > 0) {
        document.getElementById('discountRow').style.display = 'flex';
        document.getElementById('discountAmount').textContent = `- ${Math.round(calculation.discountAmount).toLocaleString()} ₽ (${Math.round(calculation.discount * 100)}%)`;
    } else {
        document.getElementById('discountRow').style.display = 'none';
    }
    
    document.getElementById('servicesCost').textContent = `${Math.round(calculation.servicesCost).toLocaleString()} ₽`;
    
    let finalAmount = calculation.totalCost;
    if (appliedPromocode) {
        const validation = validatePromocode(appliedPromocode, finalAmount);
        if (validation.valid) {
            finalAmount = validation.finalAmount;
            document.getElementById('promocodeRow').style.display = 'flex';
            document.getElementById('promocodeDiscount').textContent = `- ${Math.round(validation.discountAmount).toLocaleString()} ₽`;
        } else {
            appliedPromocode = null;
            document.getElementById('promocodeRow').style.display = 'none';
            document.getElementById('promocodeInput').value = '';
        }
    }
    
    document.getElementById('totalCost').textContent = `${Math.round(finalAmount).toLocaleString()} ₽`;
    document.getElementById('finalAmount').value = Math.round(finalAmount);
}

function applyPromocode() {
    const code = document.getElementById('promocodeInput')?.value.trim().toUpperCase();
    if (!code) {
        appliedPromocode = null;
        calculateTotal();
        return;
    }
    
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    if (!startDate || !endDate || !currentCar) return;
    
    const calculation = calculateRentCost(currentCar.price, startDate, endDate, selectedServices);
    const validation = validatePromocode(code, calculation.totalCost);
    
    if (validation.valid) {
        appliedPromocode = code;
        calculateTotal();
        showPromocodeMessage(validation.finalAmount, 'success');
    } else {
        appliedPromocode = null;
        showPromocodeMessage(validation.message, 'error');
    }
}

function showPromocodeMessage(message, type) {
    const msgDiv = document.getElementById('promocodeMessage');
    if (msgDiv) {
        msgDiv.textContent = message;
        msgDiv.style.color = type === 'success' ? '#28a745' : '#dc3545';
        setTimeout(() => {
            msgDiv.textContent = '';
        }, 3000);
    }
}

async function checkAvailability() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    const availabilityMsg = document.getElementById('availabilityMessage');
    
    if (!startDate || !endDate || !currentCar) return;
    
    const isAvailable = isCarAvailable(currentCar.id, startDate, endDate);
    
    if (!isAvailable) {
        availabilityMsg.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Автомобиль занят на выбранные даты. Пожалуйста, выберите другие даты.';
        availabilityMsg.style.color = '#dc3545';
        document.getElementById('submitBookingBtn').disabled = true;
    } else {
        availabilityMsg.innerHTML = '<i class="fas fa-check-circle"></i> Автомобиль доступен на выбранные даты!';
        availabilityMsg.style.color = '#28a745';
        document.getElementById('submitBookingBtn').disabled = false;
    }
}

function submitBooking() {
    const name = document.getElementById('clientName')?.value.trim();
    const phone = document.getElementById('clientPhone')?.value.trim();
    const email = document.getElementById('clientEmail')?.value.trim();
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    const comment = document.getElementById('comment')?.value;
    
    if (!name || !phone) {
        alert('Пожалуйста, заполните имя и телефон');
        return;
    }
    
    if (!startDate || !endDate) {
        alert('Пожалуйста, выберите даты аренды');
        return;
    }
    
    if (!isCarAvailable(currentCar.id, startDate, endDate)) {
        alert('К сожалению, автомобиль уже забронирован на выбранные даты');
        return;
    }
    
    const calculation = calculateRentCost(currentCar.price, startDate, endDate, selectedServices);
    let finalAmount = calculation.totalCost;
    
    if (appliedPromocode) {
        const validation = validatePromocode(appliedPromocode, finalAmount);
        if (validation.valid) {
            finalAmount = validation.finalAmount;
            usePromocode(appliedPromocode);
        }
    }
    
    const booking = {
        carId: currentCar.id,
        clientName: name,
        clientPhone: phone,
        clientEmail: email,
        startDate: startDate,
        endDate: endDate,
        days: calculation.days,
        services: selectedServices,
        totalAmount: finalAmount,
        comment: comment,
        promocode: appliedPromocode
    };
    
    addBooking(booking);
    
    alert(`✅ Бронирование оформлено!\n\nАвтомобиль: ${currentCar.name}\nС: ${startDate} По: ${endDate}\nСумма: ${finalAmount.toLocaleString()} ₽\n\nМенеджер свяжется с вами в ближайшее время для подтверждения.`);
    
    // Отправка в Telegram
    sendTelegramMessage(`🚗 НОВОЕ БРОНИРОВАНИЕ!\n\n👤 Клиент: ${name}\n📞 Телефон: ${phone}\n🚗 Авто: ${currentCar.name}\n📅 С: ${startDate} По: ${endDate}\n💰 Сумма: ${finalAmount}₽\n📝 Комментарий: ${comment || '—'}`);
    
    window.location.href = 'index.html';
}