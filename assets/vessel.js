// Draws the artery. g = how open it is (0-1), b = balloon size (0-1), s = stent visibility (0-1).
function vessel(g, b, s) {
  var W = 640, n = 48, f = function (v) { return v.toFixed(1); };
  var cy = function (x) { return 130 + 16 * Math.sin(x / 105 + 0.6); };
  var r = function (x) { return 47 * (1 - (1 - g) * Math.exp(-Math.pow((x - 320) / 72, 2))); };
  var band = function (fn) {
    var a = [], c = [], i, x;
    for (i = 0; i <= n; i++) { x = i * W / n; a.push(f(x) + ' ' + f(cy(x) - fn(x))); c.unshift(f(x) + ' ' + f(cy(x) + fn(x))); }
    return 'M' + a.concat(c).join('L') + 'Z';
  };
  var bal = [], bal2 = [], i, t, x, h;
  for (i = 0; i <= 24; i++) { t = i / 24; x = 222 + 196 * t; h = 4 + (r(x) - 9) * b * Math.pow(Math.sin(Math.PI * t), 0.38); bal.push(f(x) + ' ' + f(cy(x) - h)); bal2.unshift(f(x) + ' ' + f(cy(x) + h)); }
  var mesh = '', cols = 9, x0 = 236, step = 168 / cols, k, y0, y1, xa, xb, u;
  for (i = 0; i < cols; i++) for (k = 0; k < 4; k++) {
    xa = x0 + i * step; xb = xa + step; u = (i + k) % 2;
    y0 = cy(xa) + (r(xa) - 1) * (-1 + (k + u) * 0.5); y1 = cy(xb) + (r(xb) - 1) * (-1 + (k + 1 - u) * 0.5);
    mesh += 'M' + f(xa) + ' ' + f(y0) + 'L' + f(xb) + ' ' + f(y1);
  }
  return { wall: band(function () { return 62; }), plaque: band(function () { return 49; }), lumen: band(r), wire: 'M0 ' + f(cy(0)) + Array.from({ length: 24 }, function (_, q) { var X = (q + 1) * 18; return 'L' + X + ' ' + f(cy(X)); }).join(''), balloon: 'M' + bal.concat(bal2).join('L') + 'Z', mesh: mesh, wireO: b > 0.02 ? 1 : 0, balloonO: Math.min(1, b * 4), meshO: s };
}
