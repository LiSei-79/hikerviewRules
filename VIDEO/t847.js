// 847ta3.com 海阔视界规则 v2：主体解密改纯 JS AES，零外部 API 依赖
// 卡片懒回调入参改完整 URL（纯数字接口不可靠）
var J8_BASE = 'https://portal.instruno.com/public1/json';
var J8_SITE = 'https://847ta3.com';
var J8_KEY = '22946bc50fd63164b79df55070a85a92';
var J8_IV = 'kaixin1234567890';

// ===== 纯 JS AES-256-CBC（主体环境零依赖）=====
var j8Mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
var j8Rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
var j8Pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = j8Mul(r, a); a = j8Mul(a, a); n >>= 1; } return r; };
var j8S = new Array(256), j8IS = new Array(256);
for (var j8i0 = 0; j8i0 < 256; j8i0++) { var j8iv = j8i0 === 0 ? 0 : j8Pow(j8i0, 254); j8S[j8i0] = j8iv ^ j8Rot(j8iv, 1) ^ j8Rot(j8iv, 2) ^ j8Rot(j8iv, 3) ^ j8Rot(j8iv, 4) ^ 99; }
for (var j8i1 = 0; j8i1 < 256; j8i1++) j8IS[j8S[j8i1]] = j8i1;
var j8RC = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
var j8T2 = new Array(256), j8T3 = new Array(256), j8T9 = new Array(256), j8T11 = new Array(256), j8T13 = new Array(256), j8T14 = new Array(256);
for (var j8i2 = 0; j8i2 < 256; j8i2++) { j8T2[j8i2] = j8Mul(j8i2, 2); j8T3[j8i2] = j8Mul(j8i2, 3); j8T9[j8i2] = j8Mul(j8i2, 9); j8T11[j8i2] = j8Mul(j8i2, 11); j8T13[j8i2] = j8Mul(j8i2, 13); j8T14[j8i2] = j8Mul(j8i2, 14); }
var j8ExpandKey = function (key) {
    var w = [];
    for (var k0 = 0; k0 < 32; k0++) w[k0] = key[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [w[k1 - 4], w[k1 - 3], w[k1 - 2], w[k1 - 1]];
        if (k1 % 32 === 0) { var rot = [t[1], t[2], t[3], t[0]]; t = [j8S[rot[0]] ^ j8RC[k1 / 32 - 1], j8S[rot[1]], j8S[rot[2]], j8S[rot[3]]]; }
        else if (k1 % 32 === 16) { t = [j8S[t[0]], j8S[t[1]], j8S[t[2]], j8S[t[3]]]; }
        w[k1] = w[k1 - 32] ^ t[0]; w[k1 + 1] = w[k1 - 31] ^ t[1]; w[k1 + 2] = w[k1 - 30] ^ t[2]; w[k1 + 3] = w[k1 - 29] ^ t[3];
    }
    return w;
};
var j8W = [];
(function () { var kb = []; for (var q = 0; q < J8_KEY.length; q++) kb.push(J8_KEY.charCodeAt(q)); j8W = j8ExpandKey(kb); })();
var j8DecBlock = function (w, blk) {
    var s = blk.slice();
    for (var d0 = 0; d0 < 16; d0++) s[d0] ^= w[224 + d0];
    for (var dr = 13; dr >= 1; dr--) {
        for (var d1 = 0; d1 < 16; d1++) s[d1] = j8IS[s[d1]];
        for (var dRow = 1; dRow < 4; dRow++) { var ra = [s[dRow], s[dRow + 4], s[dRow + 8], s[dRow + 12]]; for (var d2 = 0; d2 < 4; d2++) s[dRow + 4 * d2] = ra[(d2 - dRow + 4) % 4]; }
        for (var d3 = 0; d3 < 16; d3++) s[d3] ^= w[dr * 16 + d3];
        for (var d4 = 0; d4 < 4; d4++) { var a0 = s[4 * d4], a1 = s[4 * d4 + 1], a2 = s[4 * d4 + 2], a3 = s[4 * d4 + 3];
            s[4 * d4] = j8T14[a0] ^ j8T11[a1] ^ j8T13[a2] ^ j8T9[a3];
            s[4 * d4 + 1] = j8T9[a0] ^ j8T14[a1] ^ j8T11[a2] ^ j8T13[a3];
            s[4 * d4 + 2] = j8T13[a0] ^ j8T9[a1] ^ j8T14[a2] ^ j8T11[a3];
            s[4 * d4 + 3] = j8T11[a0] ^ j8T13[a1] ^ j8T9[a2] ^ j8T14[a3]; }
    }
    for (var d5 = 0; d5 < 16; d5++) s[d5] = j8IS[s[d5]];
    for (var dRow2 = 1; dRow2 < 4; dRow2++) { var rb = [s[dRow2], s[dRow2 + 4], s[dRow2 + 8], s[dRow2 + 12]]; for (var d6 = 0; d6 < 4; d6++) s[dRow2 + 4 * d6] = rb[(d6 - dRow2 + 4) % 4]; }
    for (var d7 = 0; d7 < 16; d7++) s[d7] ^= w[d7];
    return s;
};
var j8EncBlock = function (w, blk) {
    var s = blk.slice();
    for (var e0 = 0; e0 < 16; e0++) s[e0] ^= w[e0];
    for (var er = 1; er <= 13; er++) {
        for (var e1 = 0; e1 < 16; e1++) s[e1] = j8S[s[e1]];
        for (var eRow = 1; eRow < 4; eRow++) { var rc = [s[eRow], s[eRow + 4], s[eRow + 8], s[eRow + 12]]; for (var e2 = 0; e2 < 4; e2++) s[eRow + 4 * e2] = rc[(e2 + eRow) % 4]; }
        for (var e3 = 0; e3 < 4; e3++) { var b0 = s[4 * e3], b1 = s[4 * e3 + 1], b2 = s[4 * e3 + 2], b3 = s[4 * e3 + 3];
            s[4 * e3] = j8T2[b0] ^ j8T3[b1] ^ b2 ^ b3;
            s[4 * e3 + 1] = b0 ^ j8T2[b1] ^ j8T3[b2] ^ b3;
            s[4 * e3 + 2] = b0 ^ b1 ^ j8T2[b2] ^ j8T3[b3];
            s[4 * e3 + 3] = j8T3[b0] ^ b1 ^ b2 ^ j8T2[b3]; }
        for (var e4 = 0; e4 < 16; e4++) s[e4] ^= w[er * 16 + e4];
    }
    for (var e5 = 0; e5 < 16; e5++) s[e5] = j8S[s[e5]];
    for (var eRow2 = 1; eRow2 < 4; eRow2++) { var rd = [s[eRow2], s[eRow2 + 4], s[eRow2 + 8], s[eRow2 + 12]]; for (var e6 = 0; e6 < 4; e6++) s[eRow2 + 4 * e6] = rd[(e6 + eRow2) % 4]; }
    for (var e7 = 0; e7 < 16; e7++) s[e7] ^= w[224 + e7];
    return s;
};
var j8B64D = function (str) { var T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; var out = []; var buf = 0, bits = 0;
    for (var i = 0; i < str.length; i++) { var v = T.indexOf(str[i]); if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } } return out; };
var j8B64E = function (bytes) { var T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; var out = '';
    for (var i = 0; i < bytes.length; i += 3) { var b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
        out += T[b0 >> 2]; out += T[((b0 & 3) << 4) | ((b1 || 0) >> 4)];
        out += (i + 1 < bytes.length) ? T[((b1 & 15) << 2) | ((b2 || 0) >> 6)] : '=';
        out += (i + 2 < bytes.length) ? T[b2 & 63] : '='; }
    return out; };
var j8Utf8D = function (bytes) { var out = '', i = 0;
    while (i < bytes.length) { var c = bytes[i++];
        if (c < 128) out += String.fromCharCode(c);
        else if (c < 224) out += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
        else if (c < 240) out += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
        else out += String.fromCharCode(((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63)); }
    return out; };
var j8Utf8E = function (str) { var out = [];
    for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i);
        if (c < 128) out.push(c);
        else if (c < 2048) { out.push(192 | (c >> 6)); out.push(128 | (c & 63)); }
        else if (c < 55296 || c > 57343) { out.push(224 | (c >> 12)); out.push(128 | ((c >> 6) & 63)); out.push(128 | (c & 63)); }
        else { var cp = 65536 + ((c & 1023) << 10) + (str.charCodeAt(++i) & 1023); out.push(240 | (cp >> 18)); out.push(128 | ((cp >> 12) & 63)); out.push(128 | ((cp >> 6) & 63)); out.push(128 | (cp & 63)); } }
    return out; };
var j8CbcDec = function (b64) {
    var ct = j8B64D(b64), iv = [];
    for (var q = 0; q < 16; q++) iv.push(J8_IV.charCodeAt(q));
    var out = [], prev = iv;
    for (var off = 0; off + 16 <= ct.length; off += 16) { var blk = ct.slice(off, off + 16), dec = j8DecBlock(j8W, blk);
        for (var r = 0; r < 16; r++) out.push(dec[r] ^ prev[r]); prev = blk; }
    var pad = out[out.length - 1]; if (pad > 0 && pad <= 16) out.length = out.length - pad;
    return j8Utf8D(out);
};
var j8CbcEnc = function (txt) {
    var bytes = j8Utf8E(txt), pad = 16 - (bytes.length % 16);
    for (var p = 0; p < pad; p++) bytes.push(pad);
    var iv = []; for (var q = 0; q < 16; q++) iv.push(J8_IV.charCodeAt(q));
    var out = [], prev = iv;
    for (var off = 0; off < bytes.length; off += 16) { var blk = [];
        for (var r = 0; r < 16; r++) blk.push(bytes[off + r] ^ prev[r]);
        var ct = j8EncBlock(j8W, blk);
        for (var r2 = 0; r2 < 16; r2++) out.push(ct[r2]); prev = ct; }
    return j8B64E(out).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
var j8Dec = function (raw) {
    var out = null;
    try { var j = JSON.parse(String(raw || '')); var x = String(j.data || '').replace(/-/g, '+').replace(/_/g, '/');
        while (x.length % 4) x += '='; out = JSON.parse(j8CbcDec(x)); } catch (e) {}
    return out;
};
var j8Enc = function (s) { return j8CbcEnc(String(s || '')); };

// 拼卡片：id 拼成完整视频 URL 再挂懒回调
var j8Card = function (it) {
    var id = String(it.id || '');
    // 站点 titlepic 是 cover.txt（data:image base64 文本），同路径 cover.jpg 才是真图
    var pic = String(it.titlepic || '').replace(/\.txt(?=[?#]|$)/, '.jpg');
    var d = {title: String(it.title || '视频'), url: $(J8_SITE + '/video/' + id).lazyRule(playFn), pic_url: pic, img: pic, col_type: 'movie_3', desc: ''};
    if (it.newstime) { try { var dt = new Date(it.newstime * 1000); d.desc = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); } catch (e) {} }
    return d;
};

// 播放回调：独立环境内联 AES-256-CBC，零外部依赖
var playFn = () => {
    var id = String(input || '');
    var im = /video[/](\d+)/.exec(id);
    if (im) id = im[1]; else { var m0 = /(\d+)/.exec(id); if (m0) id = m0[1]; }
    var out = '';
    try {
var gmul = (a, b) => { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
  var rotl = (x, n) => ((x << n) | (x >> (8 - n))) & 255;
  var gfPow = (a, n) => { var r = 1; while (n) { if (n & 1) r = gmul(r, a); a = gmul(a, a); n >>= 1; } return r; };
  var S = new Array(256), IS = new Array(256);
  for (var i = 0; i < 256; i++) { var inv = i === 0 ? 0 : gfPow(i, 254); S[i] = inv ^ rotl(inv, 1) ^ rotl(inv, 2) ^ rotl(inv, 3) ^ rotl(inv, 4) ^ 99; }
  for (var i = 0; i < 256; i++) IS[S[i]] = i;
  var RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
  var expandKey = key => { var w = []; for (var i = 0; i < 32; i++) w[i] = key[i];
    for (var i = 32; i < 240; i += 4) { var t = [w[i-4], w[i-3], w[i-2], w[i-1]];
      if (i % 32 === 0) { var rot = [t[1], t[2], t[3], t[0]]; t = [S[rot[0]] ^ RCON[i/32-1], S[rot[1]], S[rot[2]], S[rot[3]]]; }
      else if (i % 32 === 16) { t = [S[t[0]], S[t[1]], S[t[2]], S[t[3]]]; }
      w[i] = w[i-32] ^ t[0]; w[i+1] = w[i-31] ^ t[1]; w[i+2] = w[i-30] ^ t[2]; w[i+3] = w[i-29] ^ t[3];
    } return w; };
  var decBlock = (w, blk) => { var s = blk.slice(); for (var i = 0; i < 16; i++) s[i] ^= w[224+i];
    for (var rnd = 13; rnd >= 1; rnd--) {
      for (var i = 0; i < 16; i++) s[i] = IS[s[i]];
      for (var r = 1; r < 4; r++) { var rowA = [s[r], s[r+4], s[r+8], s[r+12]]; for (var c = 0; c < 4; c++) s[r+4*c] = rowA[(c-r+4)%4]; }
      for (var i = 0; i < 16; i++) s[i] ^= w[rnd*16+i];
      for (var c = 0; c < 4; c++) { var a0=s[4*c],a1=s[4*c+1],a2=s[4*c+2],a3=s[4*c+3];
        s[4*c]   = gmul(a0,14)^gmul(a1,11)^gmul(a2,13)^gmul(a3,9);
        s[4*c+1] = gmul(a0,9)^gmul(a1,14)^gmul(a2,11)^gmul(a3,13);
        s[4*c+2] = gmul(a0,13)^gmul(a1,9)^gmul(a2,14)^gmul(a3,11);
        s[4*c+3] = gmul(a0,11)^gmul(a1,13)^gmul(a2,9)^gmul(a3,14); }
    }
    for (var i = 0; i < 16; i++) s[i] = IS[s[i]];
    for (var r = 1; r < 4; r++) { var rowB = [s[r], s[r+4], s[r+8], s[r+12]]; for (var c = 0; c < 4; c++) s[r+4*c] = rowB[(c-r+4)%4]; }
    for (var i = 0; i < 16; i++) s[i] ^= w[i]; return s; };
  var b64dec = str => { var T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; var out = []; var buf = 0, bits = 0;
    for (var i = 0; i < str.length; i++) { var v = T.indexOf(str[i]); if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } } return out; };
  var utf8dec = bytes => { var out = '', i = 0;
    while (i < bytes.length) { var c = bytes[i++];
      if (c < 128) out += String.fromCharCode(c);
      else if (c < 224) out += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
      else if (c < 240) out += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      else out += String.fromCharCode(((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
    } return out; };
  
        var raw = String(fetch('https://portal.instruno.com/public1/json/video/' + id + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}}));
        var j = JSON.parse(raw);
        var x = String(j.data || '').replace(/-/g, '+').replace(/_/g, '/');
        while (x.length % 4) x += '=';
        var ct = b64dec(x);
        var K = '22946bc50fd63164b79df55070a85a92', IV = 'kaixin1234567890';
        var key = []; for (var q = 0; q < K.length; q++) key.push(K.charCodeAt(q));
        var iv = []; for (var q = 0; q < IV.length; q++) iv.push(IV.charCodeAt(q));
        var w = expandKey(key), bb = [], prev = iv.slice();
        for (var off = 0; off < ct.length; off += 16) { var blk = ct.slice(off, off + 16), dec = decBlock(w, blk);
            for (var q = 0; q < 16; q++) bb.push(dec[q] ^ prev[q]); prev = blk; }
        var pad = bb[bb.length - 1]; if (pad > 0 && pad <= 16) bb.length = bb.length - pad;
        var v = JSON.parse(utf8dec(bb));
        if (v.mp4) out = String(v.mp4); else if (v.m3u8) out = String(v.m3u8);
    } catch (e) {}
    return out;
};

// 首页：latest.json；分类：category/{id}-{page}.json
var baseParse = _ => {
    var d = [];
    var cm = String(MY_URL || '').match(/category[/](\d+)/);
    if (cm) {
        var cpg = 1;
        try { cpg = parseInt(MY_PAGE) || 1; } catch (e) {}
        var craw = '';
        try { craw = String(fetch(J8_BASE + '/category/' + cm[1] + '-' + cpg + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
        var cj = j8Dec(craw);
        if (cj && cj.data) { cj.data.forEach(function (it) { d.push(j8Card(it)); }); }
        setResult(d);
        return;
    }
    var raw = '';
    try { raw = String(fetch(J8_BASE + '/latest.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j) {
        var arr = j.latest || j.movie || [];
        arr.forEach(function (it) { d.push(j8Card(it)); });
    }
    setResult(d);
};

var cateParse = _ => {
    var d = [];
    var cls = String(MY_URL || '').match(/category[/](\d+)/);
    var id = cls ? cls[1] : '1';
    var pg = 1;
    try { pg = parseInt(MY_PAGE) || 1; } catch (e) {}
    var raw = '';
    try { raw = String(fetch(J8_BASE + '/category/' + id + '-' + pg + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j && j.data) { j.data.forEach(function (it) { d.push(j8Card(it)); }); }
    setResult(d);
};

var searchParse = _ => {
    var d = [];
    var kw = '';
    var myUrl = String(MY_URL || '');
    var km = myUrl.match(/[?&]keyword=([^&]+)/);
    if (km) kw = decodeURIComponent(km[1]);
    if (!kw && typeof input === 'string') kw = input;
    if (!kw) { setResult(d); return; }
    var pg = 1;
    try { pg = parseInt(MY_PAGE) || 1; } catch (e) {}
    var enc = j8Enc(kw);
    var raw = '';
    try { raw = String(fetch(J8_SITE + '/api/v2/search?keyword=' + enc + '&classid=0&page=' + pg, {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j && j.data) {
        j.data.forEach(function (it) {
            if (it.tbname === 'movie' || it.m3u8 !== undefined || it.id) d.push(j8Card(it));
        });
    }
    setResult(d);
};

var secParse = _ => {
    var d = [];
    var id = String(MY_URL || '').match(/(?:video|view)[/](\d+)/);
    if (!id) { var m0 = String(MY_URL || '').match(/\/(\d+)(?:\D*)$/); if (m0) id = [m0[0], m0[1]]; }
    if (!id) { setResult(d); return; }
    var raw = '';
    try { raw = String(fetch(J8_BASE + '/video/' + id[1] + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j) {
        var pic = String(j.titlepic || '').replace(/\.txt(?=[?#]|$)/, '.jpg');
        d.push({title: String(j.title || '视频'), url: String(j.mp4 || j.m3u8 || ''), pic_url: pic, img: pic, desc: j.category_name || '', col_type: 'movie_1'});
    }
    setResult(d);
};
