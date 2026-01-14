function setCurrentYear() {
  const yearElements = document.querySelectorAll('#year');
  yearElements.forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setCurrentYear();
  });
} else {
  setCurrentYear();
}

console.log('✅ Script.js Loaded');