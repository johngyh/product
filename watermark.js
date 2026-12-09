/* 全站浮水印：吳約翰 John Goh 製作｜請勿轉傳 */
(function(){
  var TEXT = ['吳約翰 John Goh 製作', '試算僅供參考・以保單條款為準・請勿轉傳'];
  function draw(){
    var c = document.createElement('canvas'), r = 2, w = 360, h = 220;
    c.width = w*r; c.height = h*r;
    var x = c.getContext('2d'); x.scale(r, r);
    x.translate(w/2, h/2); x.rotate(-24*Math.PI/180);
    x.textAlign = 'center'; x.fillStyle = 'rgba(15,40,90,0.075)';
    x.font = '600 17px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    x.fillText(TEXT[0], 0, -6);
    x.font = '12px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    x.fillText(TEXT[1], 0, 16);
    var d = document.getElementById('jg-wm') || document.createElement('div');
    d.id = 'jg-wm';
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;' +
      'background-image:url(' + c.toDataURL() + ');background-size:' + w + 'px ' + h + 'px;' +
      '-webkit-print-color-adjust:exact;print-color-adjust:exact;';
    if(!d.parentNode) document.body.appendChild(d);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  // 有人用開發者工具刪掉浮水印時自動補回
  new MutationObserver(function(){ if(!document.getElementById('jg-wm')) draw(); })
    .observe(document.documentElement, {childList:true, subtree:true});
})();
