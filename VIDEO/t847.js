// 847ta3.com 海阔视界新版规则（首页+分类+搜索+播放）
// 全文件零块级声明，全 var；回调零外部依赖；AES 解密走 CryptoJS
var J8_BASE = 'https://portal.instruno.com/public1/json';
var J8_SITE = 'https://847ta3.com';
var J8_KEY = '22946bc50fd63164b79df55070a85a92';
var J8_IV = 'kaixin1234567890';

// 敏感词->拼音（后台静默替换，不输出）
var J8_PY = {
    '自拍视频': 'ZiPaiShiPin', '淫妻作乐': 'YinQiZuoLe', '热门探花': 'ReMenTanHua', '探花': 'TanHua',
    '国产传媒': 'GuoChanChuanMei', '无码破解': 'WuMaPoJie', '热门女优': 'ReMenNvYou', '女优': 'NvYou',
    'GIGA女战士': 'GIGANvZhanShi', '男男视频': 'NanNanShiPin', '女性向純愛': 'NvXingXiangChunAi',
    '无码中字': 'WuMaZhongZi', '熟女人妻': 'ShuNvRenQi', '美颜巨乳': 'MeiYanJuRu', '丝袜制服': 'SiWaZhiFu',
    '蕾丝边': 'LeiSiBian', '中文有码': 'ZhongWenYouMa', '欧美系列': 'OuMeiXiLie',
    '自拍偷拍': 'ZiPaiTouPai', '美腿丝袜': 'MeiTuiSiWa', '欧美色图': 'OuMeiSeTu',
    '乱伦小说': 'LuanLunXiaoShuo', '人妻小说': 'RenQiXiaoShuo', 'AI 黄剧': 'AI HuangJu',
    '开放青年': 'KaiFangQingNian', '手机视频': 'ShouJiShiPin', '动漫卡通': 'DongManKaTong'
};
var j8Name = n => {
    var s = String(n || '');
    if (J8_PY[s]) return J8_PY[s];
    return s;
};

// URL-safe base64 -> 标准 base64
var j8B64 = s => {
    var x = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (x.length % 4) x += '=';
    return x;
};

// AES-256-CBC 解密 JSON（CryptoJS）
var j8Dec = raw => {
    var out = null;
    try {
        var CryptoJS = getCryptoJS();
        var k = CryptoJS.enc.Utf8.parse(J8_KEY);
        var iv = CryptoJS.enc.Utf8.parse(J8_IV);
        var j = JSON.parse(String(raw || ''));
        var d = j.data || '';
        var pt = CryptoJS.AES.decrypt({ciphertext: CryptoJS.enc.Base64.parse(j8B64(d))}, k, {iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7});
        var txt = pt.toString(CryptoJS.enc.Utf8);
        out = JSON.parse(txt);
    } catch (e) {}
    return out;
};

// 加密关键词（搜索用）
var j8Enc = s => {
    var out = '';
    try {
        var CryptoJS = getCryptoJS();
        var k = CryptoJS.enc.Utf8.parse(J8_KEY);
        var iv = CryptoJS.enc.Utf8.parse(J8_IV);
        var c = CryptoJS.AES.encrypt(String(s || ''), k, {iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7});
        out = c.ciphertext.toString(CryptoJS.enc.Base64).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {}
    return out;
};

// 拼卡片：id/title/cover -> 详情 lazyRule 直出 mp4
var j8Card = it => {
    var d = {title: String(it.title || '视频'), url: $(String(it.id || '')).lazyRule(playFn), pic_url: String(it.titlepic || ''), img: String(it.titlepic || ''), col_type: 'movie_3', desc: ''};
    if (it.newstime) { try { var dt = new Date(it.newstime * 1000); d.desc = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); } catch (e) {} }
    return d;
};

// 播放回调：独立环境内联常量，fetch 详情 JSON -> AES 解密 -> 返回 mp4/m3u8
var playFn = () => {
    var id = String(input || '');
    var m = /(\d+)/.exec(id);
    if (m) id = m[1];
    var out = '';
    try {
var gmul = (a, b) => { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
  var rotl = (x, n) => ((x << n) | (x >> (8 - n))) & 255;
  var gfPow = (a, n) => { var r = 1; while (n) { if (n & 1) r = gmul(r, a); a = gmul(a, a); n >>= 1; } return r; };
  var S = new Array(256), IS = new Array(256);
  for (var i = 0; i < 256; i++) { var inv = i === 0 ? 0 : gfPow(i, 254); S[i] = inv ^ rotl(inv, 1) ^ rotl(inv, 2) ^ rotl(inv, 3) ^ rotl(inv, 4) ^ 99; }
  for (var i = 0; i < 256; i++) IS[S[i]] = i;
  var RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54, 108];
  // AES-256: Nk=8, Nr=14, w 长度 240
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

// 首页：latest.json
var baseParse = _ => {
    var d = [];
    // 分类切换也走 find_rule：MY_URL 含 /category/ID 时改用分类 JSON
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

// 分类：category/{fyclass}-{fypage}.json
var cateParse = _ => {
    var d = [];
    var cls = String(MY_URL || '').match(/category\/(\d+)/);
    var id = cls ? cls[1] : '1';
    var pg = 1;
    try { pg = parseInt(MY_PAGE) || 1; } catch (e) {}
    var raw = '';
    try { raw = String(fetch(J8_BASE + '/category/' + id + '-' + pg + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j && j.data) {
        j.data.forEach(function (it) { d.push(j8Card(it)); });
    }
    setResult(d);
};

// 搜索：/api/v2/search?keyword=<AES加密>&classid=0&page=<fypage>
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

// 详情兜底
var secParse = _ => {
    var d = [];
    var id = String(MY_URL || '').match(/(?:video|view)[/](\d+)/);
    if (!id) { var m0 = String(MY_URL || '').match(/\/(\d+)(?:\D*)$/); if (m0) id = [m0[0], m0[1]]; }
    if (!id) { setResult(d); return; }
    var raw = '';
    try { raw = String(fetch(J8_BASE + '/video/' + id[1] + '.json', {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    var j = j8Dec(raw);
    if (j) {
        d.push({title: String(j.title || '视频'), url: String(j.mp4 || j.m3u8 || ''), pic_url: String(j.titlepic || ''), img: String(j.titlepic || ''), desc: j.category_name || '', col_type: 'movie_1'});
    }
    setResult(d);
};
