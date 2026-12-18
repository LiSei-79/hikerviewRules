// 吃瓜网(dpz3pzoteix4e.cloudfront.net, canonical cgw666.com) - 海阔视界新版规则 (type:picture, group:📷写真)
// Typecho + Mirages 主题，UTF-8：列表卡片 a.archive-link-data(href=/archives/ID/) + x-bg-loader-url 或 meta[itemprop=image] 封面 + h2.post-card-title
// 列表内容含图片与视频两类：视频藏在 div.dplayer 的 data-config='{"video":{"url":"...m3u8"}}'（明文，可直接播放）
// 正文图片藏在 div.post-content[itemprop=articleBody] 内 img 的 z-image-loader-url；pic.utukdp.cn 返回 AES-128-CBC 加密字节(非 JPEG)，需解密才能显示
// 落地策略：点卡片优先播视频，没有视频才退回 pics:// 图集
var DPZ_HOST = 'https://dpz3pzoteix4e.cloudfront.net';

// 取列表 HTML：优先框架已加载的当前页，兜底自行 fetch
var dpzListHtml = _ => {
    var html = getResCode();
    if (html && String(html).indexOf('archive-link-data') >= 0 && String(html).indexOf('post-card-title') >= 0) return html;
    try {
        var u = String(MY_URL || '');
        if (u.indexOf('http') === 0) {
            return fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}});
        }
    } catch (e) {}
    return html;
};

// 图片解密回调 v4（$(url).image(fn) 生成 url@headers={}@js=(...)()）：input 为 InputStream，返回必须是 InputStream
// ★ v3 真机仍空白的根因猜测：getCryptoJS() 在 @js= 回调环境未注入，或 java.lang.reflect.Array.newInstance 不可用，
//   任一失败都会 catch 后原样返回加密字节 → 空白。v4 把这两个依赖全干掉：
//   ① 用开心漫已验证可跑的纯 JS AES-128-CBC（key=f5d965df75336270, iv=97b60394abc2fbe1, Pkcs7）
//   ② 解密后原地写回 FileUtil.toBytes(input) 拿到的同一个 Java byte[]，不再新建 byte[]；
//      明文比密文短 1~16 字节，尾部补 0，JPEG/PNG 解码器忽略 EOI 后字节。
//   全程只依赖官方示例的两个 API：FileUtil.toBytes / FileUtil.toInputStream。
// ★ 独立环境：零外部变量、零块级声明关键字、源码禁 && （会破坏 pics:// 分割）。
var dpzImgDecodeFn = _ => {
    var dpzGmul = (a, b) => { var r = 0; for (var k = 0; k < 8; k++) { if (b & 1) r ^= a; var hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
    var dpzRotl = (x, n) => ((x << n) | (x >> (8 - n))) & 255;
    var dpzPow = (a, n) => { var r = 1; while (n) { if (n & 1) r = dpzGmul(r, a); a = dpzGmul(a, a); n >>= 1; } return r; };
    var dpzS = new Array(256), dpzIS = new Array(256);
    var dpzI = 0;
    for (; dpzI < 256; dpzI++) { var dpzInv = dpzI === 0 ? 0 : dpzPow(dpzI, 254); dpzS[dpzI] = dpzInv ^ dpzRotl(dpzInv, 1) ^ dpzRotl(dpzInv, 2) ^ dpzRotl(dpzInv, 3) ^ dpzRotl(dpzInv, 4) ^ 99; }
    for (dpzI = 0; dpzI < 256; dpzI++) dpzIS[dpzS[dpzI]] = dpzI;
    var dpzRcon = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
    var dpzExpand = key => {
        var w = [];
        for (var k = 0; k < 16; k++) w[k] = key[k];
        for (var k = 16; k < 176; k += 4) {
            var t = [w[k-4], w[k-3], w[k-2], w[k-1]];
            if (k % 16 === 0) { var ro = [t[1], t[2], t[3], t[0]]; t = [dpzS[ro[0]] ^ dpzRcon[k/16-1], dpzS[ro[1]], dpzS[ro[2]], dpzS[ro[3]]]; }
            w[k] = w[k-16] ^ t[0]; w[k+1] = w[k-15] ^ t[1]; w[k+2] = w[k-14] ^ t[2]; w[k+3] = w[k-13] ^ t[3];
        }
        return w;
    };
    var dpzDecBlock = (w, blk) => {
        var s = blk.slice();
        for (var k = 0; k < 16; k++) s[k] ^= w[160+k];
        for (var rnd = 9; rnd >= 1; rnd--) {
            for (var k = 0; k < 16; k++) s[k] = dpzIS[s[k]];
            for (var r = 1; r < 4; r++) { var row = [s[r], s[r+4], s[r+8], s[r+12]]; for (var c = 0; c < 4; c++) s[r+4*c] = row[(c-r+4)%4]; }
            for (var k = 0; k < 16; k++) s[k] ^= w[rnd*16+k];
            for (var c = 0; c < 4; c++) {
                var a0=s[4*c], a1=s[4*c+1], a2=s[4*c+2], a3=s[4*c+3];
                s[4*c]   = dpzGmul(a0,14)^dpzGmul(a1,11)^dpzGmul(a2,13)^dpzGmul(a3,9);
                s[4*c+1] = dpzGmul(a0,9)^dpzGmul(a1,14)^dpzGmul(a2,11)^dpzGmul(a3,13);
                s[4*c+2] = dpzGmul(a0,13)^dpzGmul(a1,9)^dpzGmul(a2,14)^dpzGmul(a3,11);
                s[4*c+3] = dpzGmul(a0,11)^dpzGmul(a1,13)^dpzGmul(a2,9)^dpzGmul(a3,14);
            }
        }
        for (var k = 0; k < 16; k++) s[k] = dpzIS[s[k]];
        for (var r = 1; r < 4; r++) { var row = [s[r], s[r+4], s[r+8], s[r+12]]; for (var c = 0; c < 4; c++) s[r+4*c] = row[(c-r+4)%4]; }
        for (var k = 0; k < 16; k++) s[k] ^= w[k];
        return s;
    };
    var dpzJi = new JavaImporter();
    dpzJi.importPackage(Packages.com.example.hikerview.utils);
    with (dpzJi) {
        var dpzRaw = FileUtil.toBytes(input);
        var dpzN = dpzRaw.length;
        if (dpzN < 32) return input;
        var dpzArr = [];
        for (dpzI = 0; dpzI < dpzN; dpzI++) dpzArr.push(dpzRaw[dpzI] & 255);
        var dpzOut = [];
        try {
            var dpzKs = 'f5d965df75336270', dpzKey = [];
            for (dpzI = 0; dpzI < 16; dpzI++) dpzKey.push(dpzKs.charCodeAt(dpzI));
            var dpzVs = '97b60394abc2fbe1', dpzPrev = [];
            for (dpzI = 0; dpzI < 16; dpzI++) dpzPrev.push(dpzVs.charCodeAt(dpzI));
            var dpzW = dpzExpand(dpzKey);
            for (var dpzOff = 0; dpzOff < dpzArr.length; dpzOff += 16) {
                var dpzBlk = dpzArr.slice(dpzOff, dpzOff + 16);
                var dpzDec = dpzDecBlock(dpzW, dpzBlk);
                for (var dpzJ = 0; dpzJ < 16; dpzJ++) dpzOut.push(dpzDec[dpzJ] ^ dpzPrev[dpzJ]);
                dpzPrev = dpzBlk;
            }
            var dpzPad = dpzOut[dpzOut.length - 1];
            if (dpzPad > 0) { if (dpzPad <= 16) dpzOut.length = dpzOut.length - dpzPad; }
        } catch (e) { return input; }
        var dpzHead = dpzOut[0] + ',' + dpzOut[1] + ',' + dpzOut[2] + ',' + dpzOut[3];
        var dpzOk = 0;
        if (dpzHead.indexOf('255,216,255') === 0) dpzOk = 1;
        if (dpzHead.indexOf('137,80,78,71') === 0) dpzOk = 1;
        if (!dpzOk) return input;
        for (dpzI = 0; dpzI < dpzN; dpzI++) {
            var dpzByte = dpzI < dpzOut.length ? dpzOut[dpzI] : 0;
            if (dpzByte > 127) dpzByte = dpzByte - 256;
            dpzRaw[dpzI] = dpzByte;
        }
        return FileUtil.toInputStream(dpzRaw);
    }
};

// 详情页取全部明文 m3u8（data-config 里 \u0068ttps 与 \/ 是转义写法，需还原）
var dpzVideos = h => {
    var out = [];
    var seen = {};
    var re = /"video":\{"url":"([^"]+)"/g;
    var m;
    while ((m = re.exec(h)) !== null) {
        var u = String(m[1]).split('\\/').join('/').split('\\u0068').join('h');
        if (u.indexOf('http') === 0 && !seen[u]) { seen[u] = 1; out.push(u); }
    }
    return out;
};

// 详情页取正文真实图片（src 是占位图，真实地址在 z-image-loader-url）
var dpzImages = h => {
    var start = h.indexOf('class="post-content" itemprop="articleBody"');
    if (start < 0) start = h.indexOf('itemprop="articleBody"');
    var body = h;
    if (start >= 0) {
        var end = h.indexOf('ssp-article-bottom-banner', start);
        body = end > start ? h.substring(start, end) : h.substring(start);
    }
    var out = [];
    var seen = {};
    var re = /z-image-loader-url="(https?:\/\/[^"]+)"/g;
    var m;
    while ((m = re.exec(body)) !== null) {
        var x = String(m[1]).replace(/&amp;/g, '&');
        if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; out.push(x); }
    }
    return out;
};

// 打开卡片（零外部依赖，逻辑全内联）：fetch 详情页 → 有视频优先返回第一个 m3u8，无视频才返回 pics:// 图集
var dpzOpenFn = _ => {
    var u = String(input || '');
    try {
        var h = String(fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}}));
        // 1) 视频优先：data-config 里的 "video":{"url":"..."}，还原 \/ 与 \u0068
        var vre = /"video":\{"url":"([^"]+)"/g;
        var vm;
        while ((vm = vre.exec(h)) !== null) {
            var v = String(vm[1]).split('\\/').join('/').split('\\u0068').join('h');
            if (v.indexOf('http') === 0) return v;
        }
        // 2) 无视频才走正文图集
        var start = h.indexOf('class="post-content" itemprop="articleBody"');
        if (start < 0) start = h.indexOf('itemprop="articleBody"');
        var body = h;
        if (start >= 0) {
            var end = h.indexOf('ssp-article-bottom-banner', start);
            body = end > start ? h.substring(start, end) : h.substring(start);
        }
        var imgs = [];
        var seen = {};
        var ire = /z-image-loader-url="(https?:\/\/[^"]+)"/g;
        var im;
        while ((im = ire.exec(body)) !== null) {
            var x = String(im[1]).replace(/&amp;/g, '&');
            if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
        }
        if (imgs.length) return 'pics://' + imgs.join('&&');
        return '';
    } catch (e) { return ''; }
};

// 列表解析（首页/分类/搜索共用）：按 archive-link-data 卡片切块 + URL 去重
var dpzListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(dpzListHtml() || '');
    var blocks = html.match(/<a[^>]*class="archive-link-data"[^>]*>[\s\S]*?<\/a>/g) || [];
    var pick = (s, re) => { var m = re.exec(s); return m ? String(m[1]).replace(/\s+/g, ' ').trim() : ''; };
    blocks.forEach(function (block) {
        var url = pick(block, /class="archive-link-data"\s+href="([^"]+)"/);
        if (!url) url = pick(block, /href="([^"]+)"/);
        // 全文只有首屏一张卡片带 x-bg-loader-url，其余用 meta[itemprop=image] 兜底
        var pic = pick(block, /x-bg-loader-url="([^"]+)"/);
        if (!pic) pic = pick(block, /itemprop="image"\s+content="([^"]+)"/);
        var title = pick(block, /class="post-card-title"[^>]*>([\s\S]*?)<\/h2>/);
        if (title) title = String(title).replace(/<[^>]+>/g, '').trim();
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : DPZ_HOST + (url.indexOf('/') === 0 ? url : '/' + url);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : DPZ_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        // 封面字节是 AES 加密的，挂 @js= 解密链接还原；回调源码压成单行，避免换行/标识截断
        var cover = pic ? String($(pic).image(dpzImgDecodeFn)).replace(/\s*\n\s*/g, ' ') : '';
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title,
                url: $(url).lazyRule(dpzOpenFn),
                pic_url: cover,
                img: cover,
                col_type: 'movie_3',
                desc: 'v4 · 优先播放视频 · 无视频看图集',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类：url 模板 https://dpz3pzoteix4e.cloudfront.net/fyclass/fypage/
// fyclass=page(首页) 或 category/{slug}(分类)；fypage 即页码，/1/ 等价首页
var baseParse = _ => dpzListParse();

// 搜索：/?s=关键词，分页 /page/N/?s=关键词，结果卡片与列表一致
var searchParse = _ => dpzListParse();

// 详情兜底：视频优先，无视频才出图集
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '吃瓜内容';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].split('-')[0].trim();
    var vids = dpzVideos(html);
    if (vids.length) {
        setResult([{
            title: title,
            url: vids[0],
            pic_url: '',
            img: '',
            col_type: 'text_2',
            desc: '点击播放视频',
        }]);
        return;
    }
    var imgs = dpzImages(html);
    if (!imgs.length) { setResult([]); return; }
    setResult([{
        title: title,
        url: 'pics://' + imgs.join('&&'),
        pic_url: imgs[0],
        img: imgs[0],
        col_type: 'movie_1',
        desc: imgs.length + '张 · 点击进入图集',
    }]);
};
