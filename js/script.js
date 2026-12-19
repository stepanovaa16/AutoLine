// 1. Находим ВСЕ кнопки с классом "details-btn"
const allButtons = document.querySelectorAll('.details-btn');

// 2. Для КАЖДОЙ кнопки добавляем обработчик
for (let i = 0; i < allButtons.length; i++) {
    
    const button = allButtons[i];
    
    // 3. Событие "клик" на кнопку
    button.addEventListener('click', function() {
        
        // Находим блок с деталями (соседний div)
        const detailsBlock = button.nextElementSibling;
        
        // Проверяем: если блок скрыт - показываем, если виден - скрываем
        if (detailsBlock.style.display === 'none') {
            detailsBlock.style.display = 'block';
            button.textContent = 'Скрыть';  // меняем текст
        } else {
            detailsBlock.style.display = 'none';
            button.textContent = 'Подробнее';  // меняем текст
        }
    });
    
    // 4. Событие "наведение мыши" на кнопку
    button.addEventListener('mouseover', function() {
        button.style.backgroundColor = 'orange';  // меняем цвет
    });
    
    // 5. Событие "уход мыши" с кнопки
    button.addEventListener('mouseout', function() {
        button.style.backgroundColor = '#a0522d';  // возвращаем цвет
    });
}

// Вывод в консоль (для проверки)
console.log(' Скрипт работает!');

// =============================================
// ЛАБОРАТОРНАЯ РАБОТА №5
// Чтение данных из Firestore и вывод списка автомобилей
// =============================================

// Ждем загрузки страницы
document.addEventListener('DOMContentLoaded', function () {

    console.log(' Страница загружена');

    // Ждем, пока Firebase инициализируется
    // (в index.html мы установили window.firebaseReady = true)
    waitForFirebase();

});

// Функция ожидания Firebase
function waitForFirebase() {
    if (window.firebaseReady && window.db) {
        console.log(' Firebase готов, начинаем загрузку автомобилей');
        loadCars();
    } else {
        // Проверяем каждые 100 мс
        setTimeout(waitForFirebase, 100);
    }
}

// =============================================
// ЗАГРУЗКА ИГР ИЗ FIRESTORE
// =============================================

async function loadCars() {
    showSkeletons();
    try {
        // 1. Импортируем нужные функции
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');

        // 2. Получаем ссылку на коллекцию "cars"
        const carsCollection = collection(window.db, 'cars');
        console.log(' Запрашиваем автомобили из коллекции "cars"...');

        // 3. Получаем все документы из коллекции
        const querySnapshot = await getDocs(carsCollection);
        console.log(' Получено документов:', querySnapshot.size);

        // 4. Преобразуем документы в массив объектов
        const cars = [];
        querySnapshot.forEach(function (doc) {
            // doc.id — ID документа
            // doc.data() — данные документа
            cars.push({
                id: doc.id,
                ...doc.data()
            });
        });

        console.log(' Автомобили:', cars);

        // 5. Отрисовываем автомобили на странице
        renderCars(cars);

    } catch (error) {
        console.error(' Ошибка при загрузке автомобилей:', error);
        showError();
    }
}

// =============================================
// ОТРИСОВКА КАРТОЧЕК ИГР
// =============================================

function renderCars(cars) {
    // 1. Находим контейнер для карточек
    const container = document.getElementById('games-container');

    // 2. Очищаем контейнер от старого содержимого
    container.innerHTML = '';

    // 3. Если автомобилей нет — показываем сообщение
    if (cars.length === 0) {
        container.innerHTML = '<p>Пока нет автомобилей в базе данных</p>';
        return;
    }

    // 4. Для каждой автомобили создаем карточку
    cars.forEach(function (car) {
        // Создаем HTML-элемент карточки
        const card = document.createElement('div');
        card.className = 'car-card';
        card.setAttribute('data-id', car.id); // сохраняем ID для удаления/редактирования

        // Заполняем карточку данными из Firestore
        card.innerHTML = `
            <img src="${car.imageUrl || 'https://via.placeholder.com/280x150'}" 
                 alt="${car.model}" 
                 class="car-image">
            <h3 class="car-model">${car.model}</h3>
            <p class="car-short">Марка: ${car.brand}</p>
            <p class="car-evaluation"> Оценка: ${car.evaluation}/10</p>
            
            <!-- КНОПКИ УПРАВЛЕНИЯ -->
            <div class="card-actions">
                <button class="edit-btn" data-id="${car.id}">Изменить</button>
                <button class="delete-btn" data-id="${car.id}">Удалить</button>
            </div>
        `;

        // Добавляем карточку в контейнер
        container.appendChild(card);
    });

    // 5. Навешиваем обработчики на кнопки
    attachCarHandlers();

    console.log(' Отрисовано карточек:', cars.length);
}

// =============================================
// СООБЩЕНИЕ ОБ ОШИБКЕ
// =============================================

function showError() {
    const container = document.getElementById('games-container');
    container.innerHTML = `
        <p style="color: red;">
             Ошибка загрузки автомобилей. Проверь консоль (F12).
        </p>
    `;
}

// =============================================
// ЛАБОРАТОРНАЯ №7: Удаление и редактирование
// =============================================

// ==========================================
// ФУНКЦИЯ УДАЛЕНИЯ
// ==========================================

async function deleteCar(id) {
    console.log(' Удаляем автомобиль с ID:', id);
    
    // Спрашиваем подтверждение
    const confirmed = confirm('Вы уверены, что хотите удалить этот автомобиль?');
    if (!confirmed) {
        console.log(' Удаление отменено');
        return;
    }
    
    try {
        const { doc, deleteDoc } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        // Удаляем документ по ID
        await deleteDoc(doc(window.db, 'cars', id));
        
        console.log(' Автомобиль удалён!');
        alert(' Автомобиль успешно удалён!');
        
        // Обновляем список
        // Находим карточку по data-id и удаляем её из DOM
        const cardToRemove = document.querySelector(`.car-card[data-id="${id}"]`);
        if (cardToRemove) {
            cardToRemove.style.transition = 'opacity 0.3s, transform 0.3s';
            cardToRemove.style.opacity = '0';
            cardToRemove.style.transform = 'scale(0.8)';
    
            setTimeout(function() {
                cardToRemove.remove();
                console.log(' Карточка удалена из DOM');
            }, 300);
        }
        
    } catch (error) {
        console.error(' Ошибка удаления:', error);
        alert(' Ошибка при удалении: ' + error.message);
    }
}

// ==========================================
// ФУНКЦИЯ ОТКРЫТИЯ МОДАЛЬНОГО ОКНА
// ==========================================

async function openCarEditModal(id) {
    console.log(' Открываем редактирование для ID:', id);
    
    try {
        const { doc, getDoc } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        // Получаем текущие данные документа
        const docSnap = await getDoc(doc(window.db, 'cars', id));
        
        if (!docSnap.exists()) {
            alert(' Автомобиль не найден');
            return;
        }
        
        const car = docSnap.data();
        console.log(' Текущие данные:', car);
        
        // Заполняем форму текущими данными
        document.getElementById('edit-id').value = id;
        document.getElementById('edit-model').value = car.model || '';
        document.getElementById('edit-brand').value = car.brand || '';
        document.getElementById('edit-evaluation').value = car.evaluation || 0;
        document.getElementById('edit-imageUrl').value = car.imageUrl || '';
        
        // Показываем модальное окно
        document.getElementById('edit-modal').classList.add('active');
        
    } catch (error) {
        console.error(' Ошибка:', error);
        alert(' Ошибка загрузки данных: ' + error.message);
    }
}

// ==========================================
// НАВЕШИВАЕМ ОБРАБОТЧИКИ НА КНОПКИ КАРТОЧЕК
// ==========================================

function attachCarHandlers() {
    
    // Кнопки «Удалить»
    const deleteButtons = document.querySelectorAll('.delete-btn');
    deleteButtons.forEach(function(button) {
        button.addEventListener('click', function(event) {
            event.stopPropagation();
            const carId = button.getAttribute('data-id');
            deleteCar(carId);
        });
    });
    
    // Кнопки «Изменить»
    const editButtons = document.querySelectorAll('.edit-btn');
    editButtons.forEach(function(button) {
        button.addEventListener('click', function(event) {
            event.stopPropagation();
            const carId = button.getAttribute('data-id');
            openCarEditModal(carId);
        });
    });
}

// ==========================================
// ОБРАБОТКА ФОРМЫ РЕДАКТИРОВАНИЯ
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    
    const editForm = document.getElementById('edit-form');
    const modal = document.getElementById('edit-modal');
    const cancelBtn = document.getElementById('cancel-edit');
    
    // Отправка формы редактирования
    if (editForm) {
        editForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            // Собираем данные из формы
            const id = document.getElementById('edit-id').value;
            const model = document.getElementById('edit-model').value.trim();
            const brand = document.getElementById('edit-brand').value.trim();
            const evaluation = parseFloat(document.getElementById('edit-evaluation').value);
            const imageUrl = document.getElementById('edit-imageUrl').value.trim();
            
            // Проверка
            if (!model || !brand || isNaN(evaluation)) {
                alert(' Заполните все обязательные поля!');
                return;
            }
            
            try {
                const { doc, updateDoc } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
                );
                
                // Обновляем документ
                await updateDoc(doc(window.db, 'cars', id), {
                    model: model,
                    brand: brand,
                    evaluation: evaluation,
                    imageUrl: imageUrl
                });
                
                console.log(' Автомобиль обновлён!');
                alert(' Автомобиль успешно обновлён!');
                
                // Закрываем модальное окно
                modal.classList.remove('active');
                editForm.reset();
                
                // Обновляем список
                loadCars();
                
            } catch (error) {
                console.error(' Ошибка обновления:', error);
                alert(' Ошибка при обновлении: ' + error.message);
            }
        });
    }
    
    // Кнопка «Отмена»
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            modal.classList.remove('active');
            editForm.reset();
        });
    }
    
    // Клик по фону — закрыть модальное окно
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.classList.remove('active');
                editForm.reset();
            }
        });
    }
    
    // Esc — закрыть модальное окно
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
            editForm.reset();
        }
    });
});

// =============================================
// ЛАБОРАТОРНАЯ №8: Аутентификация (модальное окно)
// =============================================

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
    
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            authModal.classList.remove('active');
        });
    }
    
    if (authModal) {
        authModal.addEventListener('click', function(event) {
            if (event.target === authModal) {
                authModal.classList.remove('active');
            }
        });
    }
    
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
        
        if (user) {
            // Пользователь вошёл
            console.log(' Пользователь авторизован:', user.email);
            
            loginBtn.style.display = 'none';
            userMenu.style.display = 'flex';
            
            document.getElementById('user-display-name').textContent = 
                user.displayName || user.email.split('@')[0];
            
            
        } else {
            // Пользователь вышел
            console.log(' Пользователь не авторизован');
            
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';
            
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
// ЛАБОРАТОРНАЯ №9: Лидерборд
// =============================================

// ==========================================
// ЗАГРУЗКА ТОП-10 РЕКОРДОВ
// ==========================================

async function loadCarResults(carFilter) {
    const tbody = document.getElementById('car-results-body');
    if (!tbody) return;
    
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Загрузка...</td></tr>';
    
    try {
        const { collection, query, orderBy, limit, where, getDocs } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        // Собираем запрос
        let q;
        
        if (carFilter) {
            // С фильтром по автомобилю
            q = query(
                collection(window.db, 'carScores'),
                where('carModel', '==', carFilter),
                orderBy('points', 'desc'),
                limit(10)
            );
        } else {
            // Без фильтра
            q = query(
                collection(window.db, 'carScores'),
                orderBy('points', 'desc'),
                limit(10)
            );
        }
        
        const querySnapshot = await getDocs(q);
        
        const carScores = [];
        querySnapshot.forEach(function(doc) {
            carScores.push(doc.data());
        });
        
        console.log(' Загружено результатов:', carScores.length);
        
        renderCarResults(carScores);
        
    } catch (error) {
        console.error(' Ошибка загрузки лидерборда:', error);
        
        // Если нужен индекс — показываем ссылку
        if (error.message && error.message.includes('index')) {
            tbody.innerHTML = `
                <tr><td colspan="4" style="text-align: center; color: #e74c3c;">
                     Требуется создать индекс в Firestore.<br>
                    Проверь консоль (F12) и перейди по ссылке.
                </td></tr>
            `;
        } else {
            tbody.innerHTML = `
                <tr><td colspan="4" style="text-align: center; color: #e74c3c;">
                     Ошибка загрузки: ${error.message}
                </td></tr>
            `;
        }
    }
}

// ==========================================
// ОТРИСОВКА ТАБЛИЦЫ
// ==========================================

function renderCarResults(carScores) {
    const tbody = document.getElementById('car-results-body');
    
    if (carScores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Пока нет результатов</td></tr>';
        return;
    }

    
    tbody.innerHTML = '';
    
    carScores.forEach(function(points, index) {
        const tr = document.createElement('tr');
        
        const place = index + 1;
        
        tr.innerHTML = `
            <td><strong>${place}</strong></td>
            <td>${points.driverName}</td>
            <td><strong>${points.points.toLocaleString()}</strong></td>
            <td>${points.carModel}</td>
        `;
        
        tbody.appendChild(tr);
    });
}

// ==========================================
// ДОБАВЛЕНИЕ НОВОГО РЕКОРДА
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    
    const resultForm = document.getElementById('result-form');
    
    if (resultForm) {
        resultForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const driverName = document.getElementById('driver-name').value.trim();
            const points = parseInt(document.getElementById('driver-points').value);
            const carModel = document.getElementById('car-model').value;
            
            if (!driverName || isNaN(points) || !carModel) {
                alert(' Заполните все поля!');
                return;
            }
            
            try {
                const { collection, addDoc } = await import(
                    'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
                );
                
                await addDoc(collection(window.db, 'carScores'), {
                    driverName: driverName,
                    points: points,
                    carModel: carModel,
                    createdAt: new Date()
                });
                
                console.log(' Результат добавлен!');
                alert(' Результат успешно добавлен!');
                
                resultForm.reset();
                
                // Обновляем таблицу
                const filter = document.getElementById('leaderboard-car-filter').value;
                loadCarResults(filter);
                
            } catch (error) {
                console.error(' Ошибка:', error);
                alert(' Ошибка: ' + error.message);
            }
        });
    }
    
    // Фильтр по автомобилю
    const carFilter = document.getElementById('leaderboard-car-filter');
    if (carFilter) {
        carFilter.addEventListener('change', function() {
            loadCarResults(this.value);
        });
    }
    
    // Загружаем лидерборд при старте
    setTimeout(function() {
        if (window.firebaseReady) {
            loadCarResults('');
        } else {
            setTimeout(arguments.callee, 100);
        }
    }, 500);
});

// ЛАБОРАТОРНАЯ №11: Поиск и фильтрация
// =============================================

let allCars = [];

async function loadAllCars() {
    showSkeletons();
    try {
        const { collection, getDocs } = await import(
            'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'
        );
        
        const querySnapshot = await getDocs(collection(window.db, 'cars'));
        
        allCars = [];
        querySnapshot.forEach(function(doc) {
            allCars.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log(' Загружено автомобилей:', allCars.length);
        applyFilters();
        
    } catch (error) {
        console.error(' Ошибка загрузки:', error);
    }
}

function applyFilters() {
    const searchText = document.getElementById('search-input')?.value.toLowerCase().trim() || '';
    const brandFilter = document.getElementById('brand-filter')?.value || '';
    const evaluationFilter = parseFloat(document.getElementById('evaluation-filter')?.value) || 0;
    const sortFilter = document.getElementById('sort-filter')?.value || 'default';
    
    let filtered = [...allCars];
    
    // Поиск по названию
    if (searchText) {
        filtered = filtered.filter(g => g.model.toLowerCase().includes(searchText) ||
            g.brand.toLowerCase().includes(searchText));
    }
    
    // Фильтр по марке
    if (brandFilter) {
        filtered = filtered.filter(g => g.brand === brandFilter);
    }
    
    // Фильтр по оценке
    if (evaluationFilter > 0) {
        filtered = filtered.filter(g => parseFloat(g.evaluation) >= evaluationFilter);
    }
    
    // Сортировка
    switch (sortFilter) {
        case 'evaluation-desc':
            filtered.sort((a, b) => parseFloat(b.evaluation) - parseFloat(a.evaluation));
            break;
        case 'evaluation-asc':
            filtered.sort((a, b) => parseFloat(a.evaluation) - parseFloat(b.evaluation));
            break;
        case 'model-asc':
            filtered.sort((a, b) => a.model.localeCompare(b.model));
            break;
        case 'model-desc':
            filtered.sort((a, b) => b.model.localeCompare(a.model));
            break;
    }
    
    document.getElementById('results-count').textContent = `Найдено: ${filtered.length}`;
    renderCars(filtered);
    
    console.log(' Фильтры применены. Найдено:', filtered.length);
}

document.addEventListener('DOMContentLoaded', function() {
    // Обработчики фильтров
    document.getElementById('search-input')?.addEventListener('input', applyFilters);
    document.getElementById('brand-filter')?.addEventListener('change', applyFilters);
    document.getElementById('evaluation-filter')?.addEventListener('input', applyFilters);
    document.getElementById('sort-filter')?.addEventListener('change', applyFilters);
    
    // Сброс
    document.getElementById('reset-filters')?.addEventListener('click', function() {
        document.getElementById('search-input').value = '';
        document.getElementById('brand-filter').value = '';
        document.getElementById('evaluation-filter').value = '';
        document.getElementById('sort-filter').value = 'default';
        applyFilters();
    });
    
    // Загружаем при старте
    setTimeout(function() {
        if (window.firebaseReady) {
            loadAllCars();
        }
    }, 500);
});

document.addEventListener('DOMContentLoaded', () => {
    const burgerToggle = document.getElementById('burger-toggle');
    const navItems = document.querySelectorAll('.main-nav a, .main-nav button');

    // При клике на любую ссылку или кнопку внутри меню — снимаем галочку с чекбокса (меню скроется)
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            burgerToggle.checked = false;
        });
    });
});

function showSkeletons(count = 3) {
    const container = document.getElementById('games-container');
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-card';
        skeleton.innerHTML = `
            <div class="skeleton skeleton-image"></div>
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
        `;
        container.appendChild(skeleton);
    }
}
