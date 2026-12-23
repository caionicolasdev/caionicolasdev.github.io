// A IA pediu para se conectar: leva o pedido para dentro do app, que mostra o que ela vai poder fazer.
location.replace('./?authorization_id=' + encodeURIComponent(new URLSearchParams(location.search).get('authorization_id') || ''))
