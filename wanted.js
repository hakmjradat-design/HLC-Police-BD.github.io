// الحصول على معرف المطلوب من URL
const urlParams = new URLSearchParams(window.location.search);
const wantedId = urlParams.get('id');

// التحقق من تسجيل الدخول
const isLoggedIn = sessionStorage.getItem('isLoggedIn');
if (!isLoggedIn) {
    window.location.href = 'index.html';
}

// دالة العودة
function goBack() {
    window.location.href = 'dashboard.html';
}

// تحميل البيانات
window.addEventListener('DOMContentLoaded', function () {
    const wantedDataStr = sessionStorage.getItem('wantedData');

    if (!wantedDataStr || !wantedId) {
        alert('لم يتم العثور على بيانات المطلوب');
        window.location.href = 'dashboard.html';
        return;
    }

    const wantedData = JSON.parse(wantedDataStr);
    const person = wantedData[wantedId];

    if (!person) {
        alert('لم يتم العثور على بيانات المطلوب');
        window.location.href = 'dashboard.html';
        return;
    }

    // ملأ البيانات
    document.getElementById('wantedName').textContent = person.name;
    document.getElementById('crime').textContent = person.crime;
    document.getElementById('reward').textContent = person.reward;
    document.getElementById('age').textContent = person.age;
    document.getElementById('height').textContent = person.height;
    document.getElementById('lastSeen').textContent = person.lastSeen;
    document.getElementById('details').textContent = person.details;

    // تعيين مستوى الخطورة
    const dangerElement = document.getElementById('dangerLevel');
    dangerElement.textContent = person.danger === 'high' ? 'خطر عالي ⚠️' :
        person.danger === 'medium' ? 'خطر متوسط ⚡' :
            'خطر منخفض ℹ️';

    if (person.danger === 'high') {
        dangerElement.style.background = 'rgba(255, 0, 0, 0.9)';
    } else if (person.danger === 'medium') {
        dangerElement.style.background = 'rgba(255, 165, 0, 0.9)';
    } else {
        dangerElement.style.background = 'rgba(255, 255, 0, 0.9)';
        dangerElement.style.color = 'black';
    }
});
