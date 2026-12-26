// 4jvbf.com (含羞草) 海阔视界规则 v17（v16 仅域名变更：前端改 4jvbf.com，备域改 a542k.ykgkds.com）
// 铁律：全文件零 const/let；lazyRule 回调零外部依赖；请求体纯JS AES-256-CBC；封面 Java AES-128-ECB
var V4_API = 'https://a638.cyhg0.com';
var V4_API2 = 'https://a542k.ykgkds.com';
var V4_DNS = 'https://223.5.5.5/dns-query';
var V4_DIAG = '';
var V4_SITE = 'https://www.4jvbf.com';
var V4_KEY = 'B77A9FF7F323B5404902102257503C2F';
var V4_VER = 17;
// ★v12：封面改 .image() 回调方案（照 dpz.js 真机验证范本）；V4_IMG_CACHE 保留但不再用于封面
var V4_IMG_CACHE = {};

// ===== 纯 JS AES-256-CBC（主体环境零依赖，标准 base64 输出）=====
var v4Mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
var v4Rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
var v4Pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = v4Mul(r, a); a = v4Mul(a, a); n >>= 1; } return r; };
var v4S = new Array(256), v4IS = new Array(256);
for (var v4i0 = 0; v4i0 < 256; v4i0++) { var v4iv = v4i0 === 0 ? 0 : v4Pow(v4i0, 254); v4S[v4i0] = v4iv ^ v4Rot(v4iv, 1) ^ v4Rot(v4iv, 2) ^ v4Rot(v4iv, 3) ^ v4Rot(v4iv, 4) ^ 99; }
for (var v4i1 = 0; v4i1 < 256; v4i1++) v4IS[v4S[v4i1]] = v4i1;
var v4RC = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
var v4T2 = new Array(256), v4T3 = new Array(256);
for (var v4i2 = 0; v4i2 < 256; v4i2++) { v4T2[v4i2] = v4Mul(v4i2, 2); v4T3[v4i2] = v4Mul(v4i2, 3); }
var v4ExpandKey = function (key) {
    var w = [];
    for (var k0 = 0; k0 < 32; k0++) w[k0] = key[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [w[k1 - 4], w[k1 - 3], w[k1 - 2], w[k1 - 1]];
        if (k1 % 32 === 0) { var rot = [t[1], t[2], t[3], t[0]]; t = [v4S[rot[0]] ^ v4RC[k1 / 32 - 1], v4S[rot[1]], v4S[rot[2]], v4S[rot[3]]]; }
        else if (k1 % 32 === 16) { t = [v4S[t[0]], v4S[t[1]], v4S[t[2]], v4S[t[3]]]; }
        w[k1] = w[k1 - 32] ^ t[0]; w[k1 + 1] = w[k1 - 31] ^ t[1]; w[k1 + 2] = w[k1 - 30] ^ t[2]; w[k1 + 3] = w[k1 - 29] ^ t[3];
    }
    return w;
};
var v4W = [];
(function () { var kb = []; for (var q = 0; q < V4_KEY.length; q++) kb.push(V4_KEY.charCodeAt(q)); v4W = v4ExpandKey(kb); })();
var v4EncBlock = function (w, blk) {
    var s = blk.slice();
    for (var e0 = 0; e0 < 16; e0++) s[e0] ^= w[e0];
    for (var er = 1; er <= 13; er++) {
        for (var e1 = 0; e1 < 16; e1++) s[e1] = v4S[s[e1]];
        for (var eRow = 1; eRow < 4; eRow++) { var rc = [s[eRow], s[eRow + 4], s[eRow + 8], s[eRow + 12]]; for (var e2 = 0; e2 < 4; e2++) s[eRow + 4 * e2] = rc[(e2 + eRow) % 4]; }
        for (var e3 = 0; e3 < 4; e3++) { var b0 = s[4 * e3], b1 = s[4 * e3 + 1], b2 = s[4 * e3 + 2], b3 = s[4 * e3 + 3];
            s[4 * e3] = v4T2[b0] ^ v4T3[b1] ^ b2 ^ b3;
            s[4 * e3 + 1] = b0 ^ v4T2[b1] ^ v4T3[b2] ^ b3;
            s[4 * e3 + 2] = b0 ^ b1 ^ v4T2[b2] ^ v4T3[b3];
            s[4 * e3 + 3] = v4T3[b0] ^ b1 ^ b2 ^ v4T2[b3]; }
        for (var e4 = 0; e4 < 16; e4++) s[e4] ^= w[er * 16 + e4];
    }
    for (var e5 = 0; e5 < 16; e5++) s[e5] = v4S[s[e5]];
    for (var eRow2 = 1; eRow2 < 4; eRow2++) { var rd = [s[eRow2], s[eRow2 + 4], s[eRow2 + 8], s[eRow2 + 12]]; for (var e6 = 0; e6 < 4; e6++) s[eRow2 + 4 * e6] = rd[(e6 + eRow2) % 4]; }
    for (var e7 = 0; e7 < 16; e7++) s[e7] ^= w[224 + e7];
    return s;
};
var v4B64E = function (bytes) { var T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; var out = '';
    for (var i = 0; i < bytes.length; i += 3) { var b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
        out += T[b0 >> 2]; out += T[((b0 & 3) << 4) | ((b1 || 0) >> 4)];
        out += (i + 1 < bytes.length) ? T[((b1 & 15) << 2) | ((b2 || 0) >> 6)] : '=';
        out += (i + 2 < bytes.length) ? T[b2 & 63] : '='; }
    return out; };
var v4Utf8E = function (str) { var out = [];
    for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i);
        if (c < 128) out.push(c);
        else if (c < 2048) { out.push(192 | (c >> 6)); out.push(128 | (c & 63)); }
        else if (c < 55296 || c > 57343) { out.push(224 | (c >> 12)); out.push(128 | ((c >> 6) & 63)); out.push(128 | (c & 63)); }
        else { var cp = 65536 + ((c & 1023) << 10) + (str.charCodeAt(++i) & 1023); out.push(240 | (cp >> 18)); out.push(128 | ((cp >> 12) & 63)); out.push(128 | ((cp >> 6) & 63)); out.push(128 | (cp & 63)); } }
    return out; };
var v4Aes = function (txt) {
    var bytes = v4Utf8E(String(txt)), pad = 16 - (bytes.length % 16);
    for (var p = 0; p < pad; p++) bytes.push(pad);
    var iv = []; for (var q = 0; q < 16; q++) iv.push(V4_KEY.charCodeAt(q));
    var out = [], prev = iv;
    for (var off = 0; off < bytes.length; off += 16) { var blk = [];
        for (var r = 0; r < 16; r++) blk.push(bytes[off + r] ^ prev[r]);
        var ct = v4EncBlock(v4W, blk);
        for (var r2 = 0; r2 < 16; r2++) out.push(ct[r2]); prev = ct; }
    return v4B64E(out);
};
// ===== 封面专用：手写 AES-128-ECB/PKCS5 解密（复用请求层 v4Mul/v4S/v4IS/v4RC/v4Rot/v4Pow，零外部依赖）=====
var v4B64D = function (str) {
    var out = [], buf = 0, bits = 0;
    for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        if (ch === '=') break;
        var v = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(ch);
        if (v < 0) continue;
        buf = (buf << 6) | v; bits += 6;
        if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); }
    }
    return out;
};
var v4ExpandKey128 = function (kb) {
    var w = [];
    for (var i = 0; i < 4; i++) w[i] = [kb[4 * i], kb[4 * i + 1], kb[4 * i + 2], kb[4 * i + 3]];
    for (var i2 = 4; i2 < 44; i2++) {
        var t = w[i2 - 1].slice();
        if (i2 % 4 === 0) { t = [v4S[t[1]], v4S[t[2]], v4S[t[3]], v4S[t[0]]]; t[0] ^= v4RC[i2 / 4 - 1]; }
        var p = w[i2 - 4];
        w[i2] = [t[0] ^ p[0], t[1] ^ p[1], t[2] ^ p[2], t[3] ^ p[3]];
    }
    return w;
};
var v4RoundKey = function (w, r) {
    var k = [];
    for (var c = 0; c < 4; c++) for (var b = 0; b < 4; b++) k[4 * c + b] = w[4 * r + c][b];
    return k;
};
var v4InvShiftRows = function (s) {
    for (var row = 1; row < 4; row++) { var rc = [s[row], s[row + 4], s[row + 8], s[row + 12]]; for (var c = 0; c < 4; c++) s[row + 4 * c] = rc[(c + 4 - row) % 4]; }
};
var v4InvMixColumns = function (s) {
    for (var c = 0; c < 4; c++) {
        var i = 4 * c, a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
        s[i]     = v4Mul(a0, 14) ^ v4Mul(a1, 11) ^ v4Mul(a2, 13) ^ v4Mul(a3, 9);
        s[i + 1] = v4Mul(a0, 9)  ^ v4Mul(a1, 14) ^ v4Mul(a2, 11) ^ v4Mul(a3, 13);
        s[i + 2] = v4Mul(a0, 13) ^ v4Mul(a1, 9)  ^ v4Mul(a2, 14) ^ v4Mul(a3, 11);
        s[i + 3] = v4Mul(a0, 11) ^ v4Mul(a1, 13) ^ v4Mul(a2, 9)  ^ v4Mul(a3, 14);
    }
};
var v4DecBlock = function (w, blk) {
    var s = blk.slice();
    var rk = v4RoundKey(w, 10);
    for (var i = 0; i < 16; i++) s[i] ^= rk[i];
    for (var r = 9; r >= 1; r--) {
        v4InvShiftRows(s);
        for (var a = 0; a < 16; a++) s[a] = v4IS[s[a]];
        rk = v4RoundKey(w, r);
        for (var b = 0; b < 16; b++) s[b] ^= rk[b];
        v4InvMixColumns(s);
    }
    v4InvShiftRows(s);
    for (var c = 0; c < 16; c++) s[c] = v4IS[s[c]];
    rk = v4RoundKey(w, 0);
    for (var d = 0; d < 16; d++) s[d] ^= rk[d];
    return s;
};
// 输入 base64 文本 + hex key 字符串，输出明文字符串（自动去 PKCS5）
var v4Aes128EcbDec = function (b64text, keyHex) {
    var kb = []; for (var q = 0; q < keyHex.length; q++) kb.push(keyHex.charCodeAt(q));
    var w = v4ExpandKey128(kb);
    var ct = v4B64D(b64text);
    var out = [];
    for (var off = 0; off < ct.length; off += 16) {
        var blk = []; for (var j = 0; j < 16; j++) blk.push(ct[off + j]);
        var p = v4DecBlock(w, blk);
        for (var k = 0; k < 16; k++) out.push(p[k]);
    }
    var pad = out[out.length - 1];
    if (pad >= 1 && pad <= 16) out = out.slice(0, out.length - pad);
    var s = ''; for (var m = 0; m < out.length; m++) s += String.fromCharCode(out[m] & 255);
    return s;
};
var v4Req = function (host, path, body) {
    var bj = body;
    var binfo = bj ? ('ed=' + String(bj.endata || '').length + ',et=' + String(bj.ents || '').length) : ('body=' + String(body).slice(0,40));
    var raw = '';
    try {
        raw = fetch(host + path, {headers: {'Content-Type': 'application/json', 'Did': '1', 'source': '1', 'isShortChain': ''}, body: body, method: 'POST'});
    } catch (e) { V4_DIAG = 'FETCH_ERR ' + String(e.message || e); return null; }
    var j = null;
    try { j = JSON.parse(String(raw)); } catch (e) { V4_DIAG = 'RAW ' + String(raw).slice(0, 60); return null; }
    if (!j || j.code !== 0) { V4_DIAG = 'CODE ' + (j ? j.code : '?') + ' ' + (j ? j.msg : '') + ' [' + binfo + ']'; return null; }
    return j.data;
};
var v4Api = function (path, data) {
    V4_DIAG = '';
    var now = Math.floor(new Date().getTime() / 1000) - 28800;
    var bodyObj = {endata: v4Aes(JSON.stringify(data || {})), ents: v4Aes(String(now))};
    var r = v4Req(V4_API, path, bodyObj);
    if (!r) { var d1 = V4_DIAG; r = v4Req(V4_API2, path, bodyObj); if (!r) V4_DIAG = d1 + ' | BAK ' + V4_DIAG; }
    return r || {};
};

// ===== 封面解密 v12：照抄 dpz.js 真机验证的 image 回调方案 =====
// 回调契约：input(InputStream,含base64文本字节) -> 返回解密后JPEG的InputStream
// 铁律：箭头函数 / 零外部变量 / 禁 && / Java原生Cipher / 红蓝诊断块 / 单行化由挂载处完成
var v4ImgDecodeFn = _ => {
    try {
        var v4Ji = new JavaImporter();
        v4Ji.importPackage(Packages.com.example.hikerview.utils);
        v4Ji.importPackage(Packages.javax.crypto);
        v4Ji.importPackage(Packages.javax.crypto.spec);
        with (v4Ji) {
            var v4Mark = v4Hex => { try { var v4Mb = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 69); for (var v4Mi = 0; v4Mi < 69; v4Mi++) v4Mb[v4Mi] = parseInt(v4Hex.substr(v4Mi * 2, 2), 16); return FileUtil.toInputStream(v4Mb); } catch (v4Me) { return input; } };
            try {
                var v4Raw = FileUtil.toBytes(input);
                if (!v4Raw || v4Raw.length < 32) return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082');
                // Java 原生 base64 解码：base64文本字节 -> 密文字节（对齐 dpz，避免纯JS逐字符超时）
                var v4Ct = Packages.android.util.Base64.decode(v4Raw, 0);
                if (!v4Ct || v4Ct.length < 32) return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63e86660000001a5008c1efa3c2a0000000049454e44ae426082');
                var v4Key = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                var v4Ks = '46cc793c53dc451b';
                for (var v4Ki = 0; v4Ki < 16; v4Ki++) v4Key[v4Ki] = v4Ks.charCodeAt(v4Ki);
                var v4Cip = Cipher.getInstance('AES/ECB/PKCS5Padding');
                v4Cip.init(Cipher.DECRYPT_MODE, new SecretKeySpec(v4Key, 'AES'));
                var v4P = v4Cip.doFinal(v4Ct);
                var v4Plain = new java.lang.String(v4P, 'UTF-8');
                var v4Comma = v4Plain.indexOf(',');
                if (v4Comma < 0) return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c636060f80f00010301000889c2ec0000000049454e44ae426082');
                // Java 原生 base64 解码：data URI 的 JPEG 部分 -> JPEG 字节
                var v4Jpg = Packages.android.util.Base64.decode(v4Plain.substring(v4Comma + 1), 0);
                if (!v4Jpg || v4Jpg.length < 32) return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8ff9f010004ff01ff5d7d02870000000049454e44ae426082');
                var v4A = v4Jpg[0] & 255, v4B = v4Jpg[1] & 255, v4C = v4Jpg[2] & 255;
                var v4Ok = 0;
                if (v4A === 255) { if (v4B === 216) { if (v4C === 255) v4Ok = 1; } }
                if (v4A === 137) { if (v4B === 80) { if (v4C === 78) v4Ok = 1; } }
                if (v4Ok === 1) return FileUtil.toInputStream(v4Jpg);
                return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c6358a0f00100031401b1e12536620000000049454e44ae426082');
            } catch (v4Err) { return v4Mark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8dfc300000419018cef41bc230000000049454e44ae426082'); }
        }
    } catch (v4Err2) { return input; }
    return input;
};

// ===== 封面 v12：$(url).image(fn) 生成 @js= 解密链接，海阔异步加载时回调解密 =====
var v4Pic = function (u) {
    var p = String(u || '');
    if (!p) return '';
    // cache-buster：换海阔图片缓存 key，破早期裂图缓存（dpz.js 已验证）
    var pv = p;
    if (pv.indexOf('?') < 0) pv = pv + '?v=17'; else pv = pv + '&v=17';
    try {
        var linked = String($(pv).image(v4ImgDecodeFn)).replace(/\s*\n\s*/g, ' ');
        if (linked && linked.indexOf('@js=') >= 0) return linked;
    } catch (e) {}
    return p;
};

// ===== 卡片：列表项 -> 海阔卡片 =====
var v4Card = function (it) {
    var id = String(it.id || '');
    var pic = v4Pic(it.coverImgUrl || it.coverImgUrlVertical || '');
    var d = {title: String(it.name || '视频'), url: $(V4_SITE + '/play/video/' + id).lazyRule(v4PlayFn), pic_url: pic, img: pic, col_type: 'movie_3', desc: 'v' + V4_VER};
    if (it.addTime) d.desc += ' ' + String(it.addTime).slice(0, 10);
    return d;
};

// ===== 分类与分页：fyclass = 分类标识，fypage = 页码 =====
// 分类标识：new / ty4 / ty11 / ty17 / ty23 / ty29 / pkg / gather
var v4ListParam = function (cls, page) {
    var p = {page: page, length: 20, offset: (page - 1) * 20, typeIds: [], orderType: 1, payType: [3, 4], tagIds: [], subTagIds: [], subTypeIds: []};
    if (cls === 'new') { p.orderType = 1; p.payType = [3, 4]; }
    else if (cls.indexOf('ty') === 0) {
        var tid = parseInt(cls.slice(2), 10);
        p.typeIds = [tid]; p.orderType = 7;
        var subs = {4: [5,6,7,8,9,10], 11: [12,13,14,15,16], 17: [18,19,20,21,22,32], 23: [24,25,26,27,28,37], 29: [30,31,33,34]};
        p.subTypeIds = subs[tid] || [];
    }
    return p;
};
var baseParse = _ => {
    var d = [];
    var u = String(MY_URL || '');
    var cm = u.match(/\/v4\/([^/]+)\/(\d+)/);
    var cls = cm ? cm[1] : 'new';
    var page = cm ? parseInt(cm[2], 10) : 1;
    if (!page || page < 1) page = 1;
    if (cls === 'pkg') {
        var pk = v4Api('/videoPackage/getList', {page: page, length: 20});
        var pl = pk.list || [];
        for (var pi = 0; pi < pl.length; pi++) {
            var it = pl[pi];
            var pic = v4Pic(it.coverImgUrl || '');
            d.push({title: String(it.name || '量贩'), url: V4_SITE + '/videoPackageDet/' + it.videoPackageId, pic_url: pic, img: pic, col_type: 'movie_3', desc: 'v' + V4_VER + ' 量贩 ' + (it.videoCount || 0) + '部'});
        }
        setResult(d); return;
    }
    if (cls === 'gather') {
        var gd = v4Api('/gather/getList', {page: page, length: 20, gatherType: 1});
        var gl = gd.list || [];
        for (var gi = 0; gi < gl.length; gi++) {
            var gt = gl[gi];
            var gpic = v4Pic(gt.coverImgUrl || '');
            d.push({title: String(gt.name || '合集'), url: V4_SITE + '/gather/' + (gt.gatherId || gt.id), pic_url: gpic, img: gpic, col_type: 'movie_3', desc: 'v' + V4_VER + ' 合集'});
        }
        setResult(d); return;
    }
    // ===== v15：专题列表（一级）—— 卡片给裸URL进secParse，展开subjectId视频 =====
    if (cls === 'topic') {
        var tj = v4Api('/subject/list', {page: page, length: 20});
        var tl = tj.list || [];
        for (var ti = 0; ti < tl.length; ti++) {
            var st = tl[ti]; var sid = st.id; if (!sid) continue;
            var spic = v4Pic(st.coverImgUrl || st.backgroundImgUrl || '');
            d.push({title: String(st.name || '专题'), url: V4_SITE + '/topic/' + sid + '/fypage', pic_url: spic, img: spic, col_type: 'movie_3', desc: 'v17 专题 ' + String(st.description || '').slice(0,60)});
        }
        setResult(d); return;
    }
    // ===== v15：传媒列表（一级）—— 11个传媒公司tag，卡片给裸URL进secParse =====
    if (cls === 'media') {
        var mts = [['兔子先生',1],['麻豆传媒',2],['精东影业',3],['天美传媒',4],['蜜桃传媒',5],['星空传媒',6],['水果派',7],['JVID传媒',8],['佳丽传媒',9],['其他传媒',10],['91制片厂',11]];
        var mi = (page - 1) * 20;
        for (var mk = 0; mk < mts.length; mk++) {
            var mn = mts[mk][0], mt = mts[mk][1];
            d.push({title: mn, url: V4_SITE + '/media/' + mt + '/fypage', col_type: 'text_2', desc: 'v17 传媒 · 点开看视频'});
        }
        setResult(d); return;
    }
    var list = v4Api('/videos/getList', v4ListParam(cls, page));
    var arr = list.list || [];
    for (var i = 0; i < arr.length; i++) d.push(v4Card(arr[i]));
    if (!d.length) d.push({title: '诊断：' + (V4_DIAG || '接口返回空'), desc: 'v10 ' + (V4_DIAG || '无数据'), col_type: 'text_2'});
    setResult(d);
};

// ===== 搜索：globalSearch type=1，data.infos =====
var searchParse = _ => {
    var d = [], kw = '';
    try {
        var km = String(MY_URL || '').match(/[?&]keyword=([^&]+)/);
        if (km) kw = decodeURIComponent(km[1]);
    } catch (e) {}
    if (!kw && typeof input === 'string') kw = input;
    if (!kw) { setResult(d); return; }
    var page = (MY_PAGE && MY_PAGE > 1) ? MY_PAGE : 1;
    var res = v4Api('/base/globalSearch', {page: page, length: 20, type: 1, key: kw, orderType: 1, orderMode: null});
    var arr = res.infos || [];
    for (var i = 0; i < arr.length; i++) d.push(v4Card(arr[i]));
    if (!d.length) d.push({title: '诊断：' + (V4_DIAG || '搜索无结果'), desc: 'v10 ' + (V4_DIAG || '无数据'), col_type: 'text_2'});
    setResult(d);
};

// ===== v16：二级列表页码（修复：旧版把 id 当页码，专题/传媒全错）=====
// 双保险：①URL 显式页码段 /topic/{sid}/{page} 或 /media/{tag}/{page}（卡片带 /fypage 占位符，海阔翻页替换）
//        ②MY_PAGE 兜底（手册：第一页1，第二页2）。绝不从 id 段取页码。
var pageNo = function (u) {
    var s = String(u || '');
    var mp = s.match(/\/(?:topic|media)\/\d+\/(\d+)(?:\?|$|\/)/);
    if (mp) { var n1 = parseInt(mp[1], 10); if (n1 > 0) return n1; }
    try { if (MY_PAGE && parseInt(MY_PAGE, 10) > 0) return parseInt(MY_PAGE, 10); } catch (e) {}
    return 1;
};

// ===== 详情：影片信息 + 试看/解锁播放 =====
var secParse = _ => {
    var d = [];
    var u = String(MY_URL || '');
    // ===== v14：量贩/合集二级目录（对齐 dpz 排行榜：只展开子链接,不聚合）=====
    var pm = u.match(/\/videoPackageDet\/(\d+)/);
    if (pm) {
        var det = v4Api('/videoPackage/getDetail', {videoPackageId: parseInt(pm[1],10)});
        var info = det.info || {};
        var vs = info.videos || [];
        var out = [{title: '量贩：' + String(info.name||''), desc: vs.length + '部 · ' + String(info.description||'').slice(0,80), col_type:'text_2'}];
        for (var pi=0; pi<vs.length; pi++) { var it=vs[pi]; if(!it.id) continue;
            var pic = v4Pic(it.coverImgUrl || '');
            out.push({title: String(it.name||'视频'), url: $(V4_SITE+'/play/video/'+it.id).lazyRule(v4PlayFn), pic_url:pic, img:pic, desc:'v14 点开播放', col_type:'movie_3'}); }
        setResult(out); return;
    }
    var gm = u.match(/\/gather\/(\d+)/);
    if (gm) {
        var det2 = v4Api('/gather/getDetail', {gatherId: parseInt(gm[1],10)});
        var info2 = det2.info || {};
        var vs2 = det2.list || info2.videos || [];
        var out2 = [{title: '合集：' + String(info2.name||''), desc: vs2.length + '部', col_type:'text_2'}];
        for (var gi=0; gi<vs2.length; gi++) { var it2=vs2[gi]; var vid=it2.id||it2.videoId; if(!vid) continue;
            var pic2 = v4Pic(it2.coverImgUrl || '');
            out2.push({title: String(it2.name||'视频'), url: $(V4_SITE+'/play/video/'+vid).lazyRule(v4PlayFn), pic_url:pic2, img:pic2, desc:'v14 点开播放', col_type:'movie_3'}); }
        setResult(out2); return;
    }
    // ===== v15：专题二级 —— /topic/{subjectId} 展开该专题视频 =====
    var tp = u.match(/\/topic\/(\d+)/);
    if (tp) {
        var tpn = pageNo(u);
        var tv = v4Api('/videos/getList', {page: tpn, length: 20, offset: (tpn-1)*20, orderType: 8, subjectId: parseInt(tp[1],10)});
        var tarr = tv.list || [];
        var tout = [{title: '专题视频 · 第' + tpn + '页', desc: 'v17 page=' + tpn + ' offset=' + ((tpn-1)*20) + ' MY_PAGE=' + (typeof MY_PAGE === 'undefined' ? '-' : MY_PAGE) + ' 本页' + tarr.length + '部', col_type:'text_2'}];
        if (!tarr.length) tout.push({title: '诊断：专题空', desc: 'v17 ' + (V4_DIAG || ('sid=' + tp[1] + ' page=' + tpn)), col_type:'text_2'});
        for (var tvi=0; tvi<tarr.length; tvi++) { var tvit=tarr[tvi]; if(!tvit.id) continue;
            var tpic = v4Pic(tvit.coverImgUrl || '');
            tout.push({title: String(tvit.name||'视频'), url: $(V4_SITE+'/play/video/'+tvit.id).lazyRule(v4PlayFn), pic_url:tpic, img:tpic, desc:'v17 点开播放', col_type:'movie_3'}); }
        setResult(tout); return;
    }
    // ===== v15：传媒二级 —— /media/{tagId} 展开该传媒公司视频 =====
    var md = u.match(/\/media\/(\d+)/);
    if (md) {
        var mpn = pageNo(u);
        var mv = v4Api('/videos/getList', {page: mpn, length: 20, offset: (mpn-1)*20, typeIds:[], orderType:3, payType:[1,3,4], tagIds:[parseInt(md[1],10)], subTagIds:[], subTypeIds:[]});
        var marr = mv.list || [];
        var mout = [{title: '传媒视频 · 第' + mpn + '页', desc: 'v17 page=' + mpn + ' offset=' + ((mpn-1)*20) + ' MY_PAGE=' + (typeof MY_PAGE === 'undefined' ? '-' : MY_PAGE) + ' 本页' + marr.length + '部', col_type:'text_2'}];
        if (!marr.length) mout.push({title: '诊断：传媒空', desc: 'v17 ' + (V4_DIAG || ('tag=' + md[1] + ' page=' + mpn)), col_type:'text_2'});
        for (var mvi=0; mvi<marr.length; mvi++) { var mvit=marr[mvi]; if(!mvit.id) continue;
            var mpic = v4Pic(mvit.coverImgUrl || '');
            mout.push({title: String(mvit.name||'视频'), url: $(V4_SITE+'/play/video/'+mvit.id).lazyRule(v4PlayFn), pic_url:mpic, img:mpic, desc:'v17 点开播放', col_type:'movie_3'}); }
        setResult(mout); return;
    }
    var im = u.match(/\/play\/video\/(\d+)/);
    if (!im) { setResult(d); return; }
    var id = im[1];
    var info = (v4Api('/videos/getInfo', {videoSort: 1, videoId: parseInt(id, 10), id: parseInt(id, 10)}) || {}).info || {};
    var pic = v4Pic(info.coverImgUrl || '');
    d.push({title: String(info.name || '视频'), url: u, pic_url: pic, img: pic, desc: 'v' + V4_VER + ' ' + String(info.description || '').slice(0, 80), col_type: 'movie_1'});
    // ===== v11 诊断：主体环境调 getPreUrl，把解析出的中间结果显示在详情页 =====
    try {
        var pre = v4Api('/videos/getPreUrl', {videoId: parseInt(id, 10)});
        var preUrl = String((pre && pre.url) || '');
        var diagBase = preUrl.split('?')[0];
        var diagSign = '';
        var diagParts = preUrl.indexOf('?') >= 0 ? preUrl.split('?')[1].split('&') : [];
        for (var di = 0; di < diagParts.length; di++) {
            if (diagParts[di].indexOf('sign=') === 0) { diagSign = diagParts[di]; break; }
        }
        d.push({title: '🔍[1]接口原始URL', desc: 'v11 ' + preUrl.slice(0, 260), col_type: 'text_2'});
        d.push({title: '🔍[2]只sign处理后URL', desc: 'v11 ' + (diagBase + '?' + diagSign).slice(0, 260), col_type: 'text_2'});
    } catch (de) {
        d.push({title: '🔍诊断取值失败', desc: 'v11 ' + String(de.message || de).slice(0, 160), col_type: 'text_2'});
    }
    d.push({title: '▶测试① 只sign(油猴版)', url: $(u + '?diag=0').lazyRule(v4PlayDiagFn), desc: 'v11 点它测试', col_type: 'text_2'});
    d.push({title: '▶测试② 完整原参数', url: $(u + '?diag=1').lazyRule(v4PlayDiagFn), desc: 'v11 点它测试', col_type: 'text_2'});
    d.push({title: '▶测试③ sign+rSign', url: $(u + '?diag=2').lazyRule(v4PlayDiagFn), desc: 'v11 点它测试', col_type: 'text_2'});
    d.push({title: '▶测试④ cacheM3u8包装', url: $(u + '?diag=3').lazyRule(v4PlayDiagFn), desc: 'v11 点它测试', col_type: 'text_2'});
    d.push({title: '▶ 播放（原v10逻辑）', url: $(u).lazyRule(v4PlayFn), desc: 'v11 对照', col_type: 'text_2'});
    setResult(d);
};

// ===== 播放回调：getPreUrl -> 去掉 start/end/rSign，只留 sign -> 完整 m3u8 =====
var v4PlayFn = function () {
    var KEY = 'B77A9FF7F323B5404902102257503C2F';
    var V4API = 'https://a638.cyhg0.com';
    var mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
    var rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
    var pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = mul(r, a); a = mul(a, a); n >>= 1; } return r; };
    var S = new Array(256), RC = [1,2,4,8,16,32,64,128,27,54], T2 = new Array(256), T3 = new Array(256);
    for (var i0 = 0; i0 < 256; i0++) { var iv0 = i0 === 0 ? 0 : pow(i0, 254); S[i0] = iv0 ^ rot(iv0,1) ^ rot(iv0,2) ^ rot(iv0,3) ^ rot(iv0,4) ^ 99; }
    for (var i2 = 0; i2 < 256; i2++) { T2[i2] = mul(i2,2); T3[i2] = mul(i2,3); }
    var W = [], kb = [];
    for (var q0 = 0; q0 < 32; q0++) kb.push(KEY.charCodeAt(q0));
    for (var k0 = 0; k0 < 32; k0++) W[k0] = kb[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [W[k1-4], W[k1-3], W[k1-2], W[k1-1]];
        if (k1 % 32 === 0) { var rr = [t[1],t[2],t[3],t[0]]; t = [S[rr[0]]^RC[k1/32-1], S[rr[1]], S[rr[2]], S[rr[3]]]; }
        else if (k1 % 32 === 16) { t = [S[t[0]],S[t[1]],S[t[2]],S[t[3]]]; }
        W[k1]=W[k1-32]^t[0]; W[k1+1]=W[k1-31]^t[1]; W[k1+2]=W[k1-30]^t[2]; W[k1+3]=W[k1-29]^t[3];
    }
    var encBlk = function (blk) {
        var s = blk.slice();
        for (var a0 = 0; a0 < 16; a0++) s[a0] ^= W[a0];
        for (var er = 1; er <= 13; er++) {
            for (var a1 = 0; a1 < 16; a1++) s[a1] = S[s[a1]];
            for (var row = 1; row < 4; row++) { var rc = [s[row],s[row+4],s[row+8],s[row+12]]; for (var a2 = 0; a2 < 4; a2++) s[row+4*a2] = rc[(a2+row)%4]; }
            for (var a3 = 0; a3 < 4; a3++) { var b0=s[4*a3],b1=s[4*a3+1],b2=s[4*a3+2],b3=s[4*a3+3];
                s[4*a3]=T2[b0]^T3[b1]^b2^b3; s[4*a3+1]=b0^T2[b1]^T3[b2]^b3; s[4*a3+2]=b0^b1^T2[b2]^T3[b3]; s[4*a3+3]=T3[b0]^b1^b2^T2[b3]; }
            for (var a4 = 0; a4 < 16; a4++) s[a4] ^= W[er*16+a4];
        }
        for (var a5 = 0; a5 < 16; a5++) s[a5] = S[s[a5]];
        for (var row2 = 1; row2 < 4; row2++) { var rd = [s[row2],s[row2+4],s[row2+8],s[row2+12]]; for (var a6 = 0; a6 < 4; a6++) s[row2+4*a6] = rd[(a6+row2)%4]; }
        for (var a7 = 0; a7 < 16; a7++) s[a7] ^= W[224+a7];
        return s;
    };
    var b64 = function (bytes) { var T='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o='';
        for (var i=0;i<bytes.length;i+=3) { var x=bytes[i],y=bytes[i+1],z=bytes[i+2];
            o+=T[x>>2]; o+=T[((x&3)<<4)|((y||0)>>4)]; o+=(i+1<bytes.length)?T[((y&15)<<2)|((z||0)>>6)]:'='; o+=(i+2<bytes.length)?T[z&63]:'='; }
        return o; };
    var utf8 = function (str) { var o=[]; for (var i=0;i<str.length;i++) { var c=str.charCodeAt(i);
        if (c<128) o.push(c); else if (c<2048) {o.push(192|(c>>6));o.push(128|(c&63));}
        else if (c<55296||c>57343) {o.push(224|(c>>12));o.push(128|((c>>6)&63));o.push(128|(c&63));}
        else {var cp=65536+((c&1023)<<10)+(str.charCodeAt(++i)&1023);o.push(240|(cp>>18));o.push(128|((cp>>12)&63));o.push(128|((cp>>6)&63));o.push(128|(cp&63));} } return o; };
    var aes = function (txt) { var bytes=utf8(String(txt)), pad=16-(bytes.length%16);
        for (var p=0;p<pad;p++) bytes.push(pad);
        var iv=[]; for (var q=0;q<16;q++) iv.push(KEY.charCodeAt(q));
        var out=[], prev=iv;
        for (var off=0;off<bytes.length;off+=16) { var blk=[]; for (var r=0;r<16;r++) blk.push(bytes[off+r]^prev[r]);
            var ct=encBlk(blk); for (var r2=0;r2<16;r2++) out.push(ct[r2]); prev=ct; }
        return b64(out); };
    try {
        var url = String(input || '');
        var mm = url.match(/\/play\/video\/(\d+)/);
        if (!mm) return '';
        var id = parseInt(mm[1], 10);
        var now = Math.floor(new Date().getTime()/1000) - 28800;
        var body = {endata: aes(JSON.stringify({videoId: id})), ents: aes(String(now))};
        var j = null, raw = '';
        var hosts = [V4API, 'https://a542k.ykgkds.com'];
        for (var hi = 0; hi < hosts.length; hi++) {
            try {
                // 铁律：body 必须传对象（与主体环境一致），传字符串会被当 form 导致 5001
                raw = fetch(hosts[hi] + '/videos/getPreUrl', {headers: {'Content-Type':'application/json','Did':'1','source':'1','isShortChain':''}, body: body, method: 'POST'});
                j = JSON.parse(String(raw));
            } catch (e) { j = null; }
            try { log('[v4df4] play resp=' + JSON.stringify(j)); } catch (le) {}
            if (j && j.code === 0 && j.data && j.data.url) break;
        }
        try { log('[v4df4] play urlNonEmpty=' + !!(j && j.data && j.data.url)); } catch (le) {}
        if (!j || j.code !== 0 || !j.data || !j.data.url) {
            var diag = 'code=' + (j ? j.code : 'null') + ',raw=' + String(raw).slice(0, 40);
            return 'https://www.4jvbf.com/play-error?d=' + encodeURIComponent(diag);
        }
        // 步骤2：完全照抄油猴脚本 dealVideoAddress——只保留 sign 一个参数
        var shikanVideoUrl = j.data.url;
        var videoParam = shikanVideoUrl.split('&');
        var paramOne = '';
        for (var tmp = 0; tmp < videoParam.length; tmp++) {
            if (videoParam[tmp].indexOf('sign') !== -1) { paramOne = videoParam[tmp]; break; }
        }
        var videoBase = shikanVideoUrl.split('?')[0] + '?' + paramOne;
        try { log('[v4df4] dealVideoAddress url=' + videoBase); } catch (le) {}
        return videoBase;
    } catch (e) { return ''; }
};

// ===== v11 诊断播放：一个函数 + ?diag=N 标记，四种处理方式真机逐个测试 =====
var v4PlayDiagFn = function () {
    var KEY = 'B77A9FF7F323B5404902102257503C2F';
    var V4API = 'https://a638.cyhg0.com';
    var mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
    var rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
    var pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = mul(r, a); a = mul(a, a); n >>= 1; } return r; };
    var S = new Array(256), RC = [1,2,4,8,16,32,64,128,27,54], T2 = new Array(256), T3 = new Array(256);
    for (var i0 = 0; i0 < 256; i0++) { var iv0 = i0 === 0 ? 0 : pow(i0, 254); S[i0] = iv0 ^ rot(iv0,1) ^ rot(iv0,2) ^ rot(iv0,3) ^ rot(iv0,4) ^ 99; }
    for (var i2 = 0; i2 < 256; i2++) { T2[i2] = mul(i2,2); T3[i2] = mul(i2,3); }
    var W = [], kb = [];
    for (var q0 = 0; q0 < 32; q0++) kb.push(KEY.charCodeAt(q0));
    for (var k0 = 0; k0 < 32; k0++) W[k0] = kb[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [W[k1-4], W[k1-3], W[k1-2], W[k1-1]];
        if (k1 % 32 === 0) { var rr = [t[1],t[2],t[3],t[0]]; t = [S[rr[0]]^RC[k1/32-1], S[rr[1]], S[rr[2]], S[rr[3]]]; }
        else if (k1 % 32 === 16) { t = [S[t[0]],S[t[1]],S[t[2]],S[t[3]]]; }
        W[k1]=W[k1-32]^t[0]; W[k1+1]=W[k1-31]^t[1]; W[k1+2]=W[k1-30]^t[2]; W[k1+3]=W[k1-29]^t[3];
    }
    var encBlk = function (blk) {
        var s = blk.slice();
        for (var a0 = 0; a0 < 16; a0++) s[a0] ^= W[a0];
        for (var er = 1; er <= 13; er++) {
            for (var a1 = 0; a1 < 16; a1++) s[a1] = S[s[a1]];
            for (var row = 1; row < 4; row++) { var rc = [s[row],s[row+4],s[row+8],s[row+12]]; for (var a2 = 0; a2 < 4; a2++) s[row+4*a2] = rc[(a2+row)%4]; }
            for (var a3 = 0; a3 < 4; a3++) { var b0=s[4*a3],b1=s[4*a3+1],b2=s[4*a3+2],b3=s[4*a3+3];
                s[4*a3]=T2[b0]^T3[b1]^b2^b3; s[4*a3+1]=b0^T2[b1]^T3[b2]^b3; s[4*a3+2]=b0^b1^T2[b2]^T3[b3]; s[4*a3+3]=T3[b0]^b1^b2^T2[b3]; }
            for (var a4 = 0; a4 < 16; a4++) s[a4] ^= W[er*16+a4];
        }
        for (var a5 = 0; a5 < 16; a5++) s[a5] = S[s[a5]];
        for (var row2 = 1; row2 < 4; row2++) { var rd = [s[row2],s[row2+4],s[row2+8],s[row2+12]]; for (var a6 = 0; a6 < 4; a6++) s[row2+4*a6] = rd[(a6+row2)%4]; }
        for (var a7 = 0; a7 < 16; a7++) s[a7] ^= W[224+a7];
        return s;
    };
    var b64 = function (bytes) { var T='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o='';
        for (var i=0;i<bytes.length;i+=3) { var x=bytes[i],y=bytes[i+1],z=bytes[i+2];
            o+=T[x>>2]; o+=T[((x&3)<<4)|((y||0)>>4)]; o+=(i+1<bytes.length)?T[((y&15)<<2)|((z||0)>>6)]:'='; o+=(i+2<bytes.length)?T[z&63]:'='; }
        return o; };
    var utf8 = function (str) { var o=[]; for (var i=0;i<str.length;i++) { var c=str.charCodeAt(i);
        if (c<128) o.push(c); else if (c<2048) {o.push(192|(c>>6));o.push(128|(c&63));}
        else if (c<55296||c>57343) {o.push(224|(c>>12));o.push(128|((c>>6)&63));o.push(128|(c&63));}
        else {var cp=65536+((c&1023)<<10)+(str.charCodeAt(++i)&1023);o.push(240|(cp>>18));o.push(128|((cp>>12)&63));o.push(128|((cp>>6)&63));o.push(128|(cp&63));} } return o; };
    var aes = function (txt) { var bytes=utf8(String(txt)), pad=16-(bytes.length%16);
        for (var p=0;p<pad;p++) bytes.push(pad);
        var iv=[]; for (var q=0;q<16;q++) iv.push(KEY.charCodeAt(q));
        var out=[], prev=iv;
        for (var off=0;off<bytes.length;off+=16) { var blk=[]; for (var r=0;r<16;r++) blk.push(bytes[off+r]^prev[r]);
            var ct=encBlk(blk); for (var r2=0;r2<16;r2++) out.push(ct[r2]); prev=ct; }
        return b64(out); };
    try {
        var url = String(input || '');
        var mm = url.match(/\/play\/video\/(\d+)/);
        if (!mm) return '';
        var id = parseInt(mm[1], 10);
        var mode = 0;
        var dm = url.match(/[?&]diag=(\d)/);
        if (dm) mode = parseInt(dm[1], 10);
        var now = Math.floor(new Date().getTime()/1000) - 28800;
        var body = {endata: aes(JSON.stringify({videoId: id})), ents: aes(String(now))};
        var j = null, raw = '';
        var hosts = [V4API, 'https://a542k.ykgkds.com'];
        for (var hi = 0; hi < hosts.length; hi++) {
            try {
                raw = fetch(hosts[hi] + '/videos/getPreUrl', {headers: {'Content-Type':'application/json','Did':'1','source':'1','isShortChain':''}, body: body, method: 'POST'});
                j = JSON.parse(String(raw));
            } catch (e) { j = null; }
            if (j && j.code === 0 && j.data && j.data.url) break;
        }
        try { log('[v4diag] mode=' + mode + ' resp=' + String(raw).slice(0, 150)); } catch (le) {}
        if (!j || j.code !== 0 || !j.data || !j.data.url) return 'https://www.4jvbf.com/play-error?d=' + encodeURIComponent('code=' + (j ? j.code : 'null'));
        var shikanVideoUrl = j.data.url;
        var signParam = '', rSignParam = '';
        var videoParam = shikanVideoUrl.split('&');
        for (var tmp = 0; tmp < videoParam.length; tmp++) {
            if (videoParam[tmp].indexOf('rSign') !== -1) { rSignParam = videoParam[tmp]; }
            else if (videoParam[tmp].indexOf('sign') !== -1) { signParam = videoParam[tmp]; }
        }
        var baseUrl = shikanVideoUrl.split('?')[0];
        var signOnly = baseUrl + '?' + signParam;
        var finalUrl = '';
        if (mode === 0) finalUrl = signOnly;
        else if (mode === 1) finalUrl = shikanVideoUrl;
        else if (mode === 2) finalUrl = signOnly + '&' + rSignParam;
        else if (mode === 3) { try { finalUrl = cacheM3u8(signOnly, {headers: {'Referer': 'https://www.4jvbf.com/'}}); } catch (ce) { finalUrl = signOnly; } }
        try { log('[v4diag] mode=' + mode + ' final=' + finalUrl); } catch (le2) {}
        return finalUrl;
    } catch (e) { return ''; }
};

// ===== 量贩详情：列出内含视频 =====
var v4PkgFn = function () {
    var KEY = 'B77A9FF7F323B5404902102257503C2F';
    var API = 'https://a638.cyhg0.com';
    var SITE = 'https://www.4jvbf.com';
    var mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
    var rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
    var pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = mul(r, a); a = mul(a, a); n >>= 1; } return r; };
    var S = new Array(256), RC = [1,2,4,8,16,32,64,128,27,54], T2 = new Array(256), T3 = new Array(256);
    for (var i0 = 0; i0 < 256; i0++) { var iv0 = i0 === 0 ? 0 : pow(i0, 254); S[i0] = iv0 ^ rot(iv0,1) ^ rot(iv0,2) ^ rot(iv0,3) ^ rot(iv0,4) ^ 99; }
    for (var i2 = 0; i2 < 256; i2++) { T2[i2] = mul(i2,2); T3[i2] = mul(i2,3); }
    var W = [], kb = [];
    for (var q0 = 0; q0 < 32; q0++) kb.push(KEY.charCodeAt(q0));
    for (var k0 = 0; k0 < 32; k0++) W[k0] = kb[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [W[k1-4], W[k1-3], W[k1-2], W[k1-1]];
        if (k1 % 32 === 0) { var rr = [t[1],t[2],t[3],t[0]]; t = [S[rr[0]]^RC[k1/32-1], S[rr[1]], S[rr[2]], S[rr[3]]]; }
        else if (k1 % 32 === 16) { t = [S[t[0]],S[t[1]],S[t[2]],S[t[3]]]; }
        W[k1]=W[k1-32]^t[0]; W[k1+1]=W[k1-31]^t[1]; W[k1+2]=W[k1-30]^t[2]; W[k1+3]=W[k1-29]^t[3];
    }
    var encBlk = function (blk) {
        var s = blk.slice();
        for (var a0 = 0; a0 < 16; a0++) s[a0] ^= W[a0];
        for (var er = 1; er <= 13; er++) {
            for (var a1 = 0; a1 < 16; a1++) s[a1] = S[s[a1]];
            for (var row = 1; row < 4; row++) { var rc = [s[row],s[row+4],s[row+8],s[row+12]]; for (var a2 = 0; a2 < 4; a2++) s[row+4*a2] = rc[(a2+row)%4]; }
            for (var a3 = 0; a3 < 4; a3++) { var b0=s[4*a3],b1=s[4*a3+1],b2=s[4*a3+2],b3=s[4*a3+3];
                s[4*a3]=T2[b0]^T3[b1]^b2^b3; s[4*a3+1]=b0^T2[b1]^T3[b2]^b3; s[4*a3+2]=b0^b1^T2[b2]^T3[b3]; s[4*a3+3]=T3[b0]^b1^b2^T2[b3]; }
            for (var a4 = 0; a4 < 16; a4++) s[a4] ^= W[er*16+a4];
        }
        for (var a5 = 0; a5 < 16; a5++) s[a5] = S[s[a5]];
        for (var row2 = 1; row2 < 4; row2++) { var rd = [s[row2],s[row2+4],s[row2+8],s[row2+12]]; for (var a6 = 0; a6 < 4; a6++) s[row2+4*a6] = rd[(a6+row2)%4]; }
        for (var a7 = 0; a7 < 16; a7++) s[a7] ^= W[224+a7];
        return s;
    };
    var b64 = function (bytes) { var T='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o='';
        for (var i=0;i<bytes.length;i+=3) { var x=bytes[i],y=bytes[i+1],z=bytes[i+2];
            o+=T[x>>2]; o+=T[((x&3)<<4)|((y||0)>>4)]; o+=(i+1<bytes.length)?T[((y&15)<<2)|((z||0)>>6)]:'='; o+=(i+2<bytes.length)?T[z&63]:'='; }
        return o; };
    var utf8 = function (str) { var o=[]; for (var i=0;i<str.length;i++) { var c=str.charCodeAt(i);
        if (c<128) o.push(c); else if (c<2048) {o.push(192|(c>>6));o.push(128|(c&63));}
        else if (c<55296||c>57343) {o.push(224|(c>>12));o.push(128|((c>>6)&63));o.push(128|(c&63));}
        else {var cp=65536+((c&1023)<<10)+(str.charCodeAt(++i)&1023);o.push(240|(cp>>18));o.push(128|((cp>>12)&63));o.push(128|((cp>>6)&63));o.push(128|(cp&63));} } return o; };
    var aes = function (txt) { var bytes=utf8(String(txt)), pad=16-(bytes.length%16);
        for (var p=0;p<pad;p++) bytes.push(pad);
        var iv=[]; for (var q=0;q<16;q++) iv.push(KEY.charCodeAt(q));
        var out=[], prev=iv;
        for (var off=0;off<bytes.length;off+=16) { var blk=[]; for (var r=0;r<16;r++) blk.push(bytes[off+r]^prev[r]);
            var ct=encBlk(blk); for (var r2=0;r2<16;r2++) out.push(ct[r2]); prev=ct; }
        return b64(out); };
    var api = function (path, data) {
        var now = Math.floor(new Date().getTime()/1000) - 28800;
        var body = {endata: aes(JSON.stringify(data||{})), ents: aes(String(now))};
        var j = JSON.parse(String(fetch(API+path, {headers:{'Content-Type':'application/json','Did':'1','source':'1','isShortChain':''},body:body,method:'POST'})));
        return j && j.code===0 ? j.data : {};
    };
    try {
        var m = String(input||'').match(/\/videoPackageDet\/(\d+)/);
        if (!m) return '';
        var det = api('/videoPackage/getDetail', {videoPackageId: parseInt(m[1],10)});
        var info = det.info || {};
        var vs = info.videos || [];
        var res = [{title: '量贩：' + String(info.name||''), url: String(input), desc: String(info.description||'').slice(0,100), col_type:'movie_1'}];
        for (var i=0;i<vs.length;i++) { var it=vs[i];
            var playUrl = SITE+'/play/video/'+it.id;
            try { var pv = api('/videos/getPreUrl', {videoId: it.id}); var pu = String((pv&&pv.url)||''); if (pu) { var pb=pu.split('?')[0], pp=pu.indexOf('?')>=0?pu.split('?')[1].split('&'):[]; for (var q=0;q<pp.length;q++) { if (pp[q].indexOf('sign=')===0) { playUrl=pb+'?'+pp[q]; break; } } } } catch (pe) {}
            res.push({title: String(it.name||'视频'), url: playUrl, desc: 'v13 点开播放', col_type:'movie_3'}); }
        setResult(res); return '';
    } catch (e) { return ''; }
};
var v4GatherFn = function () {
    var KEY = 'B77A9FF7F323B5404902102257503C2F';
    var API = 'https://a638.cyhg0.com';
    var mul = function (a, b) { var r = 0; for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
    var rot = function (x, n) { return ((x << n) | (x >> (8 - n))) & 255; };
    var pow = function (a, n) { var r = 1; while (n) { if (n & 1) r = mul(r, a); a = mul(a, a); n >>= 1; } return r; };
    var S = new Array(256), RC = [1,2,4,8,16,32,64,128,27,54], T2 = new Array(256), T3 = new Array(256);
    for (var i0 = 0; i0 < 256; i0++) { var iv0 = i0 === 0 ? 0 : pow(i0, 254); S[i0] = iv0 ^ rot(iv0,1) ^ rot(iv0,2) ^ rot(iv0,3) ^ rot(iv0,4) ^ 99; }
    for (var i2 = 0; i2 < 256; i2++) { T2[i2] = mul(i2,2); T3[i2] = mul(i2,3); }
    var W = [], kb = [];
    for (var q0 = 0; q0 < 32; q0++) kb.push(KEY.charCodeAt(q0));
    for (var k0 = 0; k0 < 32; k0++) W[k0] = kb[k0];
    for (var k1 = 32; k1 < 240; k1 += 4) {
        var t = [W[k1-4], W[k1-3], W[k1-2], W[k1-1]];
        if (k1 % 32 === 0) { var rr = [t[1],t[2],t[3],t[0]]; t = [S[rr[0]]^RC[k1/32-1], S[rr[1]], S[rr[2]], S[rr[3]]]; }
        else if (k1 % 32 === 16) { t = [S[t[0]],S[t[1]],S[t[2]],S[t[3]]]; }
        W[k1]=W[k1-32]^t[0]; W[k1+1]=W[k1-31]^t[1]; W[k1+2]=W[k1-30]^t[2]; W[k1+3]=W[k1-29]^t[3];
    }
    var encBlk = function (blk) {
        var s = blk.slice();
        for (var a0 = 0; a0 < 16; a0++) s[a0] ^= W[a0];
        for (var er = 1; er <= 13; er++) {
            for (var a1 = 0; a1 < 16; a1++) s[a1] = S[s[a1]];
            for (var row = 1; row < 4; row++) { var rc = [s[row],s[row+4],s[row+8],s[row+12]]; for (var a2 = 0; a2 < 4; a2++) s[row+4*a2] = rc[(a2+row)%4]; }
            for (var a3 = 0; a3 < 4; a3++) { var b0=s[4*a3],b1=s[4*a3+1],b2=s[4*a3+2],b3=s[4*a3+3];
                s[4*a3]=T2[b0]^T3[b1]^b2^b3; s[4*a3+1]=b0^T2[b1]^T3[b2]^b3; s[4*a3+2]=b0^b1^T2[b2]^T3[b3]; s[4*a3+3]=T3[b0]^b1^b2^T2[b3]; }
            for (var a4 = 0; a4 < 16; a4++) s[a4] ^= W[er*16+a4];
        }
        for (var a5 = 0; a5 < 16; a5++) s[a5] = S[s[a5]];
        for (var row2 = 1; row2 < 4; row2++) { var rd = [s[row2],s[row2+4],s[row2+8],s[row2+12]]; for (var a6 = 0; a6 < 4; a6++) s[row2+4*a6] = rd[(a6+row2)%4]; }
        for (var a7 = 0; a7 < 16; a7++) s[a7] ^= W[224+a7];
        return s;
    };
    var b64 = function (bytes) { var T='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o='';
        for (var i=0;i<bytes.length;i+=3) { var x=bytes[i],y=bytes[i+1],z=bytes[i+2];
            o+=T[x>>2]; o+=T[((x&3)<<4)|((y||0)>>4)]; o+=(i+1<bytes.length)?T[((y&15)<<2)|((z||0)>>6)]:'='; o+=(i+2<bytes.length)?T[z&63]:'='; }
        return o; };
    var utf8 = function (str) { var o=[]; for (var i=0;i<str.length;i++) { var c=str.charCodeAt(i);
        if (c<128) o.push(c); else if (c<2048) {o.push(192|(c>>6));o.push(128|(c&63));}
        else if (c<55296||c>57343) {o.push(224|(c>>12));o.push(128|((c>>6)&63));o.push(128|(c&63));}
        else {var cp=65536+((c&1023)<<10)+(str.charCodeAt(++i)&1023);o.push(240|(cp>>18));o.push(128|((cp>>12)&63));o.push(128|((cp>>6)&63));o.push(128|(cp&63));} } return o; };
    var aes = function (txt) { var bytes=utf8(String(txt)), pad=16-(bytes.length%16);
        for (var p=0;p<pad;p++) bytes.push(pad);
        var iv=[]; for (var q=0;q<16;q++) iv.push(KEY.charCodeAt(q));
        var out=[], prev=iv;
        for (var off=0;off<bytes.length;off+=16) { var blk=[]; for (var r=0;r<16;r++) blk.push(bytes[off+r]^prev[r]);
            var ct=encBlk(blk); for (var r2=0;r2<16;r2++) out.push(ct[r2]); prev=ct; }
        return b64(out); };
    var api = function (path, data) {
        var now = Math.floor(new Date().getTime()/1000) - 28800;
        var body = {endata: aes(JSON.stringify(data||{})), ents: aes(String(now))};
        var j = JSON.parse(String(fetch(API+path, {headers:{'Content-Type':'application/json','Did':'1','source':'1','isShortChain':''},body:body,method:'POST'})));
        return j && j.code===0 ? j.data : {};
    };
    try {
        var m = String(input||'').match(/\/gather\/(\d+)/);
        if (!m) return '';
        var det = api('/gather/getDetail', {gatherId: parseInt(m[1],10)});
        var info = det.info || {};
        var vs = det.list || info.videos || info.list || [];
        var res = [{title: '合集：' + String(info.name||''), url: String(input), desc: 'v10', col_type:'movie_1'}];
        for (var i=0;i<vs.length;i++) { var it=vs[i]; var id=it.id||it.videoId; if(!id) continue;
            var playUrl = SITE+'/play/video/'+id;
            try { var pv = api('/videos/getPreUrl', {videoId: id}); var pu = String((pv&&pv.url)||''); if (pu) { var pb=pu.split('?')[0], pp=pu.indexOf('?')>=0?pu.split('?')[1].split('&'):[]; for (var q=0;q<pp.length;q++) { if (pp[q].indexOf('sign=')===0) { playUrl=pb+'?'+pp[q]; break; } } } } catch (pe) {}
            res.push({title: String(it.name||'视频'), url: playUrl, desc: 'v13 点开播放', col_type:'movie_3'}); }
        setResult(res); return '';
    } catch (e) { return ''; }
};
