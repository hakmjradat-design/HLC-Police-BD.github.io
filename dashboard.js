// التحقق من تسجيل الدخول
window.addEventListener('DOMContentLoaded', function () {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const investigatorCode = sessionStorage.getItem('investigatorCode');
    const userRole = sessionStorage.getItem('userRole') || 'admin';

    if (!isLoggedIn || !investigatorCode) {
        window.location.href = 'index.html';
        return;
    }

    // عرض كود المحقق في الهيدر والسايدبار
    document.getElementById('userCode').textContent = investigatorCode;
    const sidebarCode = document.getElementById('sidebarUserCode');
    if (sidebarCode) {
        sidebarCode.textContent = investigatorCode;
    }

    // إخفاء أزرار الإضافة والتعديل والحذف للمستخدم المشاهد
    if (userRole === 'viewer') {
        applyViewerMode();
    }

    // تحميل البيانات من localStorage
    loadData();

    // Set default active section
    showSection('investigators');
});

// تطبيق وضع المشاهدة فقط
function applyViewerMode() {
    // إخفاء جميع أزرار الإضافة
    const addButtons = document.querySelectorAll('.add-btn');
    addButtons.forEach(btn => {
        btn.style.display = 'none';
    });

    // إضافة رسالة تنبيه
    const headers = document.querySelectorAll('.content-header h1');
    headers.forEach(header => {
        const badge = document.createElement('span');
        badge.style.cssText = 'font-size: 0.7rem; color: #FFA500; margin-right: 10px; padding: 5px 10px; background: rgba(255, 165, 0, 0.2); border-radius: 5px; border: 1px solid #FFA500;';
        badge.textContent = '👁️ وضع المشاهدة فقط';
        header.appendChild(badge);
    });

    // عرض رسالة ترحيب
    showNotification('👁️ أنت في وضع المشاهدة فقط - لا يمكنك التعديل', 'info');
}

// ==================== DATA STORAGE ====================
// Initialize default data if not exists
function initializeData() {
    if (!localStorage.getItem('investigators')) {
        const defaultInvestigators = [
            { id: 0, code: 'BD304', name: 'أحمد محمد', rank: 'محقق أول', department: 'الجرائم الكبرى', status: 'نشط' }
        ];
        localStorage.setItem('investigators', JSON.stringify(defaultInvestigators));
    }

    if (!localStorage.getItem('cases')) {
        const defaultCases = [
            { id: 0, number: '#2024-001', type: 'سرقة', date: '2024-02-10', investigator: 'BD304', status: 'قيد التحقيق' }
        ];
        localStorage.setItem('cases', JSON.stringify(defaultCases));
    }

    if (!localStorage.getItem('wanted')) {
        const defaultWanted = [
            { id: 0, name: 'محمد علي', crime: 'سرقة مسلحة', description: 'طول متوسط، شعر أسود، علامة مميزة على الوجه', danger: 'high', location: 'وسط المدينة', image: null }
        ];
        localStorage.setItem('wanted', JSON.stringify(defaultWanted));
    }
}

// Load all data
function loadData() {
    initializeData();
    loadInvestigators();
    loadCases();
    loadWanted();
    updateStatistics();
}

// ==================== STATISTICS ====================
function updateStatistics() {
    // Investigators Stats
    const investigators = JSON.parse(localStorage.getItem('investigators')) || [];
    document.getElementById('totalInvestigators').textContent = investigators.length;
    document.getElementById('activeInvestigators').textContent = investigators.filter(inv => inv.status === 'نشط').length;

    // Cases Stats
    const cases = JSON.parse(localStorage.getItem('cases')) || [];
    document.getElementById('totalCases').textContent = cases.length;
    document.getElementById('activeCases').textContent = cases.filter(c => c.status === 'قيد التحقيق').length;

    // Wanted Stats
    const wanted = JSON.parse(localStorage.getItem('wanted')) || [];
    document.getElementById('totalWanted').textContent = wanted.length;
    document.getElementById('highDangerWanted').textContent = wanted.filter(w => w.danger === 'high').length;
}

// ==================== NAVIGATION ====================
function showSection(sectionName) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));

    const selectedSection = document.getElementById(`${sectionName}-section`);
    if (selectedSection) {
        selectedSection.classList.add('active');
    }

    const selectedNav = document.querySelector(`.nav-item[onclick*="${sectionName}"]`);
    if (selectedNav) {
        selectedNav.classList.add('active');
    }
}

// ==================== MODAL FUNCTIONS ====================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Add click outside to close
    setTimeout(() => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modalId);
            }
        });
    }, 100);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Reset form with animation
    const form = document.querySelector(`#${modalId} form`);
    if (form) {
        setTimeout(() => form.reset(), 300);
    }
}

// ==================== INVESTIGATORS ====================
function loadInvestigators() {
    const investigators = JSON.parse(localStorage.getItem('investigators')) || [];
    const tbody = document.getElementById('investigators-table');
    const userRole = sessionStorage.getItem('userRole') || 'admin';
    tbody.innerHTML = '';

    investigators.forEach((inv, index) => {
        const actionButtons = userRole === 'viewer' 
            ? '' 
            : `
                <button class="action-btn edit" onclick="editInvestigator(${index})">تعديل</button>
                <button class="action-btn delete" onclick="deleteInvestigator(${index})">حذف</button>
            `;

        const row = `
            <tr>
                <td>${inv.code}</td>
                <td>${inv.name}</td>
                <td>${inv.rank}</td>
                <td>${inv.department}</td>
                <td><span class="status-badge active">${inv.status}</span></td>
                <td>${actionButtons || '<span style="color: var(--text-gray);">-</span>'}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function openAddInvestigatorModal() {
    document.getElementById('investigatorModalTitle').textContent = 'إضافة محقق';
    document.getElementById('investigatorForm').reset();
    document.getElementById('investigatorId').value = '';
    openModal('investigatorModal');
}

function editInvestigator(index) {
    const investigators = JSON.parse(localStorage.getItem('investigators'));
    const inv = investigators[index];

    document.getElementById('investigatorModalTitle').textContent = 'تعديل محقق';
    document.getElementById('investigatorId').value = index;
    document.getElementById('investigatorCode').value = inv.code;
    document.getElementById('investigatorName').value = inv.name;
    document.getElementById('investigatorRank').value = inv.rank;
    document.getElementById('investigatorDepartment').value = inv.department;
    document.getElementById('investigatorStatus').value = inv.status;

    openModal('investigatorModal');
}

function saveInvestigator(event) {
    event.preventDefault();

    const investigators = JSON.parse(localStorage.getItem('investigators')) || [];
    const index = document.getElementById('investigatorId').value;

    const investigator = {
        id: index ? parseInt(index) : investigators.length,
        code: document.getElementById('investigatorCode').value,
        name: document.getElementById('investigatorName').value,
        rank: document.getElementById('investigatorRank').value,
        department: document.getElementById('investigatorDepartment').value,
        status: document.getElementById('investigatorStatus').value
    };

    if (index !== '') {
        investigators[parseInt(index)] = investigator;
        showNotification('✅ تم تحديث المحقق بنجاح!', 'success');
    } else {
        investigators.push(investigator);
        showNotification('✅ تم إضافة المحقق بنجاح!', 'success');
    }

    localStorage.setItem('investigators', JSON.stringify(investigators));
    loadInvestigators();
    closeModal('investigatorModal');
    updateStatistics();
}

function deleteInvestigator(index) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذا المحقق؟\n\nهذا الإجراء لا يمكن التراجع عنه!')) {
        const investigators = JSON.parse(localStorage.getItem('investigators'));
        const deletedName = investigators[index].name;
        investigators.splice(index, 1);
        // إعادة ترتيب الـ IDs
        investigators.forEach((inv, i) => inv.id = i);
        localStorage.setItem('investigators', JSON.stringify(investigators));
        loadInvestigators();
        showNotification(`🗑️ تم حذف المحقق "${deletedName}" بنجاح!`, 'error');
        updateStatistics();
    }
}

// ==================== CASES ====================
function loadCases() {
    const cases = JSON.parse(localStorage.getItem('cases')) || [];
    const tbody = document.getElementById('cases-table');
    const userRole = sessionStorage.getItem('userRole') || 'admin';
    tbody.innerHTML = '';

    cases.forEach((caseItem, index) => {
        const actionButtons = userRole === 'viewer' 
            ? `<button class="action-btn view" onclick="viewCase(${index})">عرض</button>` 
            : `
                <button class="action-btn view" onclick="viewCase(${index})">عرض</button>
                <button class="action-btn edit" onclick="editCase(${index})">تعديل</button>
                <button class="action-btn delete" onclick="deleteCase(${index})">حذف</button>
            `;

        const row = `
            <tr>
                <td>${caseItem.number}</td>
                <td>${caseItem.type}</td>
                <td>${caseItem.date}</td>
                <td>${caseItem.investigator}</td>
                <td><span class="status-badge active">${caseItem.status}</span></td>
                <td>${actionButtons}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function openAddCaseModal() {
    document.getElementById('caseModalTitle').textContent = 'إضافة قضية';
    document.getElementById('caseForm').reset();
    document.getElementById('caseId').value = '';
    openModal('caseModal');
}

function editCase(index) {
    const cases = JSON.parse(localStorage.getItem('cases'));
    const caseItem = cases[index];

    document.getElementById('caseModalTitle').textContent = 'تعديل قضية';
    document.getElementById('caseId').value = index;
    document.getElementById('caseNumber').value = caseItem.number;
    document.getElementById('caseType').value = caseItem.type;
    document.getElementById('caseDate').value = caseItem.date;
    document.getElementById('caseInvestigator').value = caseItem.investigator;
    document.getElementById('caseStatus').value = caseItem.status;

    openModal('caseModal');
}

function viewCase(index) {
    const cases = JSON.parse(localStorage.getItem('cases'));
    const caseItem = cases[index];
    alert(`تفاصيل القضية:\n\nرقم القضية: ${caseItem.number}\nالنوع: ${caseItem.type}\nالتاريخ: ${caseItem.date}\nالمحقق: ${caseItem.investigator}\nالحالة: ${caseItem.status}`);
}

function deleteCase(index) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذه القضية؟\n\nهذا الإجراء لا يمكن التراجع عنه!')) {
        const cases = JSON.parse(localStorage.getItem('cases'));
        const deletedCase = cases[index].number;
        cases.splice(index, 1);
        cases.forEach((c, i) => c.id = i);
        localStorage.setItem('cases', JSON.stringify(cases));
        loadCases();
        showNotification(`🗑️ تم حذف القضية "${deletedCase}" بنجاح!`, 'error');
        updateStatistics();
    }
}

function saveCase(event) {
    event.preventDefault();

    const cases = JSON.parse(localStorage.getItem('cases')) || [];
    const index = document.getElementById('caseId').value;

    const caseItem = {
        id: index ? parseInt(index) : cases.length,
        number: document.getElementById('caseNumber').value,
        type: document.getElementById('caseType').value,
        date: document.getElementById('caseDate').value,
        investigator: document.getElementById('caseInvestigator').value,
        status: document.getElementById('caseStatus').value
    };

    if (index !== '') {
        cases[parseInt(index)] = caseItem;
        showNotification('✅ تم تحديث القضية بنجاح!', 'success');
    } else {
        cases.push(caseItem);
        showNotification('✅ تم إضافة القضية بنجاح!', 'success');
    }

    localStorage.setItem('cases', JSON.stringify(cases));
    loadCases();
    closeModal('caseModal');
    updateStatistics();
}

// ==================== WANTED ====================
let currentWantedImage = null; // متغير لحفظ الصورة الحالية

function loadWanted() {
    const wanted = JSON.parse(localStorage.getItem('wanted')) || [];
    const tbody = document.getElementById('wanted-table');
    const userRole = sessionStorage.getItem('userRole') || 'admin';
    tbody.innerHTML = '';

    wanted.forEach((person, index) => {
        const dangerClass = person.danger === 'high' ? 'high' : person.danger === 'medium' ? 'medium' : 'low';
        const dangerText = person.danger === 'high' ? 'عالي' : person.danger === 'medium' ? 'متوسط' : 'منخفض';

        // عرض الصورة أو الأيقونة الافتراضية
        const imageHtml = person.image 
            ? `<img src="${person.image}" alt="${person.name}" class="wanted-image-thumb">`
            : `<div class="avatar">👤</div>`;

        // عرض الوصف (مختصر)
        const descriptionPreview = person.description 
            ? (person.description.length > 50 
                ? person.description.substring(0, 50) + '...' 
                : person.description)
            : 'لا يوجد وصف';

        const actionButtons = userRole === 'viewer' 
            ? `<button class="action-btn view" onclick="viewWanted(${index})">عرض</button>` 
            : `
                <button class="action-btn view" onclick="viewWanted(${index})">عرض</button>
                <button class="action-btn edit" onclick="editWanted(${index})">تعديل</button>
                <button class="action-btn delete" onclick="deleteWanted(${index})">حذف</button>
            `;

        const row = `
            <tr>
                <td>${imageHtml}</td>
                <td>${person.name}</td>
                <td>${person.crime}</td>
                <td><span class="description-preview" title="${person.description || 'لا يوجد وصف'}">${descriptionPreview}</span></td>
                <td><span class="danger-level ${dangerClass}">${dangerText}</span></td>
                <td>${person.location}</td>
                <td>${actionButtons}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function openAddWantedModal() {
    document.getElementById('wantedModalTitle').textContent = 'إضافة مطلوب';
    document.getElementById('wantedForm').reset();
    document.getElementById('wantedId').value = '';
    currentWantedImage = null;
    resetImagePreview();
    openModal('wantedModal');
}

function editWanted(index) {
    const wanted = JSON.parse(localStorage.getItem('wanted'));
    const person = wanted[index];

    document.getElementById('wantedModalTitle').textContent = 'تعديل مطلوب';
    document.getElementById('wantedId').value = index;
    document.getElementById('wantedName').value = person.name;
    document.getElementById('wantedCrime').value = person.crime;
    document.getElementById('wantedDescription').value = person.description || '';
    document.getElementById('wantedDanger').value = person.danger;
    document.getElementById('wantedLocation').value = person.location;

    // عرض الصورة إذا كانت موجودة
    if (person.image) {
        currentWantedImage = person.image;
        displayImagePreview(person.image);
    } else {
        resetImagePreview();
    }

    openModal('wantedModal');
}

// معاينة الصورة قبل الرفع
function previewWantedImage(event) {
    const file = event.target.files[0];
    if (file) {
        // التحقق من نوع الملف
        if (!file.type.startsWith('image/')) {
            showNotification('⚠️ يرجى اختيار صورة فقط!', 'warning');
            return;
        }

        // التحقق من حجم الملف (أقل من 2MB)
        if (file.size > 2 * 1024 * 1024) {
            showNotification('⚠️ حجم الصورة كبير جداً! يجب أن يكون أقل من 2MB', 'warning');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            currentWantedImage = e.target.result;
            displayImagePreview(e.target.result);
            showNotification('✅ تم تحميل الصورة بنجاح!', 'success');
        };
        reader.readAsDataURL(file);
    }
}

// عرض معاينة الصورة
function displayImagePreview(imageSrc) {
    const preview = document.getElementById('wantedImagePreview');
    preview.innerHTML = `<img src="${imageSrc}" alt="Preview" class="preview-image">`;
    document.getElementById('removeImageBtn').style.display = 'inline-block';
}

// إعادة تعيين معاينة الصورة
function resetImagePreview() {
    const preview = document.getElementById('wantedImagePreview');
    preview.innerHTML = '<div class="placeholder-avatar">👤</div>';
    document.getElementById('removeImageBtn').style.display = 'none';
    document.getElementById('wantedImage').value = '';
}

// إزالة الصورة
function removeWantedImage() {
    currentWantedImage = null;
    resetImagePreview();
    showNotification('🗑️ تم إزالة الصورة', 'info');
}

// إظهار/إخفاء حقل الرابط
function toggleUrlInput() {
    const urlContainer = document.getElementById('urlInputContainer');
    if (urlContainer.style.display === 'none') {
        urlContainer.style.display = 'flex';
        document.getElementById('imageUrlInput').focus();
    } else {
        urlContainer.style.display = 'none';
        document.getElementById('imageUrlInput').value = '';
    }
}

// تحميل صورة من رابط URL
function loadImageFromUrl() {
    const urlInput = document.getElementById('imageUrlInput');
    const imageUrl = urlInput.value.trim();
    
    if (!imageUrl) {
        showNotification('⚠️ يرجى إدخال رابط الصورة!', 'warning');
        return;
    }
    
    // التحقق من صحة الرابط
    try {
        new URL(imageUrl);
    } catch (e) {
        showNotification('⚠️ الرابط غير صحيح! يرجى إدخال رابط صحيح', 'warning');
        return;
    }
    
    // التحقق من أن الرابط ينتهي بامتداد صورة
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
    const hasImageExtension = imageExtensions.some(ext => imageUrl.toLowerCase().includes(ext));
    
    if (!hasImageExtension) {
        showNotification('⚠️ الرابط لا يبدو أنه يشير إلى صورة! تأكد من الرابط', 'warning');
    }
    
    // إنشاء عنصر صورة لتحميل الصورة
    const img = new Image();
    img.crossOrigin = 'Anonymous'; // للسماح بتحميل الصور من مصادر خارجية
    
    img.onload = function() {
        // تحويل الصورة إلى Base64
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        try {
            currentWantedImage = canvas.toDataURL('image/jpeg', 0.9);
            displayImagePreview(currentWantedImage);
            showNotification('✅ تم تحميل الصورة من الرابط بنجاح!', 'success');
            
            // إخفاء حقل الرابط
            document.getElementById('urlInputContainer').style.display = 'none';
            urlInput.value = '';
        } catch (e) {
            showNotification('⚠️ لا يمكن تحميل الصورة من هذا الرابط! جرب رابط آخر أو ارفع صورة من جهازك', 'warning');
        }
    };
    
    img.onerror = function() {
        showNotification('❌ فشل تحميل الصورة! تأكد من:\n- الرابط صحيح\n- الصورة متاحة\n- لديك اتصال بالإنترنت', 'error');
    };
    
    // بدء تحميل الصورة
    showNotification('⏳ جاري تحميل الصورة...', 'info');
    img.src = imageUrl;
}

function viewWanted(index) {
    const wanted = JSON.parse(localStorage.getItem('wanted'));
    const person = wanted[index];
    const dangerText = person.danger === 'high' ? 'عالي' : person.danger === 'medium' ? 'متوسط' : 'منخفض';
    
    // إنشاء نافذة عرض مخصصة
    const imageHtml = person.image 
        ? `<img src="${person.image}" alt="${person.name}" style="max-width: 200px; border-radius: 8px; margin-bottom: 15px;">`
        : '👤';
    
    const descriptionHtml = person.description 
        ? `<p style="margin: 10px 0; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px; border-right: 3px solid var(--primary-gold);"><strong>الوصف:</strong><br>${person.description.replace(/\n/g, '<br>')}</p>`
        : '';
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2>تفاصيل المطلوب</h2>
                <button class="close-modal" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div style="padding: 30px; text-align: center;">
                ${imageHtml}
                <div style="text-align: right; margin-top: 20px;">
                    <p style="margin: 10px 0;"><strong>الاسم:</strong> ${person.name}</p>
                    <p style="margin: 10px 0;"><strong>التهمة:</strong> ${person.crime}</p>
                    ${descriptionHtml}
                    <p style="margin: 10px 0;"><strong>الخطورة:</strong> ${dangerText}</p>
                    <p style="margin: 10px 0;"><strong>آخر ظهور:</strong> ${person.location}</p>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // إغلاق عند النقر خارج النافذة
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function deleteWanted(index) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذا المطلوب؟\n\nهذا الإجراء لا يمكن التراجع عنه!')) {
        const wanted = JSON.parse(localStorage.getItem('wanted'));
        const deletedName = wanted[index].name;
        wanted.splice(index, 1);
        wanted.forEach((w, i) => w.id = i);
        localStorage.setItem('wanted', JSON.stringify(wanted));
        loadWanted();
        showNotification(`🗑️ تم حذف المطلوب "${deletedName}" بنجاح!`, 'error');
        updateStatistics();
    }
}

// ==================== NOTIFICATION SYSTEM ====================
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotif = document.querySelector('.notification-toast');
    if (existingNotif) {
        existingNotif.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification-toast ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '🗑️' : 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
        </div>
        <div class="notification-progress"></div>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => notification.classList.add('show'), 10);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

function saveWanted(event) {
    event.preventDefault();

    const wanted = JSON.parse(localStorage.getItem('wanted')) || [];
    const index = document.getElementById('wantedId').value;

    const person = {
        id: index ? parseInt(index) : wanted.length,
        name: document.getElementById('wantedName').value,
        crime: document.getElementById('wantedCrime').value,
        description: document.getElementById('wantedDescription').value || '',
        danger: document.getElementById('wantedDanger').value,
        location: document.getElementById('wantedLocation').value,
        image: currentWantedImage || null  // حفظ الصورة
    };

    if (index !== '') {
        wanted[parseInt(index)] = person;
        showNotification('✅ تم تحديث المطلوب بنجاح!', 'success');
    } else {
        wanted.push(person);
        showNotification('✅ تم إضافة المطلوب بنجاح!', 'success');
    }

    localStorage.setItem('wanted', JSON.stringify(wanted));
    loadWanted();
    closeModal('wantedModal');
    updateStatistics();
    
    // إعادة تعيين الصورة
    currentWantedImage = null;
}

// ==================== LOGOUT ====================
function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        sessionStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('investigatorCode');
        window.location.href = 'index.html';
    }
}

// ==================== SEARCH & FILTER ====================
function searchInvestigators() {
    const searchTerm = document.getElementById('searchInvestigators').value.toLowerCase();
    const investigators = JSON.parse(localStorage.getItem('investigators')) || [];
    const tbody = document.getElementById('investigators-table');
    tbody.innerHTML = '';

    const filtered = investigators.filter(inv => 
        inv.code.toLowerCase().includes(searchTerm) ||
        inv.name.toLowerCase().includes(searchTerm) ||
        inv.rank.toLowerCase().includes(searchTerm) ||
        inv.department.toLowerCase().includes(searchTerm)
    );

    filtered.forEach((inv, index) => {
        const originalIndex = investigators.findIndex(i => i.id === inv.id);
        const row = `
            <tr>
                <td>${inv.code}</td>
                <td>${inv.name}</td>
                <td>${inv.rank}</td>
                <td>${inv.department}</td>
                <td><span class="status-badge active">${inv.status}</span></td>
                <td>
                    <button class="action-btn edit" onclick="editInvestigator(${originalIndex})">تعديل</button>
                    <button class="action-btn delete" onclick="deleteInvestigator(${originalIndex})">حذف</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--text-gray);">❌ لا توجد نتائج للبحث</td></tr>';
    }
}

function searchCases() {
    const searchTerm = document.getElementById('searchCases').value.toLowerCase();
    const cases = JSON.parse(localStorage.getItem('cases')) || [];
    const tbody = document.getElementById('cases-table');
    tbody.innerHTML = '';

    const filtered = cases.filter(caseItem => 
        caseItem.number.toLowerCase().includes(searchTerm) ||
        caseItem.type.toLowerCase().includes(searchTerm) ||
        caseItem.investigator.toLowerCase().includes(searchTerm) ||
        caseItem.status.toLowerCase().includes(searchTerm)
    );

    filtered.forEach((caseItem, index) => {
        const originalIndex = cases.findIndex(c => c.id === caseItem.id);
        const row = `
            <tr>
                <td>${caseItem.number}</td>
                <td>${caseItem.type}</td>
                <td>${caseItem.date}</td>
                <td>${caseItem.investigator}</td>
                <td><span class="status-badge active">${caseItem.status}</span></td>
                <td>
                    <button class="action-btn view" onclick="viewCase(${originalIndex})">عرض</button>
                    <button class="action-btn edit" onclick="editCase(${originalIndex})">تعديل</button>
                    <button class="action-btn delete" onclick="deleteCase(${originalIndex})">حذف</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--text-gray);">❌ لا توجد نتائج للبحث</td></tr>';
    }
}

function searchWanted() {
    const searchTerm = document.getElementById('searchWanted').value.toLowerCase();
    const filterDanger = document.getElementById('filterDanger').value;
    const wanted = JSON.parse(localStorage.getItem('wanted')) || [];
    const tbody = document.getElementById('wanted-table');
    const userRole = sessionStorage.getItem('userRole') || 'admin';
    tbody.innerHTML = '';

    let filtered = wanted.filter(person => 
        person.name.toLowerCase().includes(searchTerm) ||
        person.crime.toLowerCase().includes(searchTerm) ||
        person.location.toLowerCase().includes(searchTerm) ||
        (person.description && person.description.toLowerCase().includes(searchTerm))
    );

    if (filterDanger !== 'all') {
        filtered = filtered.filter(person => person.danger === filterDanger);
    }

    filtered.forEach((person, index) => {
        const originalIndex = wanted.findIndex(w => w.id === person.id);
        const dangerClass = person.danger === 'high' ? 'high' : person.danger === 'medium' ? 'medium' : 'low';
        const dangerText = person.danger === 'high' ? 'عالي' : person.danger === 'medium' ? 'متوسط' : 'منخفض';

        // عرض الصورة أو الأيقونة الافتراضية
        const imageHtml = person.image 
            ? `<img src="${person.image}" alt="${person.name}" class="wanted-image-thumb">`
            : `<div class="avatar">👤</div>`;

        // عرض الوصف (مختصر)
        const descriptionPreview = person.description 
            ? (person.description.length > 50 
                ? person.description.substring(0, 50) + '...' 
                : person.description)
            : 'لا يوجد وصف';

        const actionButtons = userRole === 'viewer' 
            ? `<button class="action-btn view" onclick="viewWanted(${originalIndex})">عرض</button>` 
            : `
                <button class="action-btn view" onclick="viewWanted(${originalIndex})">عرض</button>
                <button class="action-btn edit" onclick="editWanted(${originalIndex})">تعديل</button>
                <button class="action-btn delete" onclick="deleteWanted(${originalIndex})">حذف</button>
            `;

        const row = `
            <tr>
                <td>${imageHtml}</td>
                <td>${person.name}</td>
                <td>${person.crime}</td>
                <td><span class="description-preview" title="${person.description || 'لا يوجد وصف'}">${descriptionPreview}</span></td>
                <td><span class="danger-level ${dangerClass}">${dangerText}</span></td>
                <td>${person.location}</td>
                <td>${actionButtons}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: var(--text-gray);">❌ لا توجد نتائج للبحث</td></tr>';
    }
}

function filterWantedByDanger() {
    searchWanted(); // استخدام نفس دالة البحث مع التصفية
}

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', function(e) {
    // ESC to close modals
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            closeModal(activeModal.id);
        }
    }
    
    // Ctrl/Cmd + K for quick search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection) {
            const searchInput = activeSection.querySelector('input[type="text"]');
            if (searchInput) {
                searchInput.focus();
            }
        }
    }
});
