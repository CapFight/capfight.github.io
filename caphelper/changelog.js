(function(){
  var RAW='https://raw.githubusercontent.com/Luffich/CH/main/update/version.json';
  var root=document.getElementById('chLog'); if(!root) return;
  var TYPES={'Добавлено':['НОВОЕ','new'],'Исправлено':['ФИКС','fix'],'Улучшено':['УЛУЧШЕНО','imp'],'Убрано':['УДАЛЕНО','del'],'Изменено':['ИЗМЕНЕНО','chg']};
  var MONTHS=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function cmp(a,b){var A=String(a).split('.'),B=String(b).split('.');for(var i=0;i<Math.max(A.length,B.length);i++){var d=(+A[i]||0)-(+B[i]||0);if(d)return d}return 0}
  function fmt(d){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?(+m[3])+' '+MONTHS[+m[2]-1]+' '+m[1]:''}
  function item(s){
    var m=/^([^:]{3,12}):\s*([\s\S]*)$/.exec(s),t=m&&TYPES[m[1]];
    var li=el('li','chp-ci '+(t?t[1]:'chg'));
    li.appendChild(el('span','chp-tag',t?t[0]:'ИЗМЕНЕНО'));
    li.appendChild(el('p',null,t?m[2]:s));
    return li;
  }
  function counts(items){var n={};items.forEach(function(s){var k=(s.split(':')[0]||'');n[k]=(n[k]||0)+1});return n}
  function render(list){
    root.textContent='';
    list.forEach(function(r,i){
      var d=document.createElement('details');d.className='chp-ver';d.id='v'+r.version.replace(/\./g,'-');if(i===0)d.open=true;
      var s=document.createElement('summary');
      s.appendChild(el('b','chp-vn','v'+r.version));
      if(i===0)s.appendChild(el('span','chp-last','актуальная'));
      s.appendChild(el('span','chp-vd',fmt(r.date)));
      s.appendChild(el('span','chp-cnt',r.items.length+' '+(r.items.length%10===1&&r.items.length%100!==11?'пункт':(r.items.length%10>=2&&r.items.length%10<=4&&(r.items.length%100<10||r.items.length%100>=20)?'пункта':'пунктов'))));
      d.appendChild(s);
      var ul=el('ul','chp-ci-list');r.items.forEach(function(x){ul.appendChild(item(x))});d.appendChild(ul);
      root.appendChild(d);
    });
    var h=location.hash;if(/^#v\d+-\d+$/.test(h)){var t=document.getElementById(h.slice(1));if(t){t.open=true;}}
  }
  function load(){
    return fetch('/caphelper/changelog.json',{cache:'no-cache'}).then(function(r){return r.json()});
  }
  load().then(function(list){
    list.sort(function(a,b){return cmp(b.version,a.version)});
    render(list);
    return fetch(RAW,{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){
      if(!j||!j.version||!Array.isArray(j.changelog))return;
      var i=list.findIndex(function(x){return x.version===j.version});
      var cur=i>=0?list[i]:null;
      if(cur&&cur.items.join('|')===j.changelog.join('|'))return;
      var rec={version:String(j.version),date:cur?cur.date:new Date().toISOString().slice(0,10),items:j.changelog};
      if(cur)list[i]=rec;else list.unshift(rec);
      list.sort(function(a,b){return cmp(b.version,a.version)});
      render(list);
    }).catch(function(){});
  }).catch(function(){
    root.textContent='';root.appendChild(el('p','chp-empty','Не удалось загрузить список изменений. Он также лежит в репозитории: github.com/Luffich/CH'));
  });
})();
