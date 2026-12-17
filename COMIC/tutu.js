// tutu 美女图片网(www.tutu555.net 跳转 tutu236.cc) - 海阔视界新版规则 (type:picture, group:📷写真)
// DedeCMS gb2312 站：列表卡片 li>a(img+span)；详情正文 class=tupian_img 分页 ID_N.html，图片明文直连 pic.tutu236.cc
// 写真站无目录页：列表卡片点击直接 lazyRule 返回 pics:// 全图集
var TU_HOST = 'https://www.tutu236.cc';
// gb2312 站：fetch 默认 UTF-8 解码会乱码，请求头带 charset=GBK 让引擎按 GBK 解码响应
var TU_HEADERS = {'User-Agent': 'Mozilla/5.0', 'content-type': 'text/html; charset=GBK'};
// 乱码检测：U+FFFD 替换字符是 UTF-8 误解码 gb2312 字节的标志
var tuIsGarbled = s => { return !s || String(s).indexOf('\ufffd') >= 0; };

// 取列表 HTML：优先框架已加载的当前页(未乱码)，否则自行 fetch 并按 GBK 解码
var tuListHtml = _ => {
    var html = getResCode();
    if (!tuIsGarbled(html) && String(html).indexOf('<li><a') >= 0) return html;
    try {
        var u = String(MY_URL || '');
        if (u.indexOf('http') === 0) {
            return fetch(u, {headers: TU_HEADERS});
        }
    } catch (e) {}
    return html;
};

// 图集懒回调（零外部依赖，host 内联）：fetch 详情页首页取总页数，遍历分页收全部 tupian_img，返回 pics://
var tuGalleryFn = _ => {
    var base = String(input || '');
    try {
        var host = 'https://www.tutu236.cc';
        var firstHtml = String(fetch(base, {headers: {'User-Agent': 'Mozilla/5.0', 'content-type': 'text/html; charset=GBK'}}));
        var imgs = [];
        var seen = {};
        var reImg = /<img[^>]+src="(https?:\/\/pic\.tutu236\.cc\/picss\/[^"]+)"[^>]*class="tupian_img"/g;
        var reImg2 = /<img[^>]+class="tupian_img"[^>]*src="(https?:\/\/pic\.tutu236\.cc\/picss\/[^"]+)"/g;
        var collect = function (h) {
            var m;
            while ((m = reImg.exec(h)) !== null) {
                var x = String(m[1]);
                if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
            }
            while ((m = reImg2.exec(h)) !== null) {
                var x2 = String(m[1]);
                if (x2.indexOf('http') === 0 && !seen[x2]) { seen[x2] = 1; imgs.push(x2); }
            }
        };
        collect(firstHtml);
        // 正文分页：详情页 ID_N.html (N=2..max)，从 <div class="page">共X页 取最大页码
        var maxPage = 0;
        var mc = /共(\d+)页/.exec(firstHtml);
        if (mc) maxPage = parseInt(mc[1], 10);
        var idm = /\/(\d+)(?:_\d+)?\.html/.exec(base);
        var prefix = '';
        if (idm) prefix = base.replace(/(_(\d+))?\.html$/, '');
        for (var p = 2; p <= maxPage; p++) {
            try {
                var ph = String(fetch(prefix + '_' + p + '.html', {headers: {'User-Agent': 'Mozilla/5.0', 'content-type': 'text/html; charset=GBK'}}));
                collect(ph);
            } catch (e) {}
        }
        if (!imgs.length) return '';
        return 'pics://' + imgs.join('&&');
    } catch (e) { return ''; }
};

// 列表解析（首页/分类/搜索共用）：按 <li><a... 切块 + URL 去重
// 卡片 url 用 lazyRule，点击时遍历详情页全部分页返回 pics:// → 跳过目录页
var tuListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(tuListHtml() || '');
    var blocks = html.match(/<li><a href="[^"]+\.html"[\s\S]*?<\/a>[\s\S]*?<\/li>/g) || [];
    var pick = (s, re) => { var m = re.exec(s); return m ? String(m[1]).trim() : ''; };
    blocks.forEach(function (block) {
        var url = pick(block, /<a href="([^"]+\.html)"/);
        var pic = pick(block, /<img[^>]+src="([^"]+)"/);
        var title = pick(block, /<img[^>]*alt="([^"]*)"/) || pick(block, /<span>([^<]*)<\/span>/);
        var cnt = pick(block, /<b class="b2">(\d+P)<\/b>/);
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : TU_HOST + (url.indexOf('/') === 0 ? url : '/' + url);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : TU_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title + (cnt ? ' ' + cnt : ''),
                url: $(url).lazyRule(tuGalleryFn),
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: cnt ? cnt + ' · 点击进入图集' : '点击进入图集',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类：url 模板 https://www.tutu236.cc/a/fyclass_fypage.html
// fyclass: 最近更新=list_1，标签=cn/TAG/list_ID
var baseParse = _ => tuListParse();

// 搜索：站为 gb2312，关键词需转码。search_url 形如 /plus/search.php?keyword=**
// 用海阔 encodeStr 把输入关键词转成 GB2312 再拼 URL 自行 fetch；失败则回退原样
var searchParse = _ => {
    var d = [];
    var kw = '';
    try {
        var km = String(MY_URL || '').match(/[?&]keyword=([^&]+)/);
        if (km) kw = decodeURIComponent(km[1]);
    } catch (e) {}
    if (!kw && typeof input === 'string') kw = input;
    if (!kw) { setResult(d); return; }
    var page = (MY_PAGE && MY_PAGE > 1) ? MY_PAGE : 1;
    var q = kw;
    try {
        if (typeof encodeStr === 'function') {
            var enc = encodeStr(kw, 'GBK');
            if (enc) q = String(enc);
        }
    } catch (e) {}
    var url = TU_HOST + '/plus/search.php?keyword=' + encodeURIComponent(q) + '&PageNo=' + page;
    var html = '';
    try { html = String(fetch(url, {headers: TU_HEADERS})); } catch (e) {}
    if (!html) { setResult(d); return; }
    // 复用列表解析逻辑（直接内联，避免 $/lazyRule 在搜索环境缺失时报错）
    var seen = {};
    var blocks = html.match(/<li><a href="[^"]+\.html"[\s\S]*?<\/a>[\s\S]*?<\/li>/g) || [];
    var pick = (s, re) => { var m = re.exec(s); return m ? String(m[1]).trim() : ''; };
    blocks.forEach(function (block) {
        var u = pick(block, /<a href="([^"]+\.html)"/);
        var pic = pick(block, /<img[^>]+src="([^"]+)"/);
        var title = pick(block, /<img[^>]*alt="([^"]*)"/) || pick(block, /<span>([^<]*)<\/span>/);
        var cnt = pick(block, /<b class="b2">(\d+P)<\/b>/);
        if (u && u.indexOf('http') !== 0) u = u.indexOf('//') === 0 ? 'https:' + u : TU_HOST + (u.indexOf('/') === 0 ? u : '/' + u);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : TU_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (title && u && !seen[u]) {
            seen[u] = 1;
            d.push({title: title + (cnt ? ' ' + cnt : ''), url: $(u).lazyRule(tuGalleryFn),
                pic_url: pic || '', img: pic || '', col_type: 'movie_3', desc: cnt ? cnt + ' · 点击进入图集' : '点击进入图集'});
        }
    });
    setResult(d);
};

// 详情兜底：正常入口走卡片 lazyRule，此函数仅兼容"直接打开详情页"
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '写真图集';
    var mt = /<div class="Title222"><h3>([^<]+)<\/h3>/.exec(html);
    if (mt) title = mt[1].trim();
    var imgs = [];
    var seen = {};
    var re = /<img[^>]+src="(https?:\/\/pic\.tutu236\.cc\/picss\/[^"]+)"[^>]*class="tupian_img"/g;
    var m;
    while ((m = re.exec(html)) !== null) {
        var x = String(m[1]);
        if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
    }
    if (!imgs.length) { setResult([]); return; }
    setResult([{title: title, url: 'pics://' + imgs.join('&&'), pic_url: imgs[0], img: imgs[0],
        col_type: 'movie_1', desc: imgs.length + '张 · 点击进入图集'}]);
};
