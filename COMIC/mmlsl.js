// MMLSL 美女写真 - 海阔视界新版规则 (type:picture)
// 元数据 JSON 用 eval(fetch(本文件)) 调用 baseParse/searchParse/secParse
// Typecho + mdphoto 主题：图片明文直连 img.5983.org，无需解密
// 写真站无目录页：列表卡片点击直接 lazyRule 返回 pics:// 进多图模式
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

// 图集解析（懒回调专用，零外部依赖）：fetch 详情页提全部 data-xurl，返回 pics://
// 会被序列化到独立环境执行，只用 input/fetch/String 等内置能力
var mmGalleryFn = _ => {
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

// 列表解析（首页/分类/搜索共用）：按 ajax-post 卡片块切分 + URL 去重
// 关键：卡片 url 用 lazyRule，点击时直接返回整组 pics:// → 跳过目录页
var mmListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(mmListHtml() || '');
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
                url: $(url).lazyRule(mmGalleryFn),
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: cnt ? cnt + ' · 点击进入图集' : '点击进入图集',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类
var baseParse = _ => mmListParse();

// 搜索：/?s=**  结果页卡片结构与列表一致
var searchParse = _ => mmListParse();

// 详情兜底：写真站无目录页，直接从当前页提全部图返回单个 pics 项
// 正常入口走卡片 lazyRule，此函数仅兼容"直接打开详情页 URL"的场景
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '写真图集';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].split('-')[0].trim();
    var imgs = [];
    var re = /data-xurl="([^"]+)"/g;
    var m;
    while ((m = re.exec(html)) !== null) {
        var x = m[1];
        if (x.indexOf('//') === 0) x = 'https:' + x;
        if (x.indexOf('http') === 0 && imgs.indexOf(x) < 0) imgs.push(x);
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
