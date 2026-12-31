// Menu su smartphone e tablet: apre e chiude il pannello della barra in alto.
// La barra e il footer sono identici in tutte le pagine del sito.
(function () {
    var btn = document.getElementById('mobile-menu-btn');
    var menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;
    function mostra(aperto) {
        menu.classList.toggle('hidden', !aperto);
        btn.setAttribute('aria-expanded', aperto ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { mostra(menu.classList.contains('hidden')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) mostra(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') mostra(false); });
})();
