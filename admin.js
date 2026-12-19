document.addEventListener('DOMContentLoaded', function() {
    
    // ==========================================
    // ЭЛЕМЕНТЫ
    // ==========================================
    
    const loginBtn = document.getElementById('login-btn');
    const authModal = document.getElementById('auth-modal');
    const modalClose = document.getElementById('modal-close');
    const userMenu = document.getElementById('user-menu');
    
    // ==========================================
    // ОТКРЫТИЕ МОДАЛЬНОГО ОКНА
    // ==========================================
    
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            authModal.classList.add('active');
            console.log(' Открыто модальное окно аутентификации');
        });
    }
    
    // ==========================================
    // ЗАКРЫТИЕ МОДАЛЬНОГО ОКНА
    // ==========================================
    
    // Кнопка 
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            authModal.classList.remove('active');
        });
    }
    
    // Клик по фону
    if (authModal) {
        authModal.addEventListener('click', function(event) {
            if (event.target === authModal) {
                authModal.classList.remove('active');
            }
        });
    }
    
    // Esc
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && authModal.classList.contains('active')) {
            authModal.classList.remove('active');
        }
    });
    
    // ==========================================
    // ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
    // ==========================================
    
    const tabs = document.querySelectorAll('.auth-tab');
    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.getAttribute('data-tab');
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            document.getElementById(tabName + '-form').classList.add('active');
        });
    });
    
    // ==========================================
    // РЕГИСТРАЦИЯ
    // ==========================================
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            
            try {
                const { createUserWithEmailAndPassword, updateProfile } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
                );
                
                const userCredential = await createUserWithEmailAndPassword(
                    window.auth, email, password
                );
                
                await updateProfile(userCredential.user, {
                    displayName: name
                });
                
                console.log(' Регистрация успешна:', userCredential.user.email);
                alert(' Вы успешно зарегистрированы!');
                
                registerForm.reset();
                authModal.classList.remove('active');
                
            } catch (error) {
                console.error(' Ошибка регистрации:', error);
                handleAuthError(error);
            }
        });
    }
    
    // ==========================================
    // ВХОД
    // ==========================================
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            
            try {
                const { signInWithEmailAndPassword } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
                );
                
                const userCredential = await signInWithEmailAndPassword(
                    window.auth, email, password
                );
                
                console.log(' Вход выполнен:', userCredential.user.email);
                alert(' Вы успешно вошли!');
                
                loginForm.reset();
                authModal.classList.remove('active');
                
            } catch (error) {
                console.error(' Ошибка входа:', error);
                handleAuthError(error);
            }
        });
    }
    
    // ==========================================
    // ВЫХОД
    // ==========================================
    
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            try {
                const { signOut } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
                );
                
                await signOut(window.auth);
                console.log(' Выход выполнен');
                alert('Вы вышли из аккаунта');
                
            } catch (error) {
                console.error(' Ошибка выхода:', error);
            }
        });
    }
    
    // ==========================================
    // ОТСЛЕЖИВАНИЕ СОСТОЯНИЯ
    // ==========================================
    
    waitForAuthForModal();
    
});

// ==========================================
// ОЖИДАНИЕ FIREBASE AUTH
// ==========================================

function waitForAuthForModal() {
    if (window.firebaseReady && window.auth) {
        trackAuthStateForModal();
    } else {
        setTimeout(waitForAuthForModal, 100);
    }
}

// ==========================================
// ОТСЛЕЖИВАНИЕ ВХОДА/ВЫХОДА
// ==========================================

async function trackAuthStateForModal() {
    const { onAuthStateChanged } = await import(
        'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
    );
    
    onAuthStateChanged(window.auth, function(user) {
        const loginBtn = document.getElementById('login-btn');
        const userMenu = document.getElementById('user-menu');
        const addCarWrapper = document.getElementById('add-car-wrapper');
        
        if (user) {
            // Пользователь вошёл
            console.log(' Пользователь авторизован:', user.email);
            
            loginBtn.style.display = 'none';
            userMenu.style.display = 'flex';
            
            document.getElementById('user-display-name').textContent = 
                user.displayName || user.email.split('@')[0];
            
            // Показываем форму добавления автомобиля
            if (addCarWrapper) {
                addCarWrapper.style.display = 'block';
            }
            
        } else {
            // Пользователь вышел
            console.log(' Пользователь не авторизован');
            
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';
            
            // Скрываем форму добавления автомобиля
            if (addCarWrapper) {
                addCarWrapper.style.display = 'none';
            }
        }
    });
}

// ==========================================
// ОБРАБОТКА ОШИБОК
// ==========================================

function handleAuthError(error) {
    switch (error.code) {
        case 'auth/email-already-in-use':
            alert(' Этот email уже используется');
            break;
        case 'auth/invalid-email':
            alert(' Неверный формат email');
            break;
        case 'auth/weak-password':
            alert(' Пароль слишком простой (мин. 6 символов)');
            break;
        case 'auth/user-not-found':
            alert(' Пользователь не найден');
            break;
        case 'auth/wrong-password':
            alert(' Неверный пароль');
            break;
        case 'auth/invalid-credential':
            alert(' Неверный email или пароль');
            break;
        default:
            alert(' Ошибка: ' + error.message);
    }
}

// =============================================
// ЛАБОРАТОРНАЯ №10: Административная панель
// =============================================

//  ЗАМЕНИ НА СВОЙ EMAIL АДМИНИСТРАТОРА!
const ADMIN_EMAIL = 'admin@mail.ru';

// ==========================================
// ПРОВЕРКА ДОСТУПА
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    waitForAuthForAdmin();
});

function waitForAuthForAdmin() {
    if (window.firebaseReady && window.auth) {
        checkAdminAccess();
    } else {
        setTimeout(waitForAuthForAdmin, 100);
    }
}

async function checkAdminAccess() {
    const { onAuthStateChanged } = await import(
        'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
    );
    
    onAuthStateChanged(window.auth, function(user) {
        const adminContent = document.getElementById('admin-content');
        const accessDenied = document.getElementById('access-denied');
        
        if (user && user.email === ADMIN_EMAIL) {
            // Доступ разрешён
            console.log(' Доступ к админ-панели разрешён');
            adminContent.style.display = 'block';
            accessDenied.style.display = 'none';
            
            document.getElementById('admin-email').textContent = user.email;
            
            // Загружаем данные
            loadStats();
            loadAdminCars();
            
        } else {
            // Доступ запрещён
            console.log(' Доступ запрещён');
            adminContent.style.display = 'none';
            accessDenied.style.display = 'block';
        }
    });
    
    // Кнопка выхода
    const logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            const { signOut } = await import(
                'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'
            );
            await signOut(window.auth);
            window.location.href = 'index.html';
        });
    }
}

// ==========================================
// СТАТИСТИКА
// ==========================================

async function loadStats() {
    try {
        const { collection, getDocs } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        // Автомобили
        const carsSnapshot = await getDocs(collection(window.db, 'cars'));
        const carsCount = carsSnapshot.size;
        
        // Средняя оценка
        let totalEvaluation = 0;
        carsSnapshot.forEach(function(doc) {
            totalEvaluation += parseFloat(doc.data().evaluation) || 0;
        });
        const avgEvaluation = carsCount > 0 ? (totalEvaluation / carsCount).toFixed(1) : 0;
        
        // Результаты
        const resultsSnapshot = await getDocs(collection(window.db, 'carScores'));
        
        document.getElementById('stat-cars').textContent = carsCount;
        document.getElementById('stat-results').textContent = resultsSnapshot.size;
        document.getElementById('stat-avg').textContent = avgEvaluation;
        
        console.log(' Статистика загружена');
        
    } catch (error) {
        console.error(' Ошибка статистики:', error);
    }
}

// ==========================================
// ТАБЛИЦА ИГР
// ==========================================

async function loadAdminCars() {
    const tbody = document.getElementById('admin-cars-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Загрузка...</td></tr>';
    
    try {
        const { collection, getDocs } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        const querySnapshot = await getDocs(collection(window.db, 'cars'));
        
        tbody.innerHTML = '';
        
        if (querySnapshot.size === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Нет автомобилей</td></tr>';
            return;
        }
        
        querySnapshot.forEach(function(doc) {
            const car = doc.data();
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td><code>${doc.id.substring(0, 8)}...</code></td>
                <td>${car.model}</td>
                <td>${car.brand}</td>
                <td> ${car.evaluation}</td>
                <td>
                    <div class="admin-actions-cell">
                        <button class="mini-btn edit" data-id="${doc.id}">Изменить</button>
                        <button class="mini-btn delete" data-id="${doc.id}">Удалить</button>
                    </div>
                </td>
            `;
            
            tbody.appendChild(tr);
        });
        
        // Навешиваем обработчики
        attachAdminHandlers();
        
        console.log(' Загружено автомобилей:', querySnapshot.size);
        
    } catch (error) {
        console.error(' Ошибка:', error);
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: red;">Ошибка: ${error.message}</td></tr>`;
    }
}

// ==========================================
// ОБРАБОТЧИКИ
// ==========================================

function attachAdminHandlers() {
    // Удаление
    document.querySelectorAll('.mini-btn.delete').forEach(function(btn) {
        btn.addEventListener('click', async function() {
            const id = btn.getAttribute('data-id');
            
            if (!confirm('Удалить этот автомобиль?')) return;
            
            try {
                const { doc, deleteDoc } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
                );
                await deleteDoc(doc(window.db, 'cars', id));
                console.log(' Автомобиль удалён');
                loadAdminCars();
                loadStats();
            } catch (error) {
                console.error(' Ошибка:', error);
                alert('Ошибка: ' + error.message);
            }
        });
    });
    
    // Редактирование (быстрое — через prompt)
    document.querySelectorAll('.mini-btn.edit').forEach(function(btn) {
        btn.addEventListener('click', async function() {
            const id = btn.getAttribute('data-id');
            const row = btn.closest('tr');
            const currentModel = row.cells[1].textContent;
            
            const newModel = prompt('Новое название:', currentModel);
            if (newModel === null) return;
            
            try {
                const { doc, updateDoc } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
                );
                await updateDoc(doc(window.db, 'cars', id), {
                    model: newModel.trim()
                });
                console.log(' Автомобиль обновлён');
                loadAdminCars();
            } catch (error) {
                console.error(' Ошибка:', error);
                alert('Ошибка: ' + error.message);
            }
        });
    });
}

// ==========================================
// ЭКСПОРТ В CSV (САМОСТОЯТЕЛЬНАЯ РАБОТА)
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    const exportBtn = document.getElementById('export-csv');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }
    
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            loadAdminCars();
            loadStats();
        });
    }
});

async function exportToCSV() {
    try {
        const { collection, getDocs } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        const querySnapshot = await getDocs(collection(window.db, 'cars'));
        
        // Формируем CSV
        let csv = 'ID,Название,Марка,Оценка,Картинка\n';
        
        querySnapshot.forEach(function(doc) {
            const car = doc.data();
            csv += `"${doc.id}","${car.model}","${car.brand}","${car.evaluation}","${car.imageUrl || ''}"\n`;
        });
        
        // Скачиваем файл
        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'cars_' + new Date().toISOString().slice(0, 10) + '.csv';
        link.click();
        
        console.log(' Экспорт завершён');
        
    } catch (error) {
        console.error(' Ошибка экспорта:', error);
        alert('Ошибка: ' + error.message);
    }
}

// =============================================
// ЛАБОРАТОРНАЯ №6 (перенесена в админку)
// Добавление автомобилей через форму
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('add-car-form');
    
    if (form) {
        console.log(' Форма добавления найдена в админке');
        
        form.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const model = document.getElementById('model').value.trim();
            const brand = document.getElementById('brand').value.trim();
            const evaluation = parseFloat(document.getElementById('evaluation').value);
            const imageUrl = document.getElementById('imageUrl').value.trim();
            const releaseDate = document.getElementById('releaseDate').value;
            
            if (!model || !brand || isNaN(evaluation)) {
                alert(' Заполните все обязательные поля!');
                return;
            }
            
            try {
                const { collection, addDoc } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
                );
                
                await addDoc(collection(window.db, 'cars'), {
                    model: model,
                    brand: brand,
                    evaluation: evaluation,
                    imageUrl: imageUrl,
                    releaseDate: releaseDate
                });
                
                console.log(' Автомобиль добавлен!');
                alert(' Автомобиль успешно добавлен!');
                
                form.reset();
                
                // Обновляем таблицу в админке
                if (typeof loadAdminCars === 'function') {
                    loadAdminCars();
                }
                if (typeof loadStats === 'function') {
                    loadStats();
                }
                
            } catch (error) {
                console.error(' Ошибка:', error);
                alert(' Ошибка при добавлении: ' + error.message);
            }
        });
    }
});
