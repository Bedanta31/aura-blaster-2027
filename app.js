// AURA BLASTER 2027 — initial landing page scaffold
// Challenge logic and a shared, server-verified leaderboard will be added next.
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const target=document.querySelector(link.getAttribute('href'));if(target){event.preventDefault();target.scrollIntoView({behavior:'smooth'});}}));
