/* motion-body.film.js — محوّل المحرر لأفلام motion/engine (فيلم موشن، لقطة واحدة، ريل صامت بالكتابة).
   المشاهد مرسومة داخل الفيديو نفسه، فطبقة المحرر شفافة: المعاينة، والغلاف، ونص المنشور، والنشر.
   الاستعمال في references/motion-film.md ← «إلى المحرر والنشر». */
(function(){
  var C=document.getElementById('c'),X=C.getContext('2d'),off={},cap={};
  window.GFXLIST=[];
  window.init=function(){window.GFXLIST=[];return Promise.resolve();};
  window.setOffsets=function(g,c){if(g)off=g;if(c)cap=c;};
  window.getOffsets=function(){return {gfx:off,cap:cap};};
  window.setFrame=function(){return Promise.resolve();};
  window.needFace=function(){return false;};
  window.draw=window.drawScene=function(){X.clearRect(0,0,C.width,C.height);};
  window.drawCaption=function(){};
  window.sfxEvents=function(){return [];};
  window.shot=function(q){return C.toDataURL('image/jpeg',q||0.95);};
})();
