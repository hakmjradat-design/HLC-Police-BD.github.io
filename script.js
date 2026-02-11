// بيانات المحققين المسموح لهم بالدخول
const investigators = {
    'BD304': { password: '1122', role: 'admin' },
    'BD13112233': { password: 'BD13112233', role: 'viewer' }
};

// التعامل مع نموذج تسجيل الدخول
document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const userCode = document.getElementById('userCode').value.trim();
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');

    // التحقق من البيانات
    if (investigators[userCode] && investigators[userCode].password === password) {
        // نجح تسجيل الدخول
        errorMessage.style.color = '#00ff00';
        errorMessage.textContent = 'جاري تسجيل الدخول...';

        // تخزين بيانات المستخدم
        sessionStorage.setItem('investigatorCode', userCode);
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userRole', investigators[userCode].role);

        // الانتقال إلى لوحة التحكم بعد ثانية
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        // فشل تسجيل الدخول
        errorMessage.style.color = '#ff4444';
        errorMessage.textContent = 'كود المحقق أو كلمة المرور غير صحيحة';

        // إضافة تأثير اهتزاز للصندوق
        const loginBox = document.querySelector('.login-box');
        loginBox.style.animation = 'shake 0.5s';
        setTimeout(() => {
            loginBox.style.animation = '';
        }, 500);
    }
});

// تأثير الاهتزاز
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// إضافة تأثيرات صوتية للتفاعل (اختياري)
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('focus', function () {
        this.parentElement.style.transform = 'translateX(-3px)';
    });

    input.addEventListener('blur', function () {
        this.parentElement.style.transform = 'translateX(0)';
    });
});
