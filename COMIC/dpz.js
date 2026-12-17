// 吃瓜网(dpz3pzoteix4e.cloudfront.net, canonical cgw666.com) - 海阔视界新版规则 (type:picture, group:📷写真)
// Typecho + Mirages 主题，UTF-8：列表卡片 a.archive-link-data(href=/archives/ID/) + x-bg-loader-url 封面 + h2.post-card-title
// 详情正文 div.post-content[itemprop=articleBody] 内 img 的 z-image-loader-url 存真实图(src 是占位图)，图片 pic.utukdp.cn 明文直连
// 写真站无目录页：列表卡片点击直接 lazyRule 返回 pics:// 全图集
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

// 图集懒回调（零外部依赖）：fetch 详情页 → 正文 post-content 内取全部 z-image-loader-url → pics://
var dpzGalleryFn = _ => {
    var u = String(input || '');
    try {
        var h = String(fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}}));
        var start = h.indexOf('class="post-content" itemprop="articleBody"');
        if (start < 0) start = h.indexOf('itemprop="articleBody"');
        var body = h;
        if (start >= 0) {
            var end = h.indexOf('ssp-article-bottom-banner', start);
            body = end > start ? h.substring(start, end) : h.substring(start);
        }
        var imgs = [];
        var seen = {};
        var re = /z-image-loader-url="(https?:\/\/[^"]+)"/g;
        var m;
        while ((m = re.exec(body)) !== null) {
            var x = String(m[1]).replace(/&amp;/g, '&');
            if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
        }
        if (!imgs.length) return '';
        return 'pics://' + imgs.join('&&');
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
        var pic = pick(block, /x-bg-loader-url="([^"]+)"/);
        var title = pick(block, /class="post-card-title"[^>]*>([\s\S]*?)<\/h2>/);
        if (title) title = String(title).replace(/<[^>]+>/g, '').trim();
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : DPZ_HOST + (url.indexOf('/') === 0 ? url : '/' + url);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : DPZ_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title,
                url: $(url).lazyRule(dpzGalleryFn),
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: '点击进入图集',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类：url 模板 https://dpz3pzoteix4e.cloudfront.net/category/fyclass/fypage/
// 首页分类标识为空 → /category//fypage/ 不成立，故首页单独用 /page/fypage/；分类用 category 模板
var baseParse = _ => dpzListParse();

// 搜索：/?s=关键词，分页 /page/N/?s=关键词，结果卡片与列表一致
var searchParse = _ => dpzListParse();

// 详情兜底：写真站无目录页，直接从当前页正文提全部图返回单个 pics 项
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '吃瓜图集';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].split('-')[0].trim();
    var start = html.indexOf('class="post-content" itemprop="articleBody"');
    var body = start >= 0 ? html.substring(start) : html;
    var imgs = [];
    var seen = {};
    var re = /z-image-loader-url="(https?:\/\/[^"]+)"/g;
    var m;
    while ((m = re.exec(body)) !== null) {
        var x = String(m[1]).replace(/&amp;/g, '&');
        if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
    }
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
