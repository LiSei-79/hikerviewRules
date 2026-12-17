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

// 图片解密回调（$(url).image(fn) 生成 url@headers={}@js=(...)()）：input 为 InputStream，返回必须是 InputStream
// 站点 AES-128-CBC key=f5d965df75336270 iv=97b60394abc2fbe1（CryptoJS CBC + Pkcs7），key≠iv，
// 所以内置 aesDecode('key',input) 无 IV 参数必然解出乱码 —— 这是上一版封面仍裂的根因。
// 按官方示例用 JavaImporter + FileUtil.toBytes/toInputStream，解密用海阔内置 getCryptoJS()，
// 出参前校验 JPEG/PNG 魔数，任何环节失败都原样返回 input（不比原来更差）。
// ★ 此函数会被序列化到独立环境，禁止引用外部变量，禁止块级声明关键字，禁止 && （会破坏 pics:// 分割）。
var dpzImgDecodeFn = _ => {
    var dpzJi = new JavaImporter();
    dpzJi.importPackage(Packages.com.example.hikerview.utils);
    with (dpzJi) {
        var dpzRaw = FileUtil.toBytes(input);
        var dpzN = dpzRaw.length;
        if (dpzN < 32) return input;
        var dpzArr = [];
        var dpzI = 0;
        for (; dpzI < dpzN; dpzI++) dpzArr.push(dpzRaw[dpzI] & 255);
        var dpzOut = [];
        try {
            eval(getCryptoJS());
            var dpzCt = CryptoJS.lib.WordArray.create(dpzArr);
            var dpzDec = CryptoJS.AES.decrypt({ciphertext: dpzCt},
                CryptoJS.enc.Utf8.parse('f5d965df75336270'),
                {iv: CryptoJS.enc.Utf8.parse('97b60394abc2fbe1'),
                 mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7});
            var dpzSig = dpzDec.sigBytes;
            var dpzWords = dpzDec.words;
            for (dpzI = 0; dpzI < dpzSig; dpzI++) {
                dpzOut.push((dpzWords[dpzI >>> 2] >>> (24 - (dpzI % 4) * 8)) & 255);
            }
        } catch (e) { return input; }
        var dpzHead = dpzOut[0] + ',' + dpzOut[1] + ',' + dpzOut[2] + ',' + dpzOut[3];
        var dpzJpeg = dpzHead.indexOf('255,216,255') === 0;
        var dpzPng = dpzHead.indexOf('137,80,78,71') === 0;
        var dpzOk = dpzJpeg ? 1 : 0;
        if (dpzPng) dpzOk = 1;
        if (!dpzOk) return input;
        var dpzBytes = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, dpzOut.length);
        for (dpzI = 0; dpzI < dpzOut.length; dpzI++) dpzBytes[dpzI] = dpzOut[dpzI];
        return FileUtil.toInputStream(dpzBytes);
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
                desc: '优先播放视频 · 无视频看图集',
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
