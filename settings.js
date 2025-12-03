document.addEventListener('DOMContentLoaded', () => {
    const primaryColorInput = document.getElementById('primaryColor');
    const secondaryColorInput = document.getElementById('secondaryColor');
    const saveColorsBtn = document.getElementById('saveColors');

    // تحميل الألوان المحفوظة عند فتح الصفحة
    primaryColorInput.value = localStorage.getItem('primaryColor') || '#007BFF';
    secondaryColorInput.value = localStorage.getItem('secondaryColor') || '#00BFFF';

    saveColorsBtn.addEventListener('click', () => {
        const primaryColor = primaryColorInput.value;
        const secondaryColor = secondaryColorInput.value;

        // حفظ الألوان في localStorage
        localStorage.setItem('primaryColor', primaryColor);
        localStorage.setItem('secondaryColor', secondaryColor);

        alert('تم حفظ الألوان بنجاح!');
    });
});