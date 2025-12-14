document.addEventListener('DOMContentLoaded', function() {
    const API_BASE_URL = 'http://127.0.0.1:8000';
    const API_ENDPOINTS = {
        receptions: `${API_BASE_URL}/receptions/`,
        authUser: `${API_BASE_URL}/users/`,
        services: `${API_BASE_URL}/services/`
    };
    
    let servicesData = null;
    let servicesCache = {};

    function getAccessToken() {
        return localStorage.getItem('access_token');
    }

    function formatDateTimeISO(dateStr, timeStr) {
        if (!dateStr || !timeStr) {
            console.error('Не хватает данных для форматирования даты:', {dateStr, timeStr});
            return null;
        }

        const date = new Date(`${dateStr}T${timeStr}`);

        if (isNaN(date.getTime())) {
            console.error('Некорректная дата:', dateStr, timeStr);
            return null;
        }

        const pad = (n) => n.toString().padStart(2, '0');

        const isoString = 
            `${pad(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
            `T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
        
        console.log('Форматированная дата (ISO):', isoString);
        return isoString;
    }

    function formatDateTimeWithTimezone(dateStr, timeStr) {
        if (!dateStr || !timeStr) {
            console.error('Не хватает данных для форматирования даты:', {dateStr, timeStr});
            return null;
        }
        
        const date = new Date(`${dateStr}T${timeStr}`);
        
        if (isNaN(date.getTime())) {
            console.error('Некорректная дата:', dateStr, timeStr);
            return null;
        }
        
        const pad = (n) => n.toString().padStart(2, '0');

        const timezoneOffset = -date.getTimezoneOffset();
        const offsetSign = timezoneOffset >= 0 ? '+' : '-';
        const offsetHours = pad(Math.floor(Math.abs(timezoneOffset) / 60));
        const offsetMinutes = pad(Math.abs(timezoneOffset) % 60);

        const isoString = 
            `${pad(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
            `T${pad(date.getHours())}:${pad(date.getMinutes())}:00` +
            `${offsetSign}${offsetHours}:${offsetMinutes}`;
        
        console.log('Форматированная дата (с временной зоной):', isoString);
        return isoString;
    }

    async function loadServicesData() {
        try {
            console.log('Загрузка данных об услугах...');
            
            const token = getAccessToken();
            const headers = {
                'Content-Type': 'application/json'
            };

            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            
            const response = await fetch(API_ENDPOINTS.services, {
                headers: headers
            });
            
            console.log('Ответ от /services/:', response.status, response.statusText);
            
            if (!response.ok) {
                if (response.status === 401 && token) {
                    console.warn('Токен недействителен для доступа к услугам');
                    const publicResponse = await fetch(API_ENDPOINTS.services);
                    if (publicResponse.ok) {
                        servicesData = await publicResponse.json();
                    } else {
                        throw new Error(`Не удалось загрузить услуги: ${publicResponse.status}`);
                    }
                } else {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
            } else {
                servicesData = await response.json();
            }
            
            console.log('Данные услуг загружены:', servicesData);
            
            if (servicesData && Array.isArray(servicesData)) {
                servicesData.forEach(service => {
                    servicesCache[service.name] = service.id;
                    servicesCache[service.name.toLowerCase()] = service.id;
                });
                
                console.log('Кэш услуг создан:', servicesCache);
            } else {
                console.warn('Данные услуг не в ожидаемом формате:', servicesData);
                initStaticServices();
            }
            
            return servicesData;
        } catch (error) {
            console.error('Ошибка при загрузке услуг:', error);
            initStaticServices();
            return null;
        }
    }

    function initStaticServices() {
        console.log('Используем статические данные об услугах');
        servicesData = [
            { id: 1, name: 'Терапия' },
            { id: 2, name: 'Отбеливание' },
            { id: 3, name: 'Имплантация' },
            { id: 4, name: 'Ортопедия' },
            { id: 5, name: 'Детская стоматология' },
            { id: 6, name: 'Хирургия' }
        ];
        
        servicesData.forEach(service => {
            servicesCache[service.name] = service.id;
            servicesCache[service.name.toLowerCase()] = service.id;
        });
        
        console.log('Статический кэш услуг создан:', servicesCache);
    }

    function getServiceIdByName(serviceName) {
        if (!servicesCache || Object.keys(servicesCache).length === 0) {
            console.error('Кэш услуг не загружен или пуст');
            return null;
        }
        
        const cleanServiceName = serviceName.split(' (')[0].trim();
        
        if (servicesCache[cleanServiceName]) {
            return servicesCache[cleanServiceName];
        }
        
        const serviceNameLower = cleanServiceName.toLowerCase();
        for (const [name, id] of Object.entries(servicesCache)) {
            if (name.toLowerCase().includes(serviceNameLower) || 
                serviceNameLower.includes(name.toLowerCase())) {
                console.log(`Найдено совпадение: "${name}" -> ${id}`);
                return id;
            }
        }
        
        console.log(`Услуга "${cleanServiceName}" не найдена в кэше`);
        return null;
    }
    
    function getServiceIdByKey(serviceKey) {
        const serviceKeyToId = {
            'therapy': 1,
            'whitening': 2,
            'implantation': 3,
            'orthopedics': 4,
            'children': 5,
            'surgery': 6
        };
        
        const id = serviceKeyToId[serviceKey];
        if (id) {
            console.log(`ID услуги по ключу "${serviceKey}": ${id}`);
        } else {
            console.log(`Ключ услуги "${serviceKey}" не найден`);
        }
        return id || null;
    }
    
    loadServicesData().then(() => {
        console.log('Данные услуг готовы к использованию');
    });
    
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const appointmentForm = document.getElementById('appointmentForm');
    
    const appointmentBtns = document.querySelectorAll('.appointment-btn, #appointmentBtn, .btn-primary[href="#appointment"]');
    
    if (modalOverlay && modalClose && appointmentForm) {
        console.log('Элементы модального окна записи найдены');
        
        function openAppointmentModal() {
            console.log('Открытие модального окна записи');
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';

            const today = new Date().toISOString().split('T')[0];
            const dateInput = appointmentForm.querySelector('input[type="date"]');
            if (dateInput) {
                dateInput.min = today;
                if (!dateInput.value) {
                    dateInput.value = today;
                }
            }

            const timeInput = appointmentForm.querySelector('input[type="time"]');
            if (timeInput && !timeInput.value) {
                const now = new Date();
                const hours = String(now.getHours()).padStart(2, '0');
                const minutes = String(now.getMinutes()).padStart(2, '0');
                timeInput.value = `${hours}:${minutes}`;
            }

            setTimeout(() => {
                const firstInput = appointmentForm.querySelector('input, select, textarea');
                if (firstInput) firstInput.focus();
            }, 100);
        }
        
        function closeAppointmentModal() {
            console.log('Закрытие модального окна записи');
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        appointmentBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                openAppointmentModal();
            });
        });

        modalClose.addEventListener('click', closeAppointmentModal);

        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeAppointmentModal();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
                closeAppointmentModal();
            }
        });

        async function getCurrentUserId() {
            const token = getAccessToken();
            if (!token) {
                console.warn('Пользователь не авторизован');
                return null;
            }
            
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                console.log('Декодированный токен payload:', payload);
                return payload.user_id || null;
            } catch (error) {
                console.error('Ошибка при декодировании токена:', error);

                try {
                    console.log('Пробуем получить данные пользователя через API');
                    const response = await fetch(API_ENDPOINTS.authUser, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });
                    
                    console.log('Ответ от API пользователя:', response.status, response.statusText);
                    
                    if (response.ok) {
                        const userData = await response.json();
                        console.log('Данные пользователя:', userData);
                        return userData.id || null;
                    } else {
                        console.error('Ошибка ответа сервера:', response.status);
                        return null;
                    }
                } catch (apiError) {
                    console.error('Ошибка при получении данных пользователя:', apiError);
                    return null;
                }
            }
        }

        function getFormDataDirectly() {
            const formData = {};

            const formElements = appointmentForm.elements;
            
            for (let element of formElements) {
                if (element.name && element.type !== 'submit' && element.type !== 'button') {
                    if (element.type === 'checkbox' || element.type === 'radio') {
                        if (element.checked) {
                            formData[element.name] = element.value;
                        }
                    } else {
                        formData[element.name] = element.value;
                    }
                }
            }
            
            console.log('Данные формы (полученные напрямую):', formData);
            return formData;
        }

        async function submitAppointment(formDataObject) {
            const token = getAccessToken();
            console.log('Токен (первые 20 символов):', token ? token.substring(0, 20) + '...' : 'Нет токена');
            
            if (!token) {
                alert('Для записи на прием необходимо авторизоваться!');
                return false;
            }

            const userId = await getCurrentUserId();
            console.log('Полученный ID пользователя:', userId);
            
            if (!userId) {
                alert('Ошибка: не удалось определить пользователя. Пожалуйста, войдите заново.');
                return false;
            }

            const dateInput = appointmentForm.querySelector('input[type="date"]');
            const timeInput = appointmentForm.querySelector('input[type="time"]');
            
            const dateValue = dateInput ? dateInput.value : formDataObject.date;
            const timeValue = timeInput ? timeInput.value : formDataObject.time;
            
            console.log('Значения даты и времени:', {
                dateValue,
                timeValue,
                dateInputExists: !!dateInput,
                timeInputExists: !!timeInput
            });
            
            if (!dateValue || !timeValue) {
                alert('Пожалуйста, выберите дату и время приема');
                return false;
            }

            let appointmentDate = null;

            const formatFunctions = [
                () => formatDateTimeISO(dateValue, timeValue),
                () => formatDateTimeWithTimezone(dateValue, timeValue),
                () => {
                    const simpleFormat = `${dateValue}T${timeValue}:00`;
                    console.log('Простой формат:', simpleFormat);
                    return simpleFormat;
                },
                () => {
                    const simplestFormat = `${dateValue}T${timeValue}`;
                    console.log('Самый простой формат:', simplestFormat);
                    return simplestFormat;
                }
            ];
            
            for (const formatFunc of formatFunctions) {
                try {
                    const formattedDate = formatFunc();
                    if (formattedDate) {
                        appointmentDate = formattedDate;
                        console.log('Используем формат даты:', appointmentDate);
                        break;
                    }
                } catch (error) {
                    console.warn('Ошибка при форматировании даты:', error);
                }
            }
            
            if (!appointmentDate) {
                alert('Ошибка: неверный формат даты или времени');
                return false;
            }
            
            console.log('Итоговая дата для отправки:', appointmentDate);
            
            let serviceId = null;

            const serviceSelect = document.getElementById('serviceSelect');
            if (serviceSelect && serviceSelect.value) {
                const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
                const serviceKey = serviceSelect.value;
                const serviceName = selectedOption.textContent;
                
                console.log('Выбранная услуга:', {
                    key: serviceKey,
                    name: serviceName,
                    optionValue: serviceSelect.value
                });

                serviceId = getServiceIdByKey(serviceKey);

                if (!serviceId) {
                    serviceId = getServiceIdByName(serviceName);
                }

                if (!serviceId && !isNaN(parseInt(serviceKey))) {
                    serviceId = parseInt(serviceKey);
                    console.log('Используем числовой ID услуги:', serviceId);
                }
            }
            
            if (!serviceId) {
                alert('Ошибка: не удалось определить услугу. Пожалуйста, выберите услугу заново.');
                return false;
            }
            
            console.log('Итоговый ID услуги:', serviceId);

            const appointmentData = {
                data_time: appointmentDate,
                service: serviceId,
                diagnosis: null,
                users: [parseInt(userId)]
            };
            
            console.log('Данные для отправки на сервер:', appointmentData);
            
            try {
                const response = await fetch(API_ENDPOINTS.receptions, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(appointmentData)
                });
                
                console.log('Ответ сервера:', response.status, response.statusText);
                
                if (!response.ok) {
                    let errorMessage = `HTTP error! status: ${response.status}`;
                    try {
                        const errorData = await response.json();
                        console.log('Детали ошибки:', errorData);

                        if (typeof errorData === 'object') {
                            const errorDetails = Object.entries(errorData)
                                .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
                                .join('\n');
                            errorMessage += `\n\nДетали:\n${errorDetails}`;
                        } else {
                            errorMessage += `\n\nДетали: ${JSON.stringify(errorData, null, 2)}`;
                        }
                    } catch (e) {
                        const errorText = await response.text();
                        console.log('Текст ошибки:', errorText);
                        if (errorText) {
                            errorMessage += `\n\nТекст ошибки: ${errorText}`;
                        }
                    }
                    throw new Error(errorMessage);
                }
                
                const data = await response.json();
                console.log('Успешная запись:', data);
                return true;
                
            } catch (error) {
                console.error('Ошибка при отправке записи:', error);
                throw error;
            }
        }

        appointmentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('=== НАЧАЛО ОТПРАВКИ ФОРМЫ ===');

            const formDataObject = getFormDataDirectly();

            const requiredFields = appointmentForm.querySelectorAll('[required]');
            let isValid = true;
            const invalidFields = [];
            
            requiredFields.forEach(field => {
                console.log(`Поле ${field.name}:`, field.value);
                if (!field.value.trim()) {
                    isValid = false;
                    invalidFields.push(field);
                    field.style.borderColor = 'red';

                    field.addEventListener('input', function() {
                        this.style.borderColor = '';
                    }, { once: true });
                } else {
                    field.style.borderColor = '';
                }
            });

            const dateInput = appointmentForm.querySelector('input[type="date"]');
            const timeInput = appointmentForm.querySelector('input[type="time"]');
            
            if (dateInput && timeInput && dateInput.value && timeInput.value) {
                const selectedDateTime = new Date(`${dateInput.value}T${timeInput.value}`);
                const now = new Date();
                
                console.log('Выбранное время:', selectedDateTime);
                console.log('Текущее время:', now);
                
                if (selectedDateTime < now) {
                    isValid = false;
                    alert('Нельзя записаться на прошедшее время. Пожалуйста, выберите будущую дату и время.');
                    dateInput.style.borderColor = 'red';
                    timeInput.style.borderColor = 'red';
                    invalidFields.push(dateInput, timeInput);
                }
            }
            
            if (!isValid) {
                alert('Пожалуйста, заполните все обязательные поля правильно');

                if (invalidFields.length > 0) {
                    invalidFields[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                    invalidFields[0].focus();
                }
                return;
            }
            
            console.log('Данные формы записи:', formDataObject);

            const submitBtn = appointmentForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Отправка...';
            submitBtn.disabled = true;
            
            try {
                await submitAppointment(formDataObject);

                alert('Спасибо! Ваша заявка принята. Мы свяжемся с вами в течение 30 минут для подтверждения записи.');
                closeAppointmentModal();
                appointmentForm.reset();
                
            } catch (error) {
                console.error('Ошибка при создании записи:', error);

                if (error.message.includes('401') || error.message.includes('403')) {
                    alert('Ошибка авторизации. Пожалуйста, войдите в систему заново.');
                    window.location.href = `${API_BASE_URL}/login/`;
                } else if (error.message.includes('400')) {
                    if (error.message.includes('data_time')) {
                        alert('Ошибка в формате даты и времени. Пожалуйста, выберите дату и время заново.');
                    } else {
                        alert(`Ошибка в данных:\n\n${error.message}`);
                    }
                } else if (error.message.includes('500')) {
                    alert('Внутренняя ошибка сервера. Пожалуйста, попробуйте позже.');
                } else {
                    alert('Произошла ошибка при отправке заявки. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.');
                }
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
                console.log('=== ЗАВЕРШЕНИЕ ОТПРАВКИ ФОРМЫ ===');
            }
        });

        const phoneField = appointmentForm.querySelector('input[type="tel"]');
        if (phoneField) {
            phoneField.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');

                if (value.length > 0) {
                    if (value.startsWith('7') || value.startsWith('8')) {
                        value = value.substring(1);
                    }
                    
                    let formatted = '+7 ';
                    if (value.length > 0) formatted += '(' + value.substring(0, 3);
                    if (value.length > 3) formatted += ') ' + value.substring(3, 6);
                    if (value.length > 6) formatted += '-' + value.substring(6, 8);
                    if (value.length > 8) formatted += '-' + value.substring(8, 10);
                    
                    e.target.value = formatted.substring(0, 18);
                }
            });
        }
        
        console.log('Модальное окно записи на прием инициализировано');
    } else {
        console.log('Элементы модального окна записи не найдены:', {
            modalOverlay: !!modalOverlay,
            modalClose: !!modalClose,
            appointmentForm: !!appointmentForm
        });
    }

    const doctorServices = {
        'doctor2': ['implantation'],
        'doctor3': ['children'],
        'doctor4': ['therapy', 'whitening', 'orthopedics', 'surgery'],
        'doctor5': ['children']
    };

    const serviceOptions = {
        'therapy': 'Терапия (от 3 500 ₽)',
        'whitening': 'Отбеливание (от 12 000 ₽)',
        'implantation': 'Имплантация (от 35 000 ₽)',
        'orthopedics': 'Ортопедия (от 15 000 ₽)',
        'children': 'Детская стоматология (от 2 500 ₽)',
        'surgery': 'Хирургия (от 4 000 ₽)'
    };

    function updateServiceOptions(doctorId) {
        const serviceSelect = document.getElementById('serviceSelect');
        if (!serviceSelect) return;

        const currentValue = serviceSelect.value;

        while (serviceSelect.options.length > 1) {
            serviceSelect.remove(1);
        }

        const availableServices = doctorServices[doctorId];
        
        if (availableServices) {
            availableServices.forEach(serviceKey => {
                const option = document.createElement('option');
                option.value = serviceKey;
                option.textContent = serviceOptions[serviceKey];
                option.setAttribute('data-service-key', serviceKey);
                serviceSelect.appendChild(option);
            });

            if (currentValue && availableServices.includes(currentValue)) {
                serviceSelect.value = currentValue;
            } else {
                serviceSelect.value = '';
            }

            if (availableServices.length === 1 && !serviceSelect.value) {
                serviceSelect.value = availableServices[0];
            }
        } else {
            Object.entries(serviceOptions).forEach(([key, text]) => {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = text;
                option.setAttribute('data-service-key', key);
                serviceSelect.appendChild(option);
            });
        }

        serviceSelect.required = !!doctorId;
    }

    function initDoctorServiceLogic() {
        const doctorSelect = document.getElementById('doctorSelect');
        const serviceSelect = document.getElementById('serviceSelect');
        
        if (doctorSelect && serviceSelect) {
            doctorSelect.addEventListener('change', function() {
                const selectedDoctorId = this.value;
                console.log('Выбран врач:', selectedDoctorId);
                updateServiceOptions(selectedDoctorId);

                const serviceLabel = serviceSelect.parentElement.querySelector('label');
                if (serviceLabel) {
                    if (selectedDoctorId) {
                        serviceLabel.innerHTML = 'Услуга <span class="required-star">*</span>';
                    } else {
                        serviceLabel.innerHTML = 'Услуга';
                    }
                }
            });

            console.log('Инициализация выбора услуг для врача:', doctorSelect.value);
            updateServiceOptions(doctorSelect.value);

            if (typeof openAppointmentModal === 'function') {
                const originalOpenModal = openAppointmentModal;
                window.openAppointmentModal = function() {
                    originalOpenModal();
                    updateServiceOptions(doctorSelect.value);
                };
            }

            if (appointmentForm) {
                appointmentForm.addEventListener('reset', function() {
                    setTimeout(() => {
                        updateServiceOptions(doctorSelect.value);
                    }, 0);
                });
            }
        }
    }

    initDoctorServiceLogic();
    
    console.log('Логика выбора услуг по врачу инициализирована');
});