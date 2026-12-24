document.addEventListener('DOMContentLoaded', () => {
    
    // تفعيل تفاعل أزرار المفضلة (القلوب) للتبديل بين الامتلاء والتفريغ بالضغط
    const booksGrid = document.getElementById('booksGrid');
    
    if (booksGrid) {
        booksGrid.addEventListener('click', (e) => {
            const toggleBtn = e.target.closest('.wishlist-toggle');
            if (!toggleBtn) return;

            const icon = toggleBtn.querySelector('i');
            toggleBtn.classList.toggle('active');
            
            // تحويل شكل القلب من مفرغ لمليء والعكس
            if (toggleBtn.classList.contains('active')) {
                icon.className = 'fas fa-heart';
            } else {
                icon.className = 'far fa-heart';
            }
        });
    }

    // تفعيل اختيار تصنيفات القائمة الجانبية بنعومة
    const categories = document.querySelectorAll('.category-list li');
    categories.forEach(cat => {
        cat.addEventListener('click', () => {
            categories.forEach(c => c.classList.remove('active'));
            cat.classList.add('active');
        });
    });
});
