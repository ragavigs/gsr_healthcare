/* =========================================
   CANVAS BACKGROUND ANIMATION
========================================= */
(function initBgCanvas() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function createParticles() {
        particles = [];
        const count = Math.floor((W * H) / 20000);
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 1.5 + 0.5,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                alpha: Math.random() * 0.5 + 0.1
            });
        }
    }

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(26,108,245,${0.06 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, W, H);
        for (let p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(26,108,245,${p.alpha})`;
            ctx.fill();
        }
        drawLines();
        requestAnimationFrame(animate);
    }

    resize();
    createParticles();
    animate();
    window.addEventListener('resize', () => { resize(); createParticles(); });
})();

/* =========================================
   DATA
========================================= */
let currentUser = null;
let selectedDoctor = null;
let selectedSlot = null;
let appointments = [
    { id: 1, doctor: 'Dr. Madhumitha', doctorId: 1, patient: 'Ragavi S.', date: 'Mar 15, 2026', time: '10:00 AM', reason: 'Routine Check-up', status: 'confirmed' },
    { id: 2, doctor: 'Dr. Akhila', doctorId: 4, patient: 'Ragavi S.', date: 'Mar 22, 2026', time: '2:30 PM', reason: 'Follow-up', status: 'pending' }
];
let nextAptId = 3;

const doctors = [
    { id: 1, name: 'Dr. Madhumitha', specialty: 'cardiology', experience: '15+ years', rating: 4.9, patients: 500, color: '#003b9a', available: true },
    { id: 2, name: 'Dr. Dhayakaran', specialty: 'neurology', experience: '12+ years', rating: 4.8, patients: 450, color: '#8f0d9d', available: true },
    { id: 3, name: 'Dr. Harshad Sai', specialty: 'pediatrics', experience: '10+ years', rating: 4.7, patients: 380, color: '#b89200', available: false },
    { id: 4, name: 'Dr. Akhila', specialty: 'cardiology', experience: '18+ years', rating: 4.9, patients: 600, color: '#067a4f', available: true },
    { id: 5, name: 'Dr. Sandhiya', specialty: 'neurology', experience: '8+ years', rating: 4.6, patients: 320, color: '#a31741', available: true },
    { id: 6, name: 'Dr. Harini', specialty: 'pediatrics', experience: '20+ years', rating: 5.0, patients: 550, color: '#1cc4c4', available: false }
];

/* =========================================
   INIT
========================================= */
window.onload = function () {
    renderDoctors();
    setupModals();
    setupForms();
    setupFilters();
    setupSmoothScroll();
    setupBookingModal();
    setMinDate();
};

function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    const d = document.getElementById('aptDate');
    if (d) d.setAttribute('min', today);
}

/* =========================================
   RENDER DOCTORS
========================================= */
function renderDoctors(filter) {
    filter = filter || 'all';
    const grid = document.getElementById('doctorsGrid');
    if (!grid) return;
    const filtered = filter === 'all' ? doctors : doctors.filter(d => d.specialty === filter);

    grid.innerHTML = filtered.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-image" style="background:linear-gradient(135deg,${doctor.color},${doctor.color}99)">
                ${doctor.name.charAt(0)}
            </div>
            <div class="doctor-info">
                <h3>${doctor.name}</h3>
                <span class="specialty-tag">${capitalize(doctor.specialty)}</span>
                <div class="doctor-meta">
                    <span><i class="fas fa-briefcase"></i> ${doctor.experience}</span>
                    <span><i class="fas fa-circle" style="color:${doctor.available ? 'var(--secondary)' : '#ff6b7a'};font-size:0.5rem"></i> ${doctor.available ? 'Available' : 'Busy'}</span>
                </div>
                <div class="doctor-stats">
                    <div class="stat"><span class="stat-value">${doctor.rating}</span><span class="stat-label">Rating</span></div>
                    <div class="stat"><span class="stat-value">${doctor.patients}</span><span class="stat-label">Patients</span></div>
                </div>
                <div class="doctor-actions">
                    <button class="btn-view" onclick="viewDoctor(${doctor.id})"><i class="fas fa-eye"></i> View</button>
                    <button class="btn-book" onclick="bookDoctor(${doctor.id})"><i class="fas fa-calendar-plus"></i> Book</button>
                </div>
            </div>
        </div>
    `).join('');
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function viewDoctor(id) {
    const d = doctors.find(x => x.id === id);
    if (!d) return;
    showToast(`Viewing profile: ${d.name} — ${capitalize(d.specialty)}, ${d.experience}`, 'success');
}

/* =========================================
   FILTERS
========================================= */
function setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.onclick = function () {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderDoctors(this.dataset.filter);
        };
    });
}

/* =========================================
   MODALS
========================================= */
function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
}
function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
}

function setupModals() {
    document.getElementById('btnLogin').onclick = () => openModal('loginModal');
    document.getElementById('btnRegister').onclick = () => openModal('registerModal');
    document.getElementById('btnBookNow').onclick = () => {
        if (currentUser) {
            openModal('bookingModal');
        } else {
            openModal('registerModal');
        }
    };
    document.getElementById('closeLogin').onclick = () => closeModal('loginModal');
    document.getElementById('closeRegister').onclick = () => closeModal('registerModal');
    document.getElementById('closeBooking').onclick = () => closeModal('bookingModal');
    document.getElementById('closeDraw').onclick = () => closeModal('drawModal');

    document.getElementById('switchToRegister').onclick = (e) => {
        e.preventDefault(); closeModal('loginModal'); openModal('registerModal');
    };
    document.getElementById('switchToLogin').onclick = (e) => {
        e.preventDefault(); closeModal('registerModal'); openModal('loginModal');
    };

    // Close on backdrop click
    ['loginModal', 'registerModal', 'bookingModal', 'drawModal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', function (e) {
                if (e.target === this) closeModal(id);
            });
        }
    });

    // Role tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.onclick = function () {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        };
    });
}

/* =========================================
   FORMS
========================================= */
function setupForms() {
    document.getElementById('loginForm').onsubmit = function (e) {
        e.preventDefault();
        const activeTab = document.querySelector('.tab.active');
        handleLogin(activeTab ? activeTab.dataset.role : 'patient');
    };

    document.getElementById('registerForm').onsubmit = function (e) {
        e.preventDefault();
        const name = this.querySelector('input[type="text"]').value.trim();
        if (!name) { showToast('Please enter your full name', 'error'); return; }
        closeModal('registerModal');
        showToast('Registration successful! Please login.', 'success');
        setTimeout(() => openModal('loginModal'), 400);
    };

    document.getElementById('contactForm').onsubmit = function (e) {
        e.preventDefault();
        showToast("Message sent! We'll reply within 24 hours.", 'success');
        this.reset();
    };
}

/* =========================================
   AUTH
========================================= */
function handleLogin(role) {
    const nameMap = { patient: 'Ragavi S.', doctor: 'Dr. Smith', admin: 'Admin User' };
    currentUser = { name: nameMap[role] || 'User', role };
    closeModal('loginModal');
    showToast(`Welcome back, ${currentUser.name}!`, 'success');
    setTimeout(() => showDashboard(role), 300);
}

/* =========================================
   BOOKING
========================================= */
const TIME_SLOTS = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'
];

function setupBookingModal() {
    const slotsContainer = document.getElementById('timeSlots');
    if (!slotsContainer) return;

    slotsContainer.innerHTML = TIME_SLOTS.map(t =>
        `<div class="time-slot" data-time="${t}">${t}</div>`
    ).join('');

    slotsContainer.querySelectorAll('.time-slot').forEach(slot => {
        slot.onclick = function () {
            slotsContainer.querySelectorAll('.time-slot').forEach(s => s.classList.remove('active'));
            this.classList.add('active');
            selectedSlot = this.dataset.time;
        };
    });

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.onsubmit = function (e) {
            e.preventDefault();
            if (!selectedSlot) { showToast('Please select a time slot', 'error'); return; }
            const dateInput = document.getElementById('aptDate');
            const date = dateInput ? dateInput.value : '';
            if (!date) { showToast('Please select a date', 'error'); return; }
            const reason = document.getElementById('visitReason') ? document.getElementById('visitReason').value : 'Consultation';
            const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            const newApt = {
                id: nextAptId++,
                doctor: selectedDoctor ? selectedDoctor.name : 'Doctor',
                doctorId: selectedDoctor ? selectedDoctor.id : 0,
                patient: currentUser ? currentUser.name : 'Guest',
                date: formattedDate,
                time: selectedSlot,
                reason,
                status: 'pending'
            };
            appointments.push(newApt);

            closeModal('bookingModal');
            showToast(`Appointment booked with ${newApt.doctor} on ${formattedDate} at ${selectedSlot}!`, 'success');

            // Reset
            selectedSlot = null;
            if (slotsContainer) slotsContainer.querySelectorAll('.time-slot').forEach(s => s.classList.remove('active'));
            this.reset();
            setMinDate();
        };
    }
}

function bookDoctor(id) {
    const doctor = doctors.find(d => d.id === id);
    if (!doctor) return;
    if (!currentUser) {
        showToast('Please login to book an appointment', 'error');
        openModal('loginModal');
        return;
    }
    selectedDoctor = doctor;
    const infoEl = document.getElementById('bookingDoctorInfo');
    if (infoEl) {
        infoEl.innerHTML = `
            <div class="doctor-mini-img" style="background:${doctor.color}">${doctor.name.charAt(0)}</div>
            <div class="doctor-mini-info">
                <h4>${doctor.name}</h4>
                <p>${capitalize(doctor.specialty)} · ${doctor.experience} · ⭐ ${doctor.rating}</p>
            </div>
        `;
    }
    // Reset slot selection
    selectedSlot = null;
    document.querySelectorAll('#timeSlots .time-slot').forEach(s => s.classList.remove('active'));
    // Reset date
    const aptDate = document.getElementById('aptDate');
    if (aptDate) aptDate.value = '';
    setMinDate();

    openModal('bookingModal');
}

/* =========================================
   DRAWING CANVAS — FULLY FUNCTIONAL
========================================= */
let drawCtx = null;
let isDrawing = false;
let lastX = 0, lastY = 0;
let currentTool = 'pen';
let currentColor = '#222222';
let currentSize = 4;
let drawHistory = [];
let drawSnapshot = null;
let startX = 0, startY = 0;
let activeCanvasEl = null;

function initDrawingCanvas(canvasId) {
    const canvas = document.getElementById(canvasId || 'drawingCanvas');
    if (!canvas) return;

    // Avoid re-binding if same canvas
    if (canvas === activeCanvasEl) return;
    activeCanvasEl = canvas;

    drawCtx = canvas.getContext('2d');
    drawHistory = [];
    isDrawing = false;

    // Remove old listeners by cloning (clean approach)
    const newCanvas = canvas.cloneNode(true);
    canvas.parentNode.replaceChild(newCanvas, canvas);
    activeCanvasEl = newCanvas;
    drawCtx = newCanvas.getContext('2d');

    // Mouse events
    newCanvas.addEventListener('mousedown', onDrawStart);
    newCanvas.addEventListener('mousemove', onDrawMove);
    newCanvas.addEventListener('mouseup', onDrawEnd);
    newCanvas.addEventListener('mouseleave', onDrawEnd);

    // Touch events
    newCanvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = newCanvas.getBoundingClientRect();
        const scaleX = newCanvas.width / rect.width;
        const scaleY = newCanvas.height / rect.height;
        onDrawStart({ offsetX: (touch.clientX - rect.left) * scaleX, offsetY: (touch.clientY - rect.top) * scaleY });
    }, { passive: false });

    newCanvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = newCanvas.getBoundingClientRect();
        const scaleX = newCanvas.width / rect.width;
        const scaleY = newCanvas.height / rect.height;
        onDrawMove({ offsetX: (touch.clientX - rect.left) * scaleX, offsetY: (touch.clientY - rect.top) * scaleY });
    }, { passive: false });

    newCanvas.addEventListener('touchend', onDrawEnd);

    // Wire up tools
    wireDrawingTools(newCanvas);
}

function getCanvasCoords(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: e.offsetX * scaleX,
        y: e.offsetY * scaleY
    };
}

function onDrawStart(e) {
    isDrawing = true;
    const canvas = activeCanvasEl;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    startX = e.offsetX * scaleX;
    startY = e.offsetY * scaleY;
    lastX = startX;
    lastY = startY;
    drawSnapshot = drawCtx.getImageData(0, 0, canvas.width, canvas.height);

    if (currentTool === 'pen' || currentTool === 'eraser') {
        drawCtx.beginPath();
        drawCtx.moveTo(lastX, lastY);
    }
}

function onDrawMove(e) {
    if (!isDrawing || !drawCtx) return;
    const canvas = activeCanvasEl;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = e.offsetX * scaleX;
    const y = e.offsetY * scaleY;

    drawCtx.lineWidth = currentSize;
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';

    if (currentTool === 'pen') {
        drawCtx.strokeStyle = currentColor;
        drawCtx.globalCompositeOperation = 'source-over';
        drawCtx.lineTo(x, y);
        drawCtx.stroke();
        lastX = x;
        lastY = y;
    } else if (currentTool === 'eraser') {
        drawCtx.globalCompositeOperation = 'destination-out';
        drawCtx.lineWidth = currentSize * 3;
        drawCtx.lineTo(x, y);
        drawCtx.stroke();
        lastX = x;
        lastY = y;
    } else {
        // Shape tools — redraw snapshot then draw shape
        drawCtx.putImageData(drawSnapshot, 0, 0);
        drawCtx.globalCompositeOperation = 'source-over';
        drawCtx.strokeStyle = currentColor;
        drawCtx.lineWidth = currentSize;
        drawCtx.beginPath();

        if (currentTool === 'line') {
            drawCtx.moveTo(startX, startY);
            drawCtx.lineTo(x, y);
            drawCtx.stroke();
        } else if (currentTool === 'rect') {
            drawCtx.strokeRect(startX, startY, x - startX, y - startY);
        } else if (currentTool === 'circle') {
            const rx = Math.abs(x - startX) / 2;
            const ry = Math.abs(y - startY) / 2;
            const cx = startX + (x - startX) / 2;
            const cy = startY + (y - startY) / 2;
            drawCtx.ellipse(cx, cy, rx || 1, ry || 1, 0, 0, Math.PI * 2);
            drawCtx.stroke();
        }
    }
}

function onDrawEnd() {
    if (!isDrawing || !drawCtx) return;
    isDrawing = false;
    drawCtx.globalCompositeOperation = 'source-over';
    const canvas = activeCanvasEl;
    if (canvas) {
        const snap = drawCtx.getImageData(0, 0, canvas.width, canvas.height);
        drawHistory.push(snap);
        if (drawHistory.length > 30) drawHistory.shift();
    }
}

function wireDrawingTools(canvas) {
    // Tool buttons
    ['Pen', 'Eraser', 'Line', 'Rect', 'Circle'].forEach(name => {
        const btn = document.getElementById('tool' + name);
        if (!btn) return;
        btn.onclick = function () {
            document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentTool = name.toLowerCase();
            if (canvas) canvas.style.cursor = name === 'Eraser' ? 'cell' : 'crosshair';
        };
    });

    // Color dots
    document.querySelectorAll('.color-dot').forEach(dot => {
        dot.onclick = function () {
            document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
            this.classList.add('active');
            currentColor = this.dataset.color;
        };
    });

    // Brush size
    const sizeSlider = document.getElementById('brushSize');
    const sizeLabel = document.getElementById('sizeLabel');
    if (sizeSlider) {
        sizeSlider.value = currentSize;
        sizeSlider.oninput = function () {
            currentSize = parseInt(this.value);
            if (sizeLabel) sizeLabel.textContent = currentSize + 'px';
        };
    }

    // Clear
    const clearBtn = document.getElementById('clearCanvas');
    if (clearBtn) {
        clearBtn.onclick = function () {
            if (!drawCtx || !canvas) return;
            drawCtx.clearRect(0, 0, canvas.width, canvas.height);
            drawHistory = [];
            showToast('Canvas cleared', 'success');
        };
    }

    // Undo
    const undoBtn = document.getElementById('undoCanvas');
    if (undoBtn) {
        undoBtn.onclick = function () {
            if (!drawCtx || !canvas) return;
            if (drawHistory.length === 0) {
                showToast('Nothing to undo', 'error');
                return;
            }
            drawHistory.pop();
            drawCtx.clearRect(0, 0, canvas.width, canvas.height);
            if (drawHistory.length > 0) {
                drawCtx.putImageData(drawHistory[drawHistory.length - 1], 0, 0);
            }
        };
    }

    // Save
    const saveBtn = document.getElementById('saveCanvas');
    if (saveBtn) {
        saveBtn.onclick = function () {
            if (!canvas) return;
            const link = document.createElement('a');
            link.download = 'medical-sketch.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('Sketch saved as PNG!', 'success');
        };
    }
}

function openDrawingPad() {
    openModal('drawModal');
    // Init after modal is shown
    setTimeout(() => initDrawingCanvas('drawingCanvas'), 50);
}

/* =========================================
   DASHBOARD
========================================= */
function showDashboard(role) {
    document.getElementById('mainNavbar').style.display = 'none';
    document.querySelectorAll('.hero, .section, .services-section, .footer').forEach(el => {
        el.style.display = 'none';
    });
    const dash = document.getElementById('dashboard');
    dash.style.display = 'grid';

    // Sidebar user info
    document.getElementById('sidebarUser').innerHTML = `
        <div class="user-avatar">${currentUser.name.charAt(0)}</div>
        <div class="user-details">
            <span class="u-name">${currentUser.name}</span>
            <span class="u-role">${role}</span>
        </div>
    `;

    const menuMap = {
        patient: [
            { icon: 'home', text: 'Overview', section: 'overview' },
            { icon: 'calendar-plus', text: 'Book Appointment', section: 'book' },
            { icon: 'calendar-check', text: 'My Appointments', section: 'appointments' },
            { icon: 'user-md', text: 'Find Doctors', section: 'findDoctors' },
            { icon: 'pencil-alt', text: 'Sketch Pad', section: 'sketchpad' },
            { icon: 'user', text: 'My Profile', section: 'profile' }
        ],
        doctor: [
            { icon: 'home', text: 'Overview', section: 'overview' },
            { icon: 'calendar-alt', text: 'Appointments', section: 'appointments' },
            { icon: 'users', text: 'My Patients', section: 'patients' },
            { icon: 'clock', text: 'My Schedule', section: 'schedule' },
            { icon: 'pencil-alt', text: 'Sketch Pad', section: 'sketchpad' },
            { icon: 'user', text: 'My Profile', section: 'profile' }
        ],
        admin: [
            { icon: 'home', text: 'Overview', section: 'overview' },
            { icon: 'user-md', text: 'Manage Doctors', section: 'manageDoctors' },
            { icon: 'users', text: 'Manage Patients', section: 'managePatients' },
            { icon: 'calendar-alt', text: 'All Appointments', section: 'appointments' },
            { icon: 'chart-line', text: 'Analytics', section: 'analytics' },
            { icon: 'pencil-alt', text: 'Sketch Pad', section: 'sketchpad' }
        ]
    };

    const menus = menuMap[role] || menuMap.patient;
    const nav = document.getElementById('sidebarNav');
    nav.innerHTML = menus.map(m =>
        `<a href="#" data-section="${m.section}"><i class="fas fa-${m.icon}"></i><span>${m.text}</span></a>`
    ).join('');

    nav.querySelectorAll('a').forEach(a => {
        a.onclick = function (e) {
            e.preventDefault();
            nav.querySelectorAll('a').forEach(x => x.classList.remove('active'));
            this.classList.add('active');
            loadSection(this.dataset.section, role);
        };
    });

    nav.querySelector('a').classList.add('active');
    loadSection('overview', role);

    document.getElementById('btnLogout').onclick = handleLogout;
}

function loadSection(section, role) {
    document.getElementById('dashboardTitle').textContent = getTitleFor(section);
    const content = document.getElementById('dashboardContent');

    const builders = {
        overview: () => buildOverview(role),
        book: () => buildBooking(),
        appointments: () => buildAppointments(role),
        findDoctors: () => buildFindDoctors(),
        sketchpad: () => buildSketchPad(),
        profile: () => buildProfile(),
        patients: () => buildPatients(),
        schedule: () => buildSchedule(),
        manageDoctors: () => buildManageDoctors(),
        managePatients: () => buildManagePatients(),
        analytics: () => buildAnalytics()
    };

    content.innerHTML = (builders[section] || (() =>
        `<div class="db-card"><h3>${getTitleFor(section)}</h3><p style="color:var(--gray)">Section coming soon...</p></div>`
    ))();

    // Post-render hooks
    if (section === 'sketchpad') {
        setTimeout(() => initDrawingCanvas('drawingCanvas'), 50);
    }
    if (section === 'book') {
        setupBookingModal();
        setMinDate();
    }
}

function getTitleFor(s) {
    const map = {
        overview: 'Dashboard Overview', book: 'Book Appointment', appointments: 'Appointments',
        findDoctors: 'Find Doctors', sketchpad: 'Medical Sketch Pad', profile: 'My Profile',
        patients: 'My Patients', schedule: 'My Schedule', manageDoctors: 'Manage Doctors',
        managePatients: 'Manage Patients', analytics: 'Analytics'
    };
    return map[s] || capitalize(s);
}

/* ===== OVERVIEW ===== */
function buildOverview(role) {
    const statsMap = {
        patient: [
            { icon: 'calendar-check', label: 'Upcoming', value: '2', change: '+1 this week' },
            { icon: 'user-md', label: 'Doctors Seen', value: '3', change: 'All-time' },
            { icon: 'file-medical', label: 'Prescriptions', value: '8', change: 'Active: 2' }
        ],
        doctor: [
            { icon: 'calendar-alt', label: "Today's Apts", value: '12', change: '+3 vs yesterday' },
            { icon: 'users', label: 'Total Patients', value: '247', change: '+12 this month' },
            { icon: 'star', label: 'Avg Rating', value: '4.8', change: 'Based on 150 reviews' }
        ],
        admin: [
            { icon: 'user-md', label: 'Total Doctors', value: '150', change: '+5 this month' },
            { icon: 'users', label: 'Total Patients', value: '5,247', change: '+123 this week' },
            { icon: 'calendar-alt', label: 'Total Apts', value: '1,834', change: '+89 today' }
        ]
    };
    const stats = statsMap[role] || statsMap.patient;
    const myApts = appointments
        .filter(a => role === 'admin' ? true : role === 'patient' ? a.patient === currentUser.name : true)
        .slice(0, 3);

    return `
        <div class="stats-grid">
            ${stats.map(s => `
                <div class="stat-card">
                    <div class="stat-icon"><i class="fas fa-${s.icon}"></i></div>
                    <h3>${s.value}</h3>
                    <p>${s.label}</p>
                    <div class="stat-change"><i class="fas fa-arrow-up"></i> ${s.change}</div>
                </div>
            `).join('')}
        </div>
        <div class="grid-2">
            <div class="db-card">
                <div class="db-card-header">
                    <h3>Recent Appointments</h3>
                    <a href="#" style="font-size:0.83rem;color:var(--primary);text-decoration:none" onclick="event.preventDefault();loadSection('appointments','${role}')">View all →</a>
                </div>
                ${myApts.length ? myApts.map(a => `
                    <div class="apt-item">
                        <div class="apt-avatar" style="background:${doctors.find(d => d.id === a.doctorId)?.color || 'var(--primary)'}">${a.doctor.charAt(0)}</div>
                        <div class="apt-info">
                            <h4>${a.doctor}</h4>
                            <p>${a.date} · ${a.time} · ${a.reason}</p>
                        </div>
                        <span class="status-badge status-${a.status}">${capitalize(a.status)}</span>
                    </div>
                `).join('') : '<p style="color:var(--gray);text-align:center;padding:1.5rem">No appointments yet</p>'}
            </div>
            <div class="db-card">
                <div class="db-card-header"><h3>Weekly Activity</h3></div>
                <div class="chart-bars">
                    ${[60, 40, 80, 55, 90, 70, 45].map(h => `<div class="chart-bar" style="height:${h}%"></div>`).join('')}
                </div>
                <div class="chart-labels">
                    ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}
                </div>
            </div>
        </div>
        <div class="db-card">
            <div class="db-card-header"><h3>Welcome, ${currentUser.name}!</h3></div>
            <p style="color:var(--gray);line-height:1.7">Your health dashboard is ready. Use the sidebar to navigate between sections. Need help? Contact <a href="mailto:support@gsrhealthcare.com" style="color:var(--primary)">support@gsrhealthcare.com</a></p>
        </div>
    `;
}

/* ===== APPOINTMENTS ===== */
function buildAppointments(role) {
    const list = role === 'patient'
        ? appointments.filter(a => a.patient === currentUser.name)
        : appointments;

    return `
        <div class="db-card">
            <div class="db-card-header">
                <h3>${role === 'patient' ? 'My Appointments' : 'All Appointments'}</h3>
                ${role === 'patient' ? `<button class="btn-sm btn-sm-primary" onclick="loadSection('book','${role}')"><i class="fas fa-plus"></i> New</button>` : ''}
            </div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Doctor</th>
                            ${role !== 'doctor' ? '<th>Patient</th>' : ''}
                            <th>Date</th>
                            <th>Time</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list.length ? list.map((a, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td>${a.doctor}</td>
                                ${role !== 'doctor' ? `<td>${a.patient}</td>` : ''}
                                <td>${a.date}</td>
                                <td>${a.time}</td>
                                <td>${a.reason}</td>
                                <td><span class="status-badge status-${a.status}">${capitalize(a.status)}</span></td>
                                <td>
                                    ${a.status === 'pending' ? `<button class="btn-xs btn-xs-primary" onclick="updateApt(${a.id},'confirmed','${role}')">Confirm</button>` : ''}
                                    ${a.status !== 'cancelled' ? `<button class="btn-xs btn-xs-danger" onclick="updateApt(${a.id},'cancelled','${role}')">Cancel</button>` : ''}
                                </td>
                            </tr>
                        `).join('') : ''}
                    </tbody>
                </table>
                ${!list.length ? '<p style="color:var(--gray);text-align:center;padding:2rem">No appointments found</p>' : ''}
            </div>
        </div>
    `;
}

function updateApt(id, status, role) {
    const a = appointments.find(x => x.id === id);
    if (a) {
        a.status = status;
        showToast(`Appointment ${status}!`, status === 'confirmed' ? 'success' : 'error');
        loadSection('appointments', role || currentUser.role);
    }
}

/* ===== BOOK APPOINTMENT ===== */
function buildBooking() {
    return `
        <div class="db-card">
            <div class="db-card-header"><h3>Select a Doctor to Book</h3></div>
            <div class="doctors-grid">
                ${doctors.map(d => `
                    <div class="doctor-card">
                        <div class="doctor-image" style="background:linear-gradient(135deg,${d.color},${d.color}99)">${d.name.charAt(0)}</div>
                        <div class="doctor-info">
                            <h3>${d.name}</h3>
                            <span class="specialty-tag">${capitalize(d.specialty)}</span>
                            <div class="doctor-meta">
                                <span><i class="fas fa-briefcase"></i> ${d.experience}</span>
                                <span><i class="fas fa-circle" style="color:${d.available ? 'var(--secondary)' : '#ff6b7a'};font-size:0.5rem"></i> ${d.available ? 'Available' : 'Busy'}</span>
                            </div>
                            <button class="btn-primary" style="margin-top:0.5rem" onclick="bookDoctor(${d.id})"><i class="fas fa-calendar-plus"></i> Book Appointment</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/* ===== FIND DOCTORS ===== */
function buildFindDoctors() {
    return `
        <div class="db-card">
            <div class="db-card-header"><h3>All Doctors</h3></div>
            <div class="doctors-grid">
                ${doctors.map(d => `
                    <div class="doctor-card">
                        <div class="doctor-image" style="background:linear-gradient(135deg,${d.color},${d.color}99)">${d.name.charAt(0)}</div>
                        <div class="doctor-info">
                            <h3>${d.name}</h3>
                            <span class="specialty-tag">${capitalize(d.specialty)}</span>
                            <p style="color:var(--gray);font-size:0.83rem;margin:0.5rem 0">${d.experience} · ${d.patients} patients</p>
                            <div class="doctor-actions">
                                <button class="btn-view" onclick="showToast('Profile: ${d.name}','success')"><i class="fas fa-eye"></i> Profile</button>
                                <button class="btn-book" onclick="bookDoctor(${d.id})"><i class="fas fa-calendar-plus"></i> Book</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/* ===== SKETCH PAD (DASHBOARD EMBED) ===== */
function buildSketchPad() {
    return `
        <div class="db-card">
            <div class="db-card-header">
                <h3>Medical Sketch Pad</h3>
                <span style="font-size:0.83rem;color:var(--gray)">Draw symptoms, body maps, or diagrams</span>
            </div>
            <div class="canvas-toolbar">
                <div style="display:flex;gap:0.4rem">
                    <button class="tool-btn active" id="toolPen" title="Pen"><i class="fas fa-pen"></i></button>
                    <button class="tool-btn" id="toolEraser" title="Eraser"><i class="fas fa-eraser"></i></button>
                    <button class="tool-btn" id="toolLine" title="Line"><i class="fas fa-minus"></i></button>
                    <button class="tool-btn" id="toolRect" title="Rectangle"><i class="fas fa-square"></i></button>
                    <button class="tool-btn" id="toolCircle" title="Circle"><i class="fas fa-circle"></i></button>
                </div>
                <div style="width:1px;height:28px;background:var(--border)"></div>
                <div class="color-options" id="colorOptions">
                    <div class="color-dot active" style="background:#222" data-color="#222222" title="Black"></div>
                    <div class="color-dot" style="background:#1a6cf5" data-color="#1a6cf5" title="Blue"></div>
                    <div class="color-dot" style="background:#e63946" data-color="#e63946" title="Red"></div>
                    <div class="color-dot" style="background:#2a9d8f" data-color="#2a9d8f" title="Teal"></div>
                    <div class="color-dot" style="background:#f4a261" data-color="#f4a261" title="Orange"></div>
                </div>
                <div style="width:1px;height:28px;background:var(--border)"></div>
                <input type="range" class="size-slider" id="brushSize" min="1" max="30" value="4">
                <span style="font-size:0.78rem;color:var(--gray)" id="sizeLabel">4px</span>
            </div>
            <canvas id="drawingCanvas" width="900" height="480" style="width:100%;height:480px;border-radius:var(--radius-sm);background:white;cursor:crosshair;display:block;touch-action:none;"></canvas>
            <div class="canvas-actions">
                <button class="btn-sm btn-sm-danger" id="clearCanvas"><i class="fas fa-trash"></i> Clear</button>
                <button class="btn-sm btn-sm-outline" id="undoCanvas"><i class="fas fa-undo"></i> Undo</button>
                <button class="btn-sm btn-sm-primary" id="saveCanvas"><i class="fas fa-download"></i> Save Image</button>
            </div>
        </div>
    `;
}

/* ===== PROFILE ===== */
function buildProfile() {
    return `
        <div style="max-width:600px">
            <div class="profile-card">
                <div class="profile-avatar">${currentUser.name.charAt(0)}</div>
                <h3>${currentUser.name}</h3>
                <div class="role">${currentUser.role}</div>
                <p style="color:var(--gray);font-size:0.9rem">Member since January 2024</p>
            </div>
            <div class="db-card">
                <div class="db-card-header">
                    <h3>Personal Information</h3>
                    <button class="btn-xs btn-xs-primary" onclick="showToast('Edit mode enabled','success')"><i class="fas fa-edit"></i> Edit</button>
                </div>
                <div class="info-grid">
                    ${[
        ['Full Name', currentUser.name],
        ['Email', 'user@example.com'],
        ['Phone', '+91 99999 88888'],
        ['Blood Group', 'O+'],
        ['Date of Birth', 'Jan 15, 1990'],
        ['Address', 'Chennai, Tamil Nadu']
    ].map(([k, v]) => `
                        <div class="info-item">
                            <p>${k}</p>
                            <p>${v}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

/* ===== PATIENTS ===== */
function buildPatients() {
    const pts = [
        { name: 'Ragavi S.', date: 'Mar 10, 2026', condition: 'Hypertension', status: 'stable' },
        { name: 'Karthik M.', date: 'Mar 11, 2026', condition: 'Migraine', status: 'followup' },
        { name: 'Priya R.', date: 'Mar 12, 2026', condition: 'Fever', status: 'stable' },
        { name: 'Anand K.', date: 'Mar 13, 2026', condition: 'Diabetes', status: 'followup' },
        { name: 'Meena L.', date: 'Mar 14, 2026', condition: 'Asthma', status: 'stable' }
    ];
    return `
        <div class="db-card">
            <div class="db-card-header"><h3>My Patients</h3></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>#</th><th>Name</th><th>Last Visit</th><th>Condition</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${pts.map((p, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${p.name}</strong></td>
                                <td>${p.date}</td>
                                <td>${p.condition}</td>
                                <td><span class="status-badge ${p.status === 'stable' ? 'status-confirmed' : 'status-pending'}">${p.status === 'stable' ? 'Stable' : 'Follow-up'}</span></td>
                                <td><button class="btn-xs btn-xs-primary" onclick="showToast('Viewing ${p.name}','success')">View</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ===== SCHEDULE ===== */
function buildSchedule() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const slots = [
        ['busy', 'free', 'free'],
        ['free', 'busy', 'free'],
        ['busy', 'busy', 'free'],
        ['free', 'free', 'busy'],
        ['busy', 'free', 'free'],
        ['off', 'off', 'off'],
        ['off', 'off', 'off']
    ];
    const slotLabels = { busy: 'Booked', free: 'Free', off: 'Off' };
    return `
        <div class="db-card">
            <div class="db-card-header"><h3>Weekly Schedule</h3></div>
            <div class="schedule-grid">
                ${days.map((d, i) => `
                    <div class="schedule-day">
                        <div class="day-label">${d}</div>
                        ${slots[i].map(s => `<div class="schedule-slot slot-${s}">${slotLabels[s]}</div>`).join('')}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/* ===== MANAGE DOCTORS (ADMIN) ===== */
function buildManageDoctors() {
    return `
        <div class="db-card">
            <div class="db-card-header">
                <h3>All Doctors</h3>
                <button class="btn-sm btn-sm-primary" onclick="showToast('Add doctor coming soon','success')"><i class="fas fa-plus"></i> Add Doctor</button>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>#</th><th>Name</th><th>Specialty</th><th>Experience</th><th>Rating</th><th>Patients</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${doctors.map((d, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${d.name}</strong></td>
                                <td>${capitalize(d.specialty)}</td>
                                <td>${d.experience}</td>
                                <td>⭐ ${d.rating}</td>
                                <td>${d.patients}</td>
                                <td><span class="status-badge ${d.available ? 'status-confirmed' : 'status-pending'}">${d.available ? 'Available' : 'Busy'}</span></td>
                                <td>
                                    <button class="btn-xs btn-xs-primary" onclick="showToast('Edit: ${d.name}','success')">Edit</button>
                                    <button class="btn-xs btn-xs-danger" onclick="showToast('${d.name} removed','error')">Remove</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ===== MANAGE PATIENTS (ADMIN) ===== */
function buildManagePatients() {
    const pts = [
        { name: 'Ragavi S.', email: 'ragavi@mail.com', phone: '99001 12345', apts: 2, joined: 'Jan 2024' },
        { name: 'Karthik M.', email: 'karthik@mail.com', phone: '88002 23456', apts: 1, joined: 'Feb 2024' },
        { name: 'Priya R.', email: 'priya@mail.com', phone: '77003 34567', apts: 4, joined: 'Mar 2024' },
        { name: 'Anand K.', email: 'anand@mail.com', phone: '66004 45678', apts: 3, joined: 'Jan 2024' }
    ];
    return `
        <div class="db-card">
            <div class="db-card-header"><h3>All Patients</h3></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Appointments</th><th>Joined</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${pts.map((p, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td><strong>${p.name}</strong></td>
                                <td>${p.email}</td>
                                <td>${p.phone}</td>
                                <td>${p.apts}</td>
                                <td>${p.joined}</td>
                                <td><button class="btn-xs btn-xs-primary" onclick="showToast('Viewing ${p.name}','success')">View</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ===== ANALYTICS (ADMIN) ===== */
function buildAnalytics() {
    const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const vals = [42, 58, 73, 65, 88, 94];
    return `
        <div class="stats-grid">
            ${[
        ['chart-line', 'Monthly Revenue', '₹4.2L', '+18%'],
        ['calendar-alt', 'Total Appointments', '1,834', '+12%'],
        ['users', 'New Patients', '247', '+9%'],
        ['star', 'Avg Rating', '4.8', '+0.2']
    ].map(([icon, label, val, ch]) => `
                <div class="stat-card">
                    <div class="stat-icon"><i class="fas fa-${icon}"></i></div>
                    <h3>${val}</h3>
                    <p>${label}</p>
                    <div class="stat-change"><i class="fas fa-arrow-up"></i> ${ch} this month</div>
                </div>
            `).join('')}
        </div>
        <div class="grid-2">
            <div class="db-card">
                <div class="db-card-header"><h3>Appointments (6 months)</h3></div>
                <div class="chart-bars">
                    ${vals.map(v => `<div class="chart-bar" style="height:${v}%"></div>`).join('')}
                </div>
                <div class="chart-labels">${months.map(m => `<span>${m}</span>`).join('')}</div>
            </div>
            <div class="db-card">
                <div class="db-card-header"><h3>Specialty Distribution</h3></div>
                ${[
        ['Cardiology', 40, 'var(--primary)'],
        ['Neurology', 30, 'var(--secondary)'],
        ['Pediatrics', 30, 'var(--accent)']
    ].map(([s, p, c]) => `
                    <div style="margin-bottom:1.2rem">
                        <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:0.4rem">
                            <span>${s}</span><span style="color:var(--gray)">${p}%</span>
                        </div>
                        <div style="height:8px;background:var(--dark);border-radius:4px">
                            <div style="height:100%;width:${p}%;background:${c};border-radius:4px;transition:width 1s ease"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/* ===== LOGOUT ===== */
function handleLogout() {
    currentUser = null;
    selectedDoctor = null;
    selectedSlot = null;
    drawHistory = [];
    activeCanvasEl = null;
    drawCtx = null;

    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('mainNavbar').style.display = 'block';
    document.querySelectorAll('.hero, .section, .services-section, .footer').forEach(el => {
        el.style.display = '';
    });
    document.querySelector('.hero').style.display = 'flex';
    document.querySelector('.footer').style.display = 'block';
    showToast('Logged out successfully', 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================
   TOAST
========================================= */
function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'success'}`;
    toast.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(30px)';
        setTimeout(() => { if (container.contains(toast)) container.removeChild(toast); }, 400);
    }, 3500);
}

/* =========================================
   SMOOTH SCROLL
========================================= */
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}