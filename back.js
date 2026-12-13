(function(){
  var r = null; try { r = JSON.parse(sessionStorage.getItem('returnTo') || 'null'); } catch(e) {}
  var a = document.createElement('a'); a.className = 'backbtn';
  a.href = r ? r.page : (document.body.getAttribute('data-home') || 'projects.html');
  a.textContent = r ? 'Back to where I was reading' : 'Back to the portfolio';
  a.addEventListener('click', function(){ if (r) try { sessionStorage.setItem('restore', JSON.stringify(r)); } catch(e) {} });
  document.body.appendChild(a);
})();
