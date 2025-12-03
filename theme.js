function applyTheme() {
    const primaryColor = localStorage.getItem('primaryColor');
    const secondaryColor = localStorage.getItem('secondaryColor');
    if (primaryColor) {
        document.documentElement.style.setProperty('--primary-color', primaryColor);
    }
    if (secondaryColor) {
        document.documentElement.style.setProperty('--secondary-color', secondaryColor);
    }
}
applyTheme();