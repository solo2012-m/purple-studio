/* Demo platforme za spletni tečaj — samo predstavitev, brez pravih podatkov */
(function(){
  var KEY='solo-tecaj-demo';
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{"done":[]}')}catch(e){return {done:[]}}}
  function write(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  var TOTAL=12;
  var state=read();
  if(!Array.isArray(state.done))state.done=[];

  function renderProgress(){
    var bars=document.querySelectorAll('[data-progress]');
    if(!bars.length)return;
    var n=state.done.length, pct=Math.round(n/TOTAL*100);
    for(var i=0;i<bars.length;i++){
      var box=bars[i], fill=box.querySelector('.bar i'), lbl=box.querySelector('.lbl span:last-child');
      if(fill)fill.style.width=pct+'%';
      if(lbl)lbl.textContent=n+' / '+TOTAL+' lekcij ('+pct+'%)';
    }
    var doneEls=document.querySelectorAll('[data-done-count]');
    for(var j=0;j<doneEls.length;j++)doneEls[j].textContent=n+' / '+TOTAL;
  }

  function syncRows(){
    var rows=document.querySelectorAll('[data-lesson]');
    for(var i=0;i<rows.length;i++){
      var id=rows[i].getAttribute('data-lesson');
      var mark=rows[i].querySelector('[data-mark]');
      if(mark)mark.textContent=state.done.indexOf(id)>-1?'Končano':'';
    }
  }

  // mark lesson complete
  var btn=document.querySelector('[data-complete]');
  if(btn){
    var id=btn.getAttribute('data-complete');
    if(state.done.indexOf(id)>-1){btn.textContent='Označeno kot končano ✓';btn.disabled=true;}
    btn.addEventListener('click',function(){
      if(state.done.indexOf(id)===-1)state.done.push(id);
      write(state);
      btn.textContent='Označeno kot končano ✓';btn.disabled=true;
      renderProgress();syncRows();
      var f=document.querySelector('.tc-flash[data-done-msg]');
      if(f){f.classList.add('on');setTimeout(function(){f.classList.remove('on')},4000)}
    });
  }

  // login (demo only)
  var login=document.querySelector('form[data-demo-login]');
  if(login){
    login.addEventListener('submit',function(e){
      e.preventDefault();
      var email=login.querySelector('input[type=email]');
      try{sessionStorage.setItem('solo-tecaj-email',email&&email.value?email.value:'učenec@primer.si')}catch(err){}
      location.href='portal.html';
    });
  }

  // checkout (demo only)
  var pay=document.querySelector('form[data-demo-pay]');
  if(pay){
    pay.addEventListener('submit',function(e){
      e.preventDefault();
      var f=document.querySelector('.tc-flash[data-pay-msg]');
      if(f)f.classList.add('on');
      pay.querySelectorAll('input').forEach(function(i){i.disabled=true});
      var b=pay.querySelector('button');if(b){b.disabled=true;b.textContent='Plačilo ni aktivno (demo)'}
    });
  }

  // greeting
  var g=document.querySelector('[data-student-email]');
  if(g){var e='';try{e=sessionStorage.getItem('solo-tecaj-email')||''}catch(err){}; if(e)g.textContent=e;}

  renderProgress();syncRows();
})();
