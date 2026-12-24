// document.querySelectorAll('.accordion-header').forEach(header => {
//     header.addEventListener('click', () => {
//         const item = header.parentElement;
//         item.classList.toggle('active');
        
//         // تغيير أيقونة السهم بناءً على حالة الفتح والإغلاق
//         const icon = header.querySelector('.chevron i');
//         if (item.classList.contains('active')) {
//             icon.className = 'fas fa-chevron-up';
//         } else {
//             icon.className = 'fas fa-chevron-down';
//         }
//     });
// });

// اختيار جميع أزرار التبويبات وجميع أقسام المحتوى
const tabButtons = document.querySelectorAll('.tab-btn');
const tabSections = document.querySelectorAll('.tab-content-section');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        // 1. إزالة كلاس active من جميع الأزرار وإضافته للزر المضغطوط فقط
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // 2. الحصول على اسم القسم المراد إظهاره من الـ data-tab
        const targetTabId = button.getAttribute('data-tab');

        // 3. إخفاء جميع الأقسام أولاً
        tabSections.forEach(section => {
            section.classList.remove('active');
        });

        // 4. إظهار القسم المطلوب بدقة مع تأثير التلاشي (Fade-in)
        const targetSection = document.getElementById(targetTabId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
    });
});


// دالة تشغيل التبويبات بعد التأكد من وجود العناصر في الصفحة
// function initTabs() {
//     const tabButtons = document.querySelectorAll('.tab-btn');
//     const tabSections = document.querySelectorAll('.tab-content-section');

//     // تأكيد أولي: إظهار القسم الأول وإخفاء الباقي برمجياً منعاً لأي تعليق
//     tabSections.forEach((section, index) => {
//         if (index === 0) {
//             section.classList.add('active');
//         } else {
//             section.classList.remove('active');
//         }
//     });

//     tabButtons.forEach(button => {
//         button.addEventListener('click', (e) => {
//             e.preventDefault(); // منع أي سلوك افتراضي للمتصفح

//             // 1. تبديل كلاس active على الأزرار
//             tabButtons.forEach(btn => btn.classList.remove('active'));
//             button.classList.add('active');

//             // 2. جلب معرف القسم المستهدف
//             const targetTabId = button.getAttribute('data-tab');

//             // 3. إخفاء جميع الأقسام
//             tabSections.forEach(section => {
//                 section.classList.remove('active');
//             });

//             // 4. إظهار القسم المستهدف فقط
//             const targetSection = document.getElementById(targetTabId);
//             if (targetSection) {
//                 targetSection.classList.add('active');
//             }
//         });
//     });
// }

// // تشغيل الدالة بأمان عند اكتمال تحميل بنية الصفحة بالكامل (DOM)
// if (document.readyState === 'loading') {
//     document.addEventListener('DOMContentLoaded', initTabs);
// } else {
//     initTabs();
// }


// start code page cart 
document.addEventListener('DOMContentLoaded', () => {
    
    // دالة لحساب وتحديث الفاتورة بالكامل ديناميكياً
    function updateCartTotals() {
        let subtotal = 0;
        const cartItems = document.querySelectorAll('.course-cart-item');

        // حساب إجمالي الأسعار لكل العناصر الموجودة في السلة حالياً
        cartItems.forEach(item => {
            const basePrice = parseFloat(item.getAttribute('data-base-price'));
            const quantity = parseInt(item.querySelector('.quantity-input').value);
            const itemTotal = basePrice * quantity;
            
            // تحديث السعر المكتوب بجانب الكورس نفسه
            item.querySelector('.item-total-price').textContent = itemTotal.toLocaleString();
            
            subtotal += itemTotal;
        });

        // حساب الخصم التلقائي والضريبة بناءً على المدخلات الحالية
        // (يمكنك تعديل هذه النسب الرياضية حسب شروط موقعك)
        const discountRate = 0.16; // خصم تقريبي مطابق للصورة الأصلية (حوالي 16%)
        const vatRate = 0.14;      // ضريبة القيمة المضافة 14%

        const discount = subtotal * discountRate;
        const vat = subtotal * vatRate;
        const finalTotal = (subtotal - discount) + vat;

        // حقن الأرقام الجديدة في شاشة ملخص الطلب مع تنسيق ظهور الفواصل الرقمية
        document.getElementById('subtotalPrice').textContent = `${Math.round(subtotal).toLocaleString()} ج.م`;
        document.getElementById('discountPrice').textContent = `-${Math.round(discount).toLocaleString()} ج.م`;
        document.getElementById('vatPrice').textContent = `${Math.round(vat).toLocaleString()} ج.م`;
        document.getElementById('finalTotalPrice').textContent = `${Math.round(finalTotal).toLocaleString()} ج.م`;
        
        // تحديث عداد الكورسات في العنوان الرئيسي
        const countHeader = document.querySelector('h5.fw-bold');
        if(countHeader) {
            countHeader.textContent = `الكورسات في سلتك (${cartItems.length})`;
        }
    }

    // تفعيل أزرار التحكم داخل قائمة الكورسات
    const cartContainer = document.querySelector('.col-lg-8');
    
    if (cartContainer) {
        cartContainer.addEventListener('click', (e) => {
            // البحث عن أقرب عنصر أب يمثل كارد الكورس
            const item = e.target.closest('.course-cart-item');
            if (!item) return;

            const quantityInput = item.querySelector('.quantity-input');
            let currentQty = parseInt(quantityInput.value);

            // 1️⃣ عند الضغط على زر الزيادة (+)
            if (e.target.classList.contains('plus-btn')) {
                quantityInput.value = currentQty + 1;
                updateCartTotals();
            }

            // 2️⃣ عند الضغط على زر النقصان (-)
            if (e.target.classList.contains('minus-btn')) {
                if (currentQty > 1) {
                    quantityInput.value = currentQty - 1;
                    updateCartTotals();
                }
            }

            // 3️⃣ عند الضغط على زر الحذف (×)
            if (e.target.classList.contains('remove-item-btn')) {
                // إخفاء الكارد بتأثير حركي ناعم ثم حذفه تماماً من بنية الصفحة
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '0';
                item.style.transform = 'scale(0.9)';
                
                setTimeout(() => {
                    item.remove();
                    updateCartTotals(); // إعادة حساب الفاتورة بعد الحذف
                }, 300);
            }
        });
    }
});
// end code page cart 