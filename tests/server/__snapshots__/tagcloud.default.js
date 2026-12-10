(function () {
function start() {
    if (!document.getElementById('resCanvas') || typeof TagCanvas === 'undefined') return;
    var canvas = document.getElementById('resCanvas');
    var textHeight = 15;
    var w = canvas.width, h = canvas.height;
    var cw = canvas.clientWidth, ch = canvas.clientHeight;
    var cs = window.getComputedStyle ? window.getComputedStyle(canvas) : null;
    var pinW = cs ? cs.width : cw + 'px', pinH = cs ? cs.height : ch + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var k = w > 0 ? Math.round(cw * dpr) / w : 0;
    if (!(k > 1.01)) k = 1;
    var sizes = {}, n = 0;
    var links = canvas.getElementsByTagName('a');
    for (var l = 0; window.getComputedStyle && l < links.length; l++) {
        var fs = window.getComputedStyle(links[l]).fontSize;
        if (!sizes[fs]) { sizes[fs] = true; n++; }
    }
    var weighted = n > 1 && textHeight * 0.6 >= 6;
    function run(scale) {
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        if (canvas.clientWidth !== cw) canvas.style.width = pinW;
        if (canvas.clientHeight !== ch) canvas.style.height = pinH;
        TagCanvas.textFont = "Helvetica, Arial, \"PingFang SC\", \"Microsoft YaHei\", \"Hiragino Sans GB\", \"Source Han Sans CN\", \"Noto Sans CJK SC\", sans-serif";
        TagCanvas.textColour = "#333";
        TagCanvas.textHeight = textHeight * scale;
        TagCanvas.outlineColour = "#E2E1C1";
        TagCanvas.maxSpeed = 0.03;
        TagCanvas.freezeActive = true;
        TagCanvas.weight = weighted;
        TagCanvas.weightMode = 'size';
        TagCanvas.weightSizeMin = textHeight * 0.6 * scale;
        TagCanvas.weightSizeMax = textHeight * 1.3 * scale;
        TagCanvas.zoom = 0.8;
        TagCanvas.wheelZoom = false;
        TagCanvas.outlineMethod = 'block';
        TagCanvas.minBrightness = 0.35;
        TagCanvas.depth = 0.92;
        TagCanvas.pulsateTo = 0.6;
        TagCanvas.initial = [0.1, -0.1];
        TagCanvas.decel = 0.98;
        TagCanvas.reverse = true;
        TagCanvas.hideTags = false;
        TagCanvas.shadow = '#ccf';
        TagCanvas.shadowBlur = 3;
        TagCanvas.imageScale = null;
        TagCanvas.fadeIn = 1000;
        TagCanvas.clickToFront = 600;
        TagCanvas.lock = false;
        TagCanvas.Start('resCanvas');
    }
    try {
        run(k);
    } catch (e) {
        var retried = false;
        if (k !== 1 && document.getElementById('resCanvas') === canvas) {
            try { run(1); retried = true; } catch (e2) { retried = false; }
        }
        if (!retried) {
            var container = document.getElementById('myCanvasContainer');
            if (container) container.style.display = 'none';
        }
    }
}
if (document.readyState === 'complete') {
    start();
} else {
    window.addEventListener('load', start);
}
})();
