// MMLSL 美女写真 - 海阔视界新版规则 (type:picture)
// 元数据 JSON 用 eval(fetch(本文件)) 调用 baseParse/searchParse/secParse
// Typecho + mdphoto 主题：图片明文直连 img.5983.org，无需解密
var MM_HOST = 'https://www.mmlsl.com';

// 取列表 HTML：优先框架已加载的当前页，兜底自行 fetch
var mmListHtml = _ => {
    var html = getResCode();
    if (html && String(html).indexOf('ajax-post') >= 0) return html;
    try {
        var u = String(MY_URL || '');
        if (u.indexOf('http') === 0) {
            return fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}});
        }
    } catch (e) {}
    return html;
};

// 列表解析（首页/分类/搜索共用）：按 ajax-post 卡片块切分 + URL 去重
var mmListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(mmListHtml() || '');
    // 每个卡片是 <div class="mdui-col-xs-6 ... ajax-post ...">...</div> 块
    var blocks = html.match(/<div[^>]*class="[^"]*ajax-post[^"]*"[\s\S]*?<\/a>\s*<\/div>\s*<\/div>/g) || [];
    var pick = (s, re) => { var m = re.exec(s); return m ? m[1].trim() : ''; };
    blocks.forEach(function (block) {
        var url = pick(block, /itemprop="url"\s+href="([^"]+)"/);
        var pic = pick(block, /data-xurl="([^"]+)"/);
        var title = pick(block, /class="mdui-typo-title[^"]*"[^>]*>\s*([^<]+)/);
        var cnt = pick(block, /\[(\d+P)\]/);
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : MM_HOST + (url.indexOf('/') === 0 ? url : '/' + url);
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : MM_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title + (cnt ? ' ' + cnt : ''),
                url: url,
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: cnt || '',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类
var baseParse = _ => mmListParse();

// 搜索：/?s=**  结果页卡片结构与列表一致
var searchParse = _ => mmListParse();

// 详情：写真图集，lazyRule 一次性返回整组 pics://
var secParse = _ => {
    var d = [];
    var html = String(getResCode() || '');
    var title = '写真图集';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].split('-')[0].trim();
    var coverM = /data-xurl="([^"]+)"/.exec(html);
    var cover = coverM ? coverM[1] : '';
    var pageUrl = String(MY_URL || '');

    // 头项
    d.push({
        title: title,
        url: pageUrl,
        pic_url: cover,
        img: cover,
        col_type: 'movie_1',
        desc: '',
    });

    // 图集项：点击时用 lazyRule 抓详情页全部图片，拼成 pics://
    // lazyRule 回调序列化到独立环境，零外部依赖（host/正则全部内联）
    var galleryFn = () => {
        var u = String(input || '');
        try {
            var h = fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}});
            var imgs = [];
            var re = /data-xurl="([^"]+)"/g;
            var m;
            while ((m = re.exec(h)) !== null) {
                var x = m[1];
                if (x.indexOf('//') === 0) x = 'https:' + x;
                if (x.indexOf('http') === 0 && imgs.indexOf(x) < 0) imgs.push(x);
            }
            if (!imgs.length) return '';
            return 'pics://' + imgs.join('&&');
        } catch (e) { return ''; }
    };
    d.push({
        title: title + ' · 查看全部图片',
        url: $(pageUrl).lazyRule(galleryFn),
        col_type: 'text_2',
        desc: '点击进入图集',
    });
    setResult(d);
};
