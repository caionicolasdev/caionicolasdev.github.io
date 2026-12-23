// Login da IA no app Android: o navegador recebe o código e devolve para o app, que confere e termina.
(function () {
  var q = new URLSearchParams(location.search), v = new URLSearchParams({ ia: '1' })
  ;['code', 'state'].forEach(function (k) { var x = q.get(k); if (x && x.length < 2000) v.set(k, x) })
  var u = 'incursion://auth?' + v
  history.replaceState(null, '', location.pathname)
  document.getElementById('ir').href = u
  if (!v.get('code')) { document.querySelector('h1').textContent = 'IA não autorizada'; document.querySelector('p').textContent = 'Volte para o app do Incursion e tente de novo.' }
  location.href = u
})()
