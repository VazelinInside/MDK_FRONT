document.addEventListener('DOMContentLoaded', function() {
    // Элементы модальных окон
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    let loginLink = document.querySelector('.login-link');
    const loginClose = document.getElementById('loginClose');
    const registerClose = document.getElementById('registerClose');
    
    // Элементы для проверки паролей
    const passwordInput = document.getElementById('regPassword');
    const confirmPasswordInput = document.getElementById('regConfirmPassword');
    const matchMessage = document.getElementById('passwordMatchMessage');
    
    // Кнопки переключения между окнами
    const registerLink = document.getElementById('registerLink');
    const showLoginBtn = document.getElementById('showLoginBtn');
    
    console.log('Найденные элементы:', {
        loginModal: !!loginModal,
        registerModal: !!registerModal,
        loginLink: !!loginLink,
        loginClose: !!loginClose,
        registerClose: !!registerClose,
        registerLink: !!registerLink,
        showLoginBtn: !!showLoginBtn,
        passwordInput: !!passwordInput,
        confirmPasswordInput: !!confirmPasswordInput,
        matchMessage: !!matchMessage
    });
    
    function setupLoginLinkHandlers() {
        
        if (loginLink) {
            const newLoginLink = loginLink.cloneNode(true);
            loginLink.parentNode.replaceChild(newLoginLink, loginLink);
            loginLink = newLoginLink;
            
            
            loginLink.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Клик по login-link, токен:', localStorage.getItem('access_token') ? 'есть' : 'нет');
                
                const isLoggedIn = localStorage.getItem('access_token');
                
                if (isLoggedIn) {
                    showUserMenu();
                } else {
                    console.log('Открытие окна входа');
                    if (loginModal) {
                        loginModal.style.display = 'block';
                        document.body.style.overflow = 'hidden';
                    }
                }
            });
            
            console.log('Обработчики login-link обновлены');
        }
    }
    
    setupLoginLinkHandlers();
    
    if (loginClose && loginModal) {
        loginClose.addEventListener('click', function() {
            console.log('Закрытие окна входа');
            loginModal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
    
    if (registerClose && registerModal) {
        registerClose.addEventListener('click', function() {
            console.log('Закрытие окна регистрации');
            registerModal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
    
    if (registerLink && loginModal && registerModal) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Переключение на регистрацию');
            loginModal.style.display = 'none';
            registerModal.style.display = 'block';
        });
    }
    
    if (showLoginBtn && registerModal && loginModal) {
        showLoginBtn.addEventListener('click', function() {
            console.log('Переключение на вход');
            registerModal.style.display = 'none';
            loginModal.style.display = 'block';
        });
    }
    
    if (passwordInput && confirmPasswordInput && matchMessage) {
        function checkPasswordMatch() {
            const password = passwordInput.value;
            const confirmPassword = confirmPasswordInput.value;
            
            if (confirmPassword === '') {
                matchMessage.textContent = '';
                matchMessage.className = '';
                return;
            }
            
            if (password === confirmPassword) {
                matchMessage.textContent = '✓ Пароли совпадают';
                matchMessage.classList.remove('match-error');
                matchMessage.classList.add('match-success');
            } else {
                matchMessage.textContent = '✗ Пароли не совпадают';
                matchMessage.classList.remove('match-success');
                matchMessage.classList.add('match-error');
            }
        }
        
        confirmPasswordInput.addEventListener('input', checkPasswordMatch);
        passwordInput.addEventListener('input', checkPasswordMatch);
    }
    
    window.addEventListener('click', function(e) {
        if (loginModal && e.target === loginModal) {
            console.log('Закрытие окна входа по клику вне окна');
            loginModal.style.display = 'none';
            document.body.style.overflow = '';
        }
        
        if (registerModal && e.target === registerModal) {
            console.log('Закрытие окна регистрации по клику вне окна');
            registerModal.style.display = 'none';
            document.body.style.overflow = '';
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (loginModal && loginModal.style.display === 'block') {
                console.log('Закрытие окна входа (Escape)');
                loginModal.style.display = 'none';
                document.body.style.overflow = '';
            }
            
            if (registerModal && registerModal.style.display === 'block') {
                console.log('Закрытие окна регистрации (Escape)');
                registerModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        }
    });
    
    async function registerUser(userData) {
        try {
            const url = 'http://127.0.0.1:8000/register/';
            console.log('Отправка запроса на регистрацию:', url, 'Данные:', userData);
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            const responseText = await response.text();
            console.log('Ответ от сервера (регистрация):', responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('Ошибка парсинга JSON:', parseError);
                throw new Error(`Сервер вернул некорректный ответ: ${responseText.substring(0, 100)}`);
            }
            
            if (!response.ok) {
                let errorMessage = '';
                
                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.error) {
                    errorMessage = data.error;
                } else if (data.message) {
                    errorMessage = data.message;
                } else if (data.non_field_errors) {
                    errorMessage = data.non_field_errors.join(', ');
                } else if (data.errors) {
                    if (Array.isArray(data.errors)) {
                        errorMessage = data.errors.join(', ');
                    } else {
                        const fieldErrors = [];
                        for (const field in data.errors) {
                            if (Array.isArray(data.errors[field])) {
                                fieldErrors.push(`${field}: ${data.errors[field].join(', ')}`);
                            } else {
                                fieldErrors.push(`${field}: ${data.errors[field]}`);
                            }
                        }
                        errorMessage = fieldErrors.join('; ');
                    }
                } else {
                    for (const key in data) {
                        if (typeof data[key] === 'string' && data[key].length < 100) {
                            errorMessage = data[key];
                            break;
                        } else if (Array.isArray(data[key])) {
                            errorMessage = data[key].join(', ');
                            break;
                        }
                    }
                    
                    if (!errorMessage) {
                        errorMessage = `Ошибка сервера ${response.status}`;
                    }
                }
                
                throw new Error(errorMessage);
            }
            
            return data;
        } catch (error) {
            console.error('Ошибка при запросе регистрации:', error);
            throw error;
        }
    }
    
    async function loginUser(credentials) {
        try {
            const url = 'http://127.0.0.1:8000/login/';
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });

            const responseText = await response.text();
            console.log('Ответ от сервера (логин):', responseText);
            
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('Ошибка парсинга JSON при логине:', parseError);
                throw new Error('Некорректный ответ от сервера');
            }
            
            if (!response.ok) {
                const errorMessage = data.error || 
                                   data.detail || 
                                   `Ошибка авторизации ${response.status}`;
                throw new Error(errorMessage);
            }
            
            return data;
        } catch (error) {
            console.error('Ошибка при запросе авторизации:', error);
            throw error;
        }
    }
    
    async function logoutUser() {
        try {
            const url = 'http://127.0.0.1:8000/logout/';
            const token = localStorage.getItem('access_token');
            const refreshToken = localStorage.getItem('refresh_token');
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({
                    refresh_token: refreshToken
                })
            });

            return await response.json();
        } catch (error) {
            console.error('Ошибка при выходе:', error);
            throw error;
        }
    }
    
    function formatPhoneNumber(phone) {
        let cleaned = phone.replace(/[^\d+]/g, '');
        
        if (cleaned.startsWith('8') && !cleaned.startsWith('+')) {
            cleaned = '+7' + cleaned.substring(1);
        }
        
        if (cleaned.length === 10 && !cleaned.startsWith('+')) {
            cleaned = '+7' + cleaned;
        }
        
        if (cleaned.length < 12) {
            return cleaned;
        }
        
        return cleaned;
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Отправка формы входа');
            
            const submitButton = loginForm.querySelector('button[type="submit"]');
            const email = document.getElementById('email')?.value.trim();
            const password = document.getElementById('password')?.value.trim();
            
            if (!email || !password) {
                alert('Пожалуйста, заполните все поля');
                return;
            }
            
            try {
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Вход...';
                submitButton.disabled = true;
                
                const credentials = {
                    email: email,
                    password: password
                };
                
                console.log('Данные для входа:', credentials);
                
                const result = await loginUser(credentials);
                
                console.log('Успешный вход:', result);
                
                if (result.access) {
                    localStorage.setItem('access_token', result.access);
                    
                    if (result.refresh) {
                        localStorage.setItem('refresh_token', result.refresh);
                    }
                    
                    console.log('Токены сохранены');
                }
                
                if (result.user) {
                    localStorage.setItem('user', JSON.stringify(result.user));
                }
                
                alert(`${'Вход выполнен успешно!'}`);
                
                if (loginModal) {
                    loginModal.style.display = 'none';
                    document.body.style.overflow = '';
                }
                
                updateUIAfterLogin();
                
            } catch (error) {
                console.error('Ошибка входа:', error);
                
                let userMessage = error.message;
                
                if (error.message.includes('Неверные данные') || error.message.includes('Неверные')) {
                    userMessage = 'Неверный email или пароль';
                } else if (error.message.includes('Network') || error.message.includes('CORS')) {
                    userMessage = 'Ошибка соединения с сервером';
                }
                
                alert(`${userMessage}`);
                
            } finally {
                if (submitButton) {
                    submitButton.textContent = 'войти';
                    submitButton.disabled = false;
                }
            }
        });
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Отправка формы регистрации');
            
            const submitButton = registerForm.querySelector('button[type="submit"]');
            const name = document.getElementById('regName')?.value.trim();
            const email = document.getElementById('regEmail')?.value.trim();
            const phone = document.getElementById('regPhone')?.value.trim();
            const password = passwordInput?.value;
            const confirmPassword = confirmPasswordInput?.value;
            
            if (password !== confirmPassword) {
                alert('Пароли не совпадают!');
                confirmPasswordInput.focus();
                return;
            }
            
            if (password.length < 6) {
                alert('Пароль должен содержать минимум 6 символов!');
                passwordInput.focus();
                return;
            }
            
            if (!name || !email || !phone || !password) {
                alert('Пожалуйста, заполните все поля');
                return;
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Пожалуйста, введите корректный email');
                return;
            }
            
            const phoneDigits = phone.replace(/\D/g, '');
            if (phoneDigits.length < 10) {
                alert('Пожалуйста, введите корректный номер телефона (минимум 10 цифр)');
                return;
            }
            
            const nameParts = name.split(' ').filter(part => part.trim() !== '');
            
            if (nameParts.length < 2) {
                alert('Пожалуйста, введите Фамилию и Имя через пробел\nПример: Иванов Иван\nМожно также добавить отчество: Иванов Иван Иванович');
                document.getElementById('regName').focus();
                return;
            }
            
            try {
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Регистрация...';
                submitButton.disabled = true;
                
                const formattedPhone = formatPhoneNumber(phone);
                
                let lastname = nameParts[0]; 
                let firstname = nameParts[1]; 
                let patronymic = nameParts.length > 2 ? nameParts.slice(2).join(' ') : '';
                
                console.log('Разделение ФИО:', {
                    исходное: name,
                    фамилия: lastname,
                    имя: firstname,
                    отчество: patronymic,
                    всего_частей: nameParts.length,
                    отчество_предоставлено: patronymic !== ''
                });
                
                const userData = {
                    email: email,
                    password: password,
                    password_confirm: confirmPassword,
                    firstname: firstname,
                    lastname: lastname,
                    phone: formattedPhone
                };

                userData.patronymic = patronymic || '';
                
                console.log('Отправляемые данные на бэкенд:', userData);
                
                const result = await registerUser(userData);
                
                console.log('Ответ от сервера:', result);
                
                alert(`${'Регистрация успешна! Добро пожаловать!'}`);
                
                if (result.access) {
                    localStorage.setItem('access_token', result.access);
                    
                    if (result.refresh) {
                        localStorage.setItem('refresh_token', result.refresh);
                    }
                    
                    console.log('Токены сохранены в localStorage');
                }
                
                if (result.user) {
                    localStorage.setItem('user', JSON.stringify(result.user));
                }
                
                registerForm.reset();
                if (matchMessage) {
                    matchMessage.textContent = '';
                    matchMessage.className = '';
                }
                
                if (registerModal) {
                    registerModal.style.display = 'none';
                    document.body.style.overflow = '';
                }
                
                updateUIAfterLogin();
                
            } catch (error) {
                console.error('Ошибка при регистрации:', error);
                
                let errorMessage = 'Ошибка регистрации';
                
                if (error.message.includes('email') || error.message.includes('Email')) {
                    errorMessage = 'Пользователь с таким email уже существует';
                } else if (error.message.includes('phone') || error.message.includes('Phone') || error.message.includes('телефон')) {
                    errorMessage = 'Пользователь с таким телефоном уже существует или номер телефона некорректен';
                } else if (error.message.includes('password')) {
                    errorMessage = 'Некорректный пароль. Пароль должен содержать минимум 6 символов';
                } else if (error.message.includes('firstname') || error.message.includes('lastname') || error.message.includes('Имя') || error.message.includes('Фамилия')) {
                    errorMessage = 'Пожалуйста, правильно заполните поле "Фамилия Имя [Отчество]"\nПример: Иванов Иван\nили: Иванов Иван Иванович';
                } else if (error.message.includes('patronymic') || error.message.includes('Отчество')) {
                    errorMessage = 'Отчество стало опциональным. Пожалуйста, введите Фамилию и Имя, отчество можно не указывать';
                } else if (error.message.includes('password_confirm') || error.message.includes('confirm')) {
                    errorMessage = 'Пароли не совпадают';
                } else if (error.message.includes('Network') || error.message.includes('CORS')) {
                    errorMessage = 'Ошибка соединения с сервером. Проверьте консоль браузера (F12)';
                } else {
                    errorMessage = error.message;
                }
                
                alert(`${errorMessage}`);
                
            } finally {
                if (submitButton) {
                    submitButton.textContent = 'Зарегистрироваться';
                    submitButton.disabled = false;
                }
            }
        });
    }
    
    function updateUIAfterLogin() {
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        console.log('Обновление UI, данные пользователя:', userData);
        
        if (userData && (userData.firstname || userData.email)) {
            let displayName = '';
            
            if (userData.lastname) {
                displayName = userData.lastname;
            } 
            else if (userData.firstname) {
                displayName = userData.firstname;
            } 

            else if (userData.email) {
                displayName = userData.email.split('@')[0];
            } else {
                displayName = 'Пользователь';
            }
            
            console.log('Отображаемое имя:', displayName);
            
            if (loginLink) {
                loginLink.textContent = displayName;
                loginLink.href = '#';
                loginLink.title = 'Нажмите для выхода';

                setupLoginLinkHandlers();
                
                console.log('Интерфейс обновлен для пользователя:', displayName);
            }
        }
    }

    let currentUserMenu = null;
    
    function showUserMenu() {
        console.log('Показ меню пользователя');
        
        if (currentUserMenu) {
            currentUserMenu.remove();
            currentUserMenu = null;
            return;
        }
        
        const userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        const nameParts = [];
        if (user.lastname) nameParts.push(user.lastname);
        if (user.firstname) nameParts.push(user.firstname);
        if (user.patronymic) nameParts.push(user.patronymic);
        
        const fullName = nameParts.join(' ');
        const displayName = fullName || user.email || 'Пользователь';
        
        userMenu.innerHTML = `
            <div class="user-menu-content">
                <p>Вы вошли как: <strong>${displayName}</strong></p>
                <p><small>${user.email || ''}</small></p>
                <button id="logoutBtn" class="logout-btn">Выйти из аккаунта</button>
            </div>
        `;
        
        userMenu.style.position = 'fixed';
        userMenu.style.backgroundColor = 'white';
        userMenu.style.border = '1px solid #ccc';
        userMenu.style.padding = '15px';
        userMenu.style.borderRadius = '8px';
        userMenu.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
        userMenu.style.zIndex = '1000';
        userMenu.style.minWidth = '200px';
        userMenu.style.maxWidth = '300px';
        
        if (loginLink) {
            const rect = loginLink.getBoundingClientRect();
            userMenu.style.top = (rect.bottom + 5) + 'px';
            userMenu.style.left = (rect.left - 50) + 'px';
            
            document.body.appendChild(userMenu);
            currentUserMenu = userMenu;

            function closeUserMenu() {
                if (currentUserMenu) {
                    currentUserMenu.remove();
                    currentUserMenu = null;
                    document.removeEventListener('click', handleOutsideClick);
                }
            }

            function handleOutsideClick(e) {
                if (!userMenu.contains(e.target) && e.target !== loginLink) {
                    closeUserMenu();
                }
            }

            setTimeout(() => {
                document.addEventListener('click', handleOutsideClick);
            }, 10);

            document.getElementById('logoutBtn').addEventListener('click', async function() {
                try {
                    console.log('Попытка выхода из системы');
                    await logoutUser();

                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user');

                    loginLink.textContent = 'войти';
                    loginLink.href = '#';
                    loginLink.title = '';

                    setupLoginLinkHandlers();
                    
                    alert('Вы успешно вышли из системы');
                    closeUserMenu();
                    
                } catch (error) {
                    console.error('Ошибка при выходе:', error);
                    alert('Произошла ошибка при выходе. Попробуйте еще раз.');
                }
            });
        }
    }

    if (loginModal) loginModal.style.display = 'none';
    if (registerModal) registerModal.style.display = 'none';

    updateUIAfterLogin();
    
    console.log('Проверка доступности бэкенда...');
    fetch('http://127.0.0.1:8000/')
        .then(response => console.log('Бэкенд доступен, статус:', response.status))
        .catch(error => console.warn('Бэкенд недоступен:', error.message));
});