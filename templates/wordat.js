function _norm(x){return (x||'').replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[؟?!،,.:؛«»"'()\-]/g,'').trim();}
var _WCACHE={};
function W(q,from){var key=q+'|'+(from||0);if(key in _WCACHE)return _WCACHE[key];var end=false;if(q.charAt(q.length-1)==='+'){end=true;q=q.slice(0,-1);}
  var n=_norm(q),f=(from||0)-0.6,hit=null;for(var pass=0;pass<2&&hit===null;pass++){for(var i=0;i<(CAPS||[]).length&&hit===null;i++){var ws=CAPS[i].w;
  for(var j=0;j<ws.length;j++){if(pass===0&&ws[j].s<f)continue;if(_norm(ws[j].t)===n){hit=end?ws[j].e:ws[j].s;break;}}}}
  if(hit===null){console.log('⚠ W(): لم أجد «'+q+'»');hit=0;}return (_WCACHE[key]=hit);}
