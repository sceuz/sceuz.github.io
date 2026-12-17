(() => {
  const page = document.documentElement;
  try {
    page.dataset.theme = localStorage.getItem('ag-theme-green') === 'light' ? 'light' : 'dark';
    page.lang = localStorage.getItem('ag-language') === 'en' ? 'en' : 'ru';
  } catch { /* Local files may have storage disabled. */ }
})();
