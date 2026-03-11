
function go(page) {
    // توجيه المتصفح إلى الصفحة المطلوبة
    window.location.href = page + '.html';
}


// ── Scroll-to-top button ──────────────────────────────────────

window.addEventListener('scroll', () => {
    document.getElementById('st').classList.toggle('vis', scrollY > 300);
});
async function submitF() {
    // جمع البيانات من النموذج
    const name  = document.getElementById('nm').value.trim();
    const phone = document.getElementById('ph').value.trim();
    const email = document.getElementById('em').value.trim();
    const dogName = document.getElementById('dn').value.trim();
    const message = document.getElementById('mg').value.trim();
    
    // الباقة المختارة
    const packageSelect = document.getElementById('pk');
    const selectedPackage = packageSelect.options[packageSelect.selectedIndex]?.text || 'لم يختر';

    // التحقق من الحقول المطلوبة
    if (!name || !phone) {
        alert('يرجى ملء الاسم والهاتف');
        return;
    }

    // تغيير زر الإرسال
    const submitBtn = document.querySelector('.sbtn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'جاري الإرسال...';
    submitBtn.disabled = true;

    try {
        // تجهيز البيانات للإرسال إلى Formspree
        const formData = new FormData();
        formData.append('الاسم', name);
        formData.append('الهاتف', phone);
        formData.append('البريد الإلكتروني', email || 'غير موجود');
        formData.append('اسم الكلب', dogName || 'غير موجود');
        formData.append('الباقة', selectedPackage);
        formData.append('الرسالة', message || 'لا يوجد');
        

        const response = await fetch('https://formspree.io/f/mqeyznwg', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            // إخفاء النموذج وإظهار رسالة النجاح
            document.getElementById('form-content').style.display = 'none';
            document.getElementById('ok').style.display = 'block';
            
            // مسح الحقول
            ['nm', 'ph', 'em', 'dn', 'mg'].forEach(id => {
                document.getElementById(id).value = '';
            });
            document.getElementById('pk').value = '';
        } else {
            const errorData = await response.json();
            alert('حدث خطأ: ' + (errorData.error || 'الرجاء المحاولة مرة أخرى'));
        }
    } catch (error) {
        alert('حدث خطأ في الاتصال. تأكد من اتصالك بالإنترنت');
        console.log('الخطأ:', error);
    } finally {
        // إعادة زر الإرسال لحالته الطبيعية
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function resetF() {
    ['nm', 'ph', 'em', 'dn', 'mg'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('pk').value = '';
    document.getElementById('form-content').style.display = 'block';
    document.getElementById('ok').style.display = 'none';
}


// ── Accessibility panel ───────────────────────────────────────

function toggleA11y() {
    document.getElementById('a11y-panel').classList.toggle('open');
}

// Close panel when clicking outside
document.addEventListener('click', e => {
    if (!e.target.closest('.widget')) {
        document.getElementById('a11y-panel').classList.remove('open');
    }
});


// ── Font size control ─────────────────────────────────────────

let fontSize = 16;

function chgFont(direction) {
    if (direction === 0) {
        fontSize = 16;
    } else {
        fontSize = Math.min(22, Math.max(12, fontSize + direction * 2));
    }
    document.documentElement.style.setProperty('--fs', fontSize + 'px');
    document.documentElement.style.fontSize = fontSize + 'px';
}



// ── Delivery: direction & zone ────────────────────────────────

function setDir(dir) {
    const dBtn1 = document.getElementById('dBtn1');
    const dBtn2 = document.getElementById('dBtn2');
    
    if (dBtn1) dBtn1.classList.toggle('active', dir === 1);
    if (dBtn2) dBtn2.classList.toggle('active', dir === 2);

    const fromSec = document.getElementById('dFromSec');
    const toSec   = document.getElementById('dToSec');

    if (fromSec && toSec) {
        if (dir === 1) {
            fromSec.querySelector('.addr-label').textContent = '📍 عنوان الاستلام (منزلك)';
            toSec.querySelector('.addr-label').textContent   = '📍 عنوان التسليم (لوفينغ هومز)';
            const toInput = document.getElementById('d-to');
            if (toInput) toInput.value = 'شارع النجمة 88، هونغ كونغ';
        } else {
            fromSec.querySelector('.addr-label').textContent = '📍 عنوان الاستلام (لوفينغ هومز)';
            toSec.querySelector('.addr-label').textContent   = '📍 عنوان التسليم (منزلك)';
            const fromInput = document.getElementById('d-from');
            if (fromInput) fromInput.value = 'شارع النجمة 88، هونغ كونغ';
        }
    }
}

function selectZone(el) {
    document.querySelectorAll('.zone').forEach(z => z.classList.remove('active'));
    el.classList.add('active');

    // Simple zone-based pricing
    const prices = {
        'Hong Kong Island': 'HK$100+',
        'Kowloon':          'HK$80+',
        'New Territories':  'HK$120+',
        'Lantau Island':    'HK$150+',
        'Sai Kung':         'HK$130+',
        'Tuen Mun':         'HK$140+'
    };
    const estPrice = document.getElementById('estPrice');
    if (estPrice) estPrice.textContent = prices[el.textContent] || 'HK$80+';
}

// ── Delivery form ─────────────────────────────────

async function submitDelivery() {
    const owner = document.getElementById('d-owner')?.value.trim();
    const phone = document.getElementById('d-phone')?.value.trim();
    const from  = document.getElementById('d-from')?.value.trim();
    const to    = document.getElementById('d-to')?.value.trim();
    const date  = document.getElementById('d-date')?.value;
    const time  = document.getElementById('d-time')?.value;
    const dog   = document.getElementById('d-dog')?.value.trim();
    const notes = document.getElementById('d-notes')?.value.trim();

    if (!owner || !phone || !from || !to || !date || !time) {
        alert('يرجى ملء جميع الحقول المطلوبة: الاسم، الهاتف، العنوان، والتاريخ');
        return;
    }

    const activeZone = document.querySelector('.zone.active');
    const zone = activeZone ? activeZone.textContent : 'غير محدد';
    const dir = document.getElementById('dBtn1')?.classList.contains('active') ? 'استقبال من منزلك' : 'إيصال إلى منزلك';

    // تغيير زر الإرسال
    const submitBtn = document.querySelector('#dFormWrap .sbtn');
    if (!submitBtn) return;
    
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'جاري الإرسال...';
    submitBtn.disabled = true;

    try {
        // تجهيز البيانات للإرسال
        const formData = new FormData();
        formData.append('نوع_الطلب', 'توصيل');
        formData.append('اتجاه_التوصيل', dir);
        formData.append('المنطقة', zone);
        formData.append('عنوان_الاستلام', from);
        formData.append('عنوان_التسليم', to);
        formData.append('التاريخ', date);
        formData.append('الوقت', time);
        formData.append('اسم_المالك', owner);
        formData.append('رقم_الهاتف', phone);
        formData.append('اسم_الكلب', dog || 'غير مذكور');
        formData.append('ملاحظات', notes || 'لا يوجد');
        
        // ★★★ استخدم نفس رابط Formspree ★★★
        const response = await fetch('https://formspree.io/f/mqeyznwg', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            const ref = 'DLV-' + Math.floor(100000 + Math.random() * 900000);
            const dRef = document.getElementById('dRef');
            if (dRef) dRef.textContent = ref;
            
            const dFormWrap = document.getElementById('dFormWrap');
            const dOk = document.getElementById('dOk');
            
            if (dFormWrap) dFormWrap.style.display = 'none';
            if (dOk) dOk.style.display = 'block';
        } else {
            alert('حدث خطأ في الإرسال. الرجاء المحاولة مرة أخرى');
        }
    } catch (error) {
        alert('حدث خطأ في الاتصال');
        console.log('الخطأ:', error);
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function resetDelivery() {
    ['d-owner','d-phone','d-from','d-from2','d-to','d-to2','d-dog','d-notes'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    
    const dateInput = document.getElementById('d-date');
    const timeInput = document.getElementById('d-time');
    
    if (dateInput) dateInput.value = '';
    if (timeInput) timeInput.value = '';
    
    document.querySelectorAll('.zone').forEach(z => z.classList.remove('active'));
    
    const estPrice = document.getElementById('estPrice');
    if (estPrice) estPrice.textContent = 'HK$80+';
    
    const dFormWrap = document.getElementById('dFormWrap');
    const dOk = document.getElementById('dOk');
    
    if (dFormWrap) dFormWrap.style.display = 'block';
    if (dOk) dOk.style.display = 'none';
    
    setDir(1);
    
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    if (dateInput) dateInput.value = today;
}


// ── Real-time clock ───────────────────────────────────────────

const DAYS   = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function updateClock() {
    const now = new Date();
    const hh  = String(now.getHours()).padStart(2, '0');
    const mm  = String(now.getMinutes()).padStart(2, '0');
    const ss  = String(now.getSeconds()).padStart(2, '0');

    const clk = document.getElementById('clk');
    const clkd = document.getElementById('clkd');
    
    if (clk) clk.textContent = hh + ':' + mm + ':' + ss;
    if (clkd) clkd.textContent = DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + MONTHS[now.getMonth()];
}
function ftSubscribe() {
    const email = document.getElementById('ftEmail').value.trim();
    document.getElementById('ftEmail').value = '';
    
    alert(' تم الاشتراك بنجاح في نشرتنا الإخبارية!');
}
updateClock();
setInterval(updateClock, 1000);

// ── تهيئة الصفحة عند التحميل ─────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    // Set today's date in delivery form
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('d-date');
    if (dateInput) dateInput.value = today;
    
    // Set default direction
    setDir(1);
});