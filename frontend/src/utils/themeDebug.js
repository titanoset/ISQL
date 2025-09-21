export const debugTheme = () => {
  console.log('=== Theme Debug Info ===');
  console.log('HTML classes:', document.documentElement.className);
  console.log('Has dark class:', document.documentElement.classList.contains('dark'));
  console.log('LocalStorage theme:', localStorage.getItem('theme'));
  console.log('System prefers dark:', window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const overlays = document.querySelectorAll('.modal-overlay');
  console.log('Modal overlays:', overlays.length);
  
  const buttons = document.querySelectorAll('button');
  console.log('Total buttons:', buttons.length);
  
  const themeButton = document.querySelector('button[title*="Switch to"]');
  if (themeButton) {
    console.log('Theme button found:', themeButton);
    console.log('Theme button classes:', themeButton.className);
    console.log('Theme button pointer events:', window.getComputedStyle(themeButton).pointerEvents);
  }
  
  console.log('=== End Theme Debug ===');
};

if (typeof window !== 'undefined') {
  window.debugTheme = debugTheme;
}
