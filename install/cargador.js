/* Nebula — carousel loader for the JavaScript Injector plugin (or any other injector).
   This loader fetches the original upstream carousel. To use the local English carousel,
   paste the contents of nebula-home.js into the plugin instead. */
(function () {
  if (document.getElementById('nebulaHeroJs')) return;
  var s = document.createElement('script');
  s.id = 'nebulaHeroJs'; s.defer = true;
  s.src = 'https://cdn.jsdelivr.net/gh/nemesbak/jellyfin-nebula@main/nebula-home.js';
  document.head.appendChild(s);
})();
