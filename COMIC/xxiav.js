// XXIAV寫真館 - 海阔视界新版规则 (type:picture, group:📷写真)
// WordPress 写真站：列表卡片 gp-grid-cover/entry-title；正文分 N 页，每页约6张图，图片明文直连 imga.xxiav.com
// 写真站无目录页：列表卡片点击直接 lazyRule 返回 pics:// 全图集
var XX_HOST = 'https://www.xxiav.com';

// 取列表 HTML：优先框架已加载的当前页，兜底自行 fetch
var xxListHtml = _ => {
    var html = getResCode();
    if (html && String(html).indexOf('gp-grid-cover') >= 0) return html;
    try {
        var u = String(MY_URL || '');
        if (u.indexOf('http') === 0) {
            return fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}});
        }
    } catch (e) {}
    return html;
};

// 图集懒回调（零外部依赖，host 内联）：fetch 详情页首页取总页数，遍历所有分页收全部图，返回 pics://
var xxGalleryFn = _ => {
    var base = String(input || '');
    try {
        var host = 'https://www.xxiav.com';
        var firstHtml = String(fetch(base, {headers: {'User-Agent': 'Mozilla/5.0'}}));
        var imgs = [];
        var seen = {};
        var reImg = /<img[^>]+src="(https?:\/\/imga\.xxiav\.com\/wp-content\/uploads\/[^"]+)"/g;
        var collect = function (h) {
            var m;
            while ((m = reImg.exec(h)) !== null) {
                var x = String(m[1]).replace(/&amp;/g, '&');
                if (x.indexOf('http') === 0 && !seen[x]) { seen[x] = 1; imgs.push(x); }
            }
        };
        collect(firstHtml);
        // 正文分页：详情页URL/N (N=2..max)，从分页控件取最大页码
        var maxPage = 0;
        var pnums = firstHtml.match(/class="post-page-numbers"[^>]*>\s*<span class="gp-page-num">(\d+)<\/span>/g) || [];
        for (var i = 0; i < pnums.length; i++) {
            var nm = /gp-page-num">(\d+)</.exec(pnums[i]);
            if (nm) { var n = parseInt(nm[1], 10); if (n > maxPage) maxPage = n; }
        }
        for (var p = 2; p <= maxPage; p++) {
            try {
                var ph = String(fetch(base + '/' + p, {headers: {'User-Agent': 'Mozilla/5.0'}}));
                collect(ph);
            } catch (e) {}
        }
        if (!imgs.length) return '';
        return 'pics://' + imgs.join('&&');
    } catch (e) { return ''; }
};

// 列表解析（首页/分类/搜索共用）：按 article 切块 + URL 去重
// 卡片 url 用 lazyRule，点击时遍历详情页所有分页返回整组 pics:// → 跳过目录页
var xxListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(xxListHtml() || '');
    var blocks = html.match(/<article\b[\s\S]*?<\/article>/g) || [];
    var pick = (s, re) => { var m = re.exec(s); return m ? String(m[1]).trim() : ''; };
    blocks.forEach(function (block) {
        if (block.indexOf('gp-grid-cover') < 0) return;
        var url = pick(block, /class="gp-grid-cover"\s+href="([^"]+)"/);
        var pic = pick(block, /<img[^>]+src="([^"]+)"/);
        var title = pick(block, /class="entry-title"[^>]*>\s*<a[^>]*>([^<]+)<\/a>/);
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : XX_HOST + (url.indexOf('/') === 0 ? url : '/' + url);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : XX_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (title && url && !seen[url]) {
            seen[url] = 1;
            title = title.replace(/&#038;/g, '&').replace(/&amp;/g, '&');
            d.push({
                title: title,
                url: $(url).lazyRule(xxGalleryFn),
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: '点击进入图集',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类
var baseParse = _ => xxListParse();

// 搜索：/?s=**  结果页卡片结构与列表一致（翻页由模板 /page/N/?s=** 控制）
var searchParse = _ => xxListParse();

// 详情兜底：正常入口走卡片 lazyRule，此函数仅兼容"直接打开详情页"的场景
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '写真图集';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].replace(/&#8211;/g, '-').split('-')[0].trim();
    var imgs = [];
    var seen = {};
    var re = /<img[^>]+src="(https?:\/\/imga\.xxiav\.com\/wp-content\/uploads\/[^"]+)"/g;
    var m;
    while ((m = re.exec(html)) !== null) {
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
