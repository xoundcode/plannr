let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = null;
let schedules = [];
let tasks = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', function() {
    checkLogin();
});

function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    clearMessage();
}

function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    clearMessage();
}

function register() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    if (!username || !password || !confirmPassword) {
        showMessage('Semua field harus diisi!', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Password tidak cocok!', 'error');
        return;
    }
    
    if (users.find(u => u.username === username)) {
        showMessage('Username sudah terdaftar!', 'error');
        return;
    }
    
    users.push({
        username: username,
        password: password,
        schedules: [],
        tasks: []
    });
    
    localStorage.setItem('users', JSON.stringify(users));
    showMessage('Registrasi berhasil! Silakan login.', 'success');
    
    setTimeout(() => {
        showLogin();
        document.getElementById('regUsername').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regConfirmPassword').value = '';
    }, 1500);
}

function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showMessage('Username dan password harus diisi!', 'error');
        return;
    }
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', username);
        loadUserData();
        showDashboard();
        checkDeadlines();
    } else {
        showMessage('Username atau password salah!', 'error');
    }
}

function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        document.getElementById('loginPage').classList.add('active');
        document.getElementById('dashboardPage').classList.remove('active');
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
    }
}

function checkLogin() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = users.find(u => u.username === savedUser);
        if (user) {
            currentUser = user;
            loadUserData();
            showDashboard();
            checkDeadlines();
        }
    }
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
    document.getElementById('userGreeting').textContent = 'Halo, ' + currentUser.username + '!';
    renderDashboard();
    renderSchedules();
    renderTasks();
}

function showMessage(message, type) {
    const messageDiv = document.getElementById('authMessage');
    messageDiv.textContent = message;
    messageDiv.className = 'message ' + type;
    messageDiv.style.display = 'block';
}

function clearMessage() {
    document.getElementById('authMessage').style.display = 'none';
}

function showTab(tabName) {
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    contents.forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
}

function addSchedule() {
    const name = document.getElementById('courseName').value.trim();
    const day = document.getElementById('courseDay').value;
    const time = document.getElementById('courseTime').value;
    const room = document.getElementById('courseRoom').value.trim();
    const lecturer = document.getElementById('courseLecturer').value.trim();
    
    if (!name || !day || !time) {
        alert('Nama mata kuliah, hari, dan waktu harus diisi!');
        return;
    }
    
    schedules.push({
        id: Date.now(),
        name: name,
        day: day,
        time: time,
        room: room,
        lecturer: lecturer
    });
    
    saveUserData();
    renderSchedules();
    renderDashboard();
    
    document.getElementById('courseName').value = '';
    document.getElementById('courseDay').value = '';
    document.getElementById('courseTime').value = '';
    document.getElementById('courseRoom').value = '';
    document.getElementById('courseLecturer').value = '';
}

function deleteSchedule(id) {
    if (confirm('Hapus jadwal ini?')) {
        schedules = schedules.filter(s => s.id !== id);
        saveUserData();
        renderSchedules();
        renderDashboard();
    }
}

function renderSchedules() {
    const container = document.getElementById('scheduleList');
    
    if (schedules.length === 0) {
        container.innerHTML = '<div class="empty-state">Belum ada jadwal kuliah</div>';
        return;
    }
    
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const grouped = {};
    
    days.forEach(day => {
        grouped[day] = schedules.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
    });
    
    let html = '';
    days.forEach(day => {
        if (grouped[day].length > 0) {
            html += '<h4 style="margin-top: 20px; color: #e75480;">' + day + '</h4>';
            grouped[day].forEach(schedule => {
                html += '<div class="schedule-item">' +
                    '<h4>' + schedule.name + '</h4>' +
                    '<p> Jam : ' + schedule.time + '</p>' +
                    '<p> Ruangan : ' + (schedule.room || '-') + '</p>' +
                    '<p> Dosen : ' + (schedule.lecturer || '-') + '</p>' +
                    '<div class="item-buttons">' +
                    '<button class="btn-small btn-delete" onclick="deleteSchedule(' + schedule.id + ')">Hapus</button>' +
                    '</div></div>';
            });
        }
    });
    
    container.innerHTML = html;
}

function addTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const course = document.getElementById('taskCourse').value.trim();
    const deadline = document.getElementById('taskDeadline').value;
    const description = document.getElementById('taskDescription').value.trim();
    
    if (!title || !course || !deadline) {
        alert('Judul, mata kuliah, dan deadline harus diisi!');
        return;
    }
    
    tasks.push({
        id: Date.now(),
        title: title,
        course: course,
        deadline: deadline,
        description: description,
        completed: false
    });
    
    saveUserData();
    renderTasks();
    renderDashboard();
    checkDeadlines();
    
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskCourse').value = '';
    document.getElementById('taskDeadline').value = '';
    document.getElementById('taskDescription').value = '';
}

function toggleTaskComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveUserData();
        renderTasks();
        renderDashboard();
        checkDeadlines();
    }
}

function deleteTask(id) {
    if (confirm('Hapus tugas ini?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveUserData();
        renderTasks();
        renderDashboard();
        checkDeadlines();
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.btn-filter').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        }
    });
    
    renderTasks();
}

function renderTasks() {
    const container = document.getElementById('tasksList');
    
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    if (filteredTasks.length === 0) {
        container.innerHTML = '<div class="empty-state">Tidak ada tugas</div>';
        return;
    }
    
    filteredTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    
    let html = '';
    filteredTasks.forEach(task => {
        const daysLeft = getDaysUntilDeadline(task.deadline);
        const deadlineClass = daysLeft <= 3 && !task.completed ? 'task-deadline' : 'task-deadline safe';
        const completedClass = task.completed ? 'completed' : '';
        
        html += '<div class="task-item ' + completedClass + '">' +
            '<h4>' + task.title + '</h4>' +
            '<p> Tugas : ' + task.course + '</p>' +
            '<p class="' + deadlineClass + '"> Deadline : ' + formatDate(task.deadline) + 
            ' (' + (daysLeft >= 0 ? daysLeft + ' hari lagi' : 'Terlambat ' + Math.abs(daysLeft) + ' hari') + ')</p>' +
            (task.description ? '<p> Desk : ' + task.description + '</p>' : '') +
            '<div class="item-buttons">' +
            '<button class="btn-small btn-complete" onclick="toggleTaskComplete(' + task.id + ')">' +
            (task.completed ? 'Belum Selesai' : 'Selesai') + '</button>' +
            '<button class="btn-small btn-delete" onclick="deleteTask(' + task.id + ')">Hapus</button>' +
            '</div></div>';
    });
    
    container.innerHTML = html;
}

function renderDashboard() {
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
    const todaySchedules = schedules.filter(s => s.day === today);
    
    const scheduleContainer = document.getElementById('todaySchedule');
    if (todaySchedules.length === 0) {
        scheduleContainer.innerHTML = '<p style="color: #b8a9a9;">Tidak ada jadwal hari ini</p>';
    } else {
        let html = '';
        todaySchedules.sort((a, b) => a.time.localeCompare(b.time)).forEach(schedule => {
            html += '<div style="padding: 10px; background: #fdf2f5; border-radius: 5px; margin-bottom: 8px;">' +
                '<strong>' + schedule.name + '</strong><br>' +
                '<small> Jam ' + schedule.time + ' | Ruangan ' + (schedule.room || '-') + '</small></div>';
        });
        scheduleContainer.innerHTML = html;
    }
    
    const urgentTasks = tasks.filter(t => !t.completed && getDaysUntilDeadline(t.deadline) <= 3)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    
    const taskContainer = document.getElementById('urgentTasks');
    if (urgentTasks.length === 0) {
        taskContainer.innerHTML = '<p style="color: #b8a9a9;">Tidak ada tugas mendesak</p>';
    } else {
        let html = '';
        urgentTasks.forEach(task => {
            const daysLeft = getDaysUntilDeadline(task.deadline);
            html += '<div style="padding: 10px; background: #fff0f3; border-radius: 5px; margin-bottom: 8px; border-left: 3px solid #e75480;">' +
                '<strong>' + task.title + '</strong><br>' +
                '<small> Tugas : ' + task.course + '</small><br>' +
                '<small style="color: #e75480;"> Deadline : ' + (daysLeft >= 0 ? daysLeft + ' hari lagi' : 'Terlambat!') + '</small></div>';
        });
        taskContainer.innerHTML = html;
    }
}

function checkDeadlines() {
    const urgentTasks = tasks.filter(t => !t.completed && getDaysUntilDeadline(t.deadline) <= 3 && getDaysUntilDeadline(t.deadline) >= 0);
    
    const alertDiv = document.getElementById('deadlineAlert');
    
    if (urgentTasks.length > 0) {  
        let message = 'Perhatian! Anda memiliki ' + urgentTasks.length + ' tugas dengan deadline : ';
        message += urgentTasks.map(t => t.title + ' (' + getDaysUntilDeadline(t.deadline) + ' hari lagi)').join(', ');
        
        alertDiv.textContent = message;
        alertDiv.style.display = 'block';
    } else {
        alertDiv.style.display = 'none';
    }
}

function getDaysUntilDeadline(deadline) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(deadline);
    deadlineDate.setHours(0, 0, 0, 0);
    const diff = deadlineDate - today;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}

function loadUserData() {
    schedules = currentUser.schedules || [];
    tasks = currentUser.tasks || [];
}

function saveUserData() {
    currentUser.schedules = schedules;
    currentUser.tasks = tasks;
    
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
}
class SquaresAnimation {
    constructor(options = {}) {
        this.canvas = document.getElementById('squaresCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        
        this.config = {
            direction: 'diagonal',
            speed: 0.5,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            squareSize: 50,
            hoverFillColor: 'rgba(255, 255, 255, 0.1)',
            ...options
        };
        
        this.numSquaresX = 0;
        this.numSquaresY = 0;
        this.gridOffset = { x: 0, y: 0 };
        this.hoveredSquare = null;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        this.bindEvents();
        this.startAnimation();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
        this.numSquaresX = Math.ceil(this.canvas.width / this.config.squareSize) + 1;
        this.numSquaresY = Math.ceil(this.canvas.height / this.config.squareSize) + 1;
    }
    
    bindEvents() {
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Mouse move effect (optional - can be removed if too distracting)
        this.canvas.addEventListener('mousemove', (event) => this.handleMouseMove(event));
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
    }
    
    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
        
        const startX = Math.floor(this.gridOffset.x / this.config.squareSize) * this.config.squareSize;
        const startY = Math.floor(this.gridOffset.y / this.config.squareSize) * this.config.squareSize;
        
        const hoveredSquareX = Math.floor((mouseX + this.gridOffset.x - startX) / this.config.squareSize);
        const hoveredSquareY = Math.floor((mouseY + this.gridOffset.y - startY) / this.config.squareSize);
        
        if (!this.hoveredSquare || 
            this.hoveredSquare.x !== hoveredSquareX || 
            this.hoveredSquare.y !== hoveredSquareY) {
            this.hoveredSquare = { x: hoveredSquareX, y: hoveredSquareY };
        }
    }
    
    handleMouseLeave() {
        this.hoveredSquare = null;
    }
    
    drawGrid() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const startX = Math.floor(this.gridOffset.x / this.config.squareSize) * this.config.squareSize;
        const startY = Math.floor(this.gridOffset.y / this.config.squareSize) * this.config.squareSize;
        
        for (let x = startX; x < this.canvas.width + this.config.squareSize; x += this.config.squareSize) {
            for (let y = startY; y < this.canvas.height + this.config.squareSize; y += this.config.squareSize) {
                const squareX = x - (this.gridOffset.x % this.config.squareSize);
                const squareY = y - (this.gridOffset.y % this.config.squareSize);
                
                // Draw hover effect
                if (this.hoveredSquare &&
                    Math.floor((x - startX) / this.config.squareSize) === this.hoveredSquare.x &&
                    Math.floor((y - startY) / this.config.squareSize) === this.hoveredSquare.y) {
                    this.ctx.fillStyle = this.config.hoverFillColor;
                    this.ctx.fillRect(squareX, squareY, this.config.squareSize, this.config.squareSize);
                }
                
                // Draw grid lines
                this.ctx.strokeStyle = this.config.borderColor;
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(squareX, squareY, this.config.squareSize, this.config.squareSize);
            }
        }
        
        // Add subtle gradient overlay to blend with background
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2,
            this.canvas.height / 2,
            0,
            this.canvas.width / 2,
            this.canvas.height / 2,
            Math.sqrt(this.canvas.width ** 2 + this.canvas.height ** 2) / 2
        );
        gradient.addColorStop(0, 'rgba(30, 58, 138, 0)');
        gradient.addColorStop(1, 'rgba(30, 58, 138, 0.3)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    updateAnimation() {
        const effectiveSpeed = Math.max(this.config.speed, 0.1);
        
        switch (this.config.direction) {
            case 'right':
                this.gridOffset.x = (this.gridOffset.x - effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                break;
            case 'left':
                this.gridOffset.x = (this.gridOffset.x + effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                break;
            case 'up':
                this.gridOffset.y = (this.gridOffset.y + effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                break;
            case 'down':
                this.gridOffset.y = (this.gridOffset.y - effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                break;
            case 'diagonal':
                this.gridOffset.x = (this.gridOffset.x - effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                this.gridOffset.y = (this.gridOffset.y - effectiveSpeed + this.config.squareSize) % this.config.squareSize;
                break;
            default:
                break;
        }
        
        this.drawGrid();
        this.animationId = requestAnimationFrame(() => this.updateAnimation());
    }
    
    startAnimation() {
        this.animationId = requestAnimationFrame(() => this.updateAnimation());
    }
    
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
}

// Initialize the animation when the page loads
document.addEventListener('DOMContentLoaded', function() {
    const squaresAnimation = new SquaresAnimation({
        direction: 'diagonal',
        speed: 0.8,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        squareSize: 60,
        hoverFillColor: 'rgba(255, 255, 255, 0.08)'
    });
    
    
    window.squaresAnimation = squaresAnimation;
});