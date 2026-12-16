// 樱花动漫 yhdmtv.cc - 海阔视界新版规则 (eval(fetch) 加载)
// 列表/搜索/详情/播放地址二次解析
// 注意：海阔引擎把 const 当函数级作用域，同一函数内禁止同名变量，全部用 var + 唯一命名
var YH_HOST = 'https://www.yhdmtv.cc';

// 列表 HTML：优先取框架已加载的当前页，兜底自行 fetch
var yhListHtml = _ => {
    var html = getResCode();
    if (html && String(html).indexOf('module-poster-item') >= 0) return html;
    try {
        var listUrl = String(MY_URL || '');
        var fp = listUrl.match(/\[firstPage=([^\]]+)\]/);
        listUrl = fp ? fp[1] : listUrl.replace(/fypage/g, '1');
        if (listUrl.indexOf('http') === 0) {
            return fetch(listUrl, {headers: {'User-Agent': 'Mozilla/5.0'}});
        }
    } catch (e) {}
    return html;
};

// 列表解析：切 a.module-poster-item 块，取标题/链接/封面/备注
var yhCards = (html, host) => {
    var d = [], seen = {};
    var blocks = String(html || '').match(/<a[^>]*href="\/p\/[^"]+"[^>]*class="module-poster-item[^"]*"[\s\S]*?<\/a>/g) || [];
    var pick = (s, re) => { var mm = re.exec(s); return mm ? mm[1].trim() : ''; };
    blocks.forEach(function (b) {
        var url = pick(b, /href="([^"]+)"/);
        var title = pick(b, /<h3[^>]*class="module-poster-item-title"[^>]*>([\s\S]*?)<\/h3>/).replace(/<[^>]+>/g, '').trim();
        var pic = pick(b, /data-original="([^"]+)"/) || pick(b, /<img[^>]*src="([^"]+)"/);
        var note = pick(b, /class="module-item-note"[^>]*>([\s\S]*?)<\/div>/).replace(/<[^>]+>/g, '').trim();
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : host + url;
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : host + pic;
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title + (note ? ' [' + note + ']' : ''),
                url: url,
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: note || '',
            });
        }
    });
    return d;
};

// 首页/分类
var baseParse = _ => setResult(yhCards(yhListHtml(), YH_HOST));

// 搜索：结果由 /om-search/api 返回 JSON，自行请求
var searchParse = _ => {
    var d = [], seen = {};
    var kw = '';
    var myUrl = String(MY_URL || '');
    try {
        var km = myUrl.match(/[?&]keyword=([^&]+)/);
        if (km) kw = decodeURIComponent(km[1]);
    } catch (e) {}
    if (!kw && typeof input === 'string') kw = input;
    var page = 1;
    try { if (MY_PAGE && MY_PAGE > 1) page = MY_PAGE; } catch (e) {}
    if (!kw) { setResult(d); return; }
    var txt = '';
    try {
        txt = fetch(YH_HOST + '/om-search/api?q=' + encodeURIComponent(kw) + '&page=' + page, {headers: {'User-Agent': 'Mozilla/5.0', 'Referer': YH_HOST + '/'}});
    } catch (e) {}
    var hits = [];
    try { hits = (JSON.parse(txt).hits) || []; } catch (e) {}
    hits.forEach(function (h) {
        var id = h.id, cat = h.cat;
        if (!id || !cat) return;
        var url = YH_HOST + '/p/' + id + '/' + cat + '/0';
        if (seen[url]) return;
        seen[url] = 1;
        var pic = h.pic || '';
        d.push({
            title: h.title + (h.note ? ' [' + h.note + ']' : ''),
            url: url,
            pic_url: pic,
            img: pic,
            col_type: 'movie_3',
            desc: (h.year || '') + (h.region ? ' · ' + h.region : '') + (h.cat_name ? ' · ' + h.cat_name : ''),
        });
    });
    setResult(d);
};

// 详情 + 剧集目录
var secParse = _ => {
    var d = [];
    var html = getResCode();
    if (!html || String(html).indexOf('module-play-list') < 0) {
        try { html = fetch(String(MY_URL || ''), {headers: {'User-Agent': 'Mozilla/5.0'}}); } catch (e) {}
    }
    html = String(html || '');
    var name = '', cover = '', desc = '';
    // h1 内 div 的 title 属性是纯影片名；h1&&Text 会带上"第01集"，不用
    var m1 = /<h1[^>]*>[\s\S]*?<div[^>]*title="([^"]+)"[^>]*>/.exec(html);
    if (m1) name = m1[1].trim();
    if (!name) { var m2 = /<meta[^>]*name="keywords"[^>]*content="([^,]+)"/.exec(html); if (m2) name = m2[1].trim(); }
    if (!name) {
        var m3 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
        name = m3 ? m3[1].replace(/<[^>]+>/g, '').replace(/在线观看.*/, '').replace(/第\d+集.*/, '').trim() : '樱花动漫';
    }
    try { cover = pdfh(html, '.detail&&.detail-pic&&img&&data-original') || pdfh(html, '.module-item-pic&&img&&data-original'); } catch (e) {}
    if (!cover) { var m4 = /<img[^>]*data-original="([^"]+)"[^>]*alt="[^"]*"/.exec(html); cover = m4 ? m4[1] : ''; }
    try { desc = (pdfh(html, '.detail&&.detail-info&&.detail-desc&&Text') || '').replace(/简介[:：]?/, '').trim(); } catch (e) {}
    if (!desc) { var m5 = /<div[^>]*class="[^"]*detail-desc[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(html); desc = m5 ? m5[1].replace(/<[^>]+>/g, '').replace(/简介[:：]?/, '').trim() : ''; }
    if (cover && cover.indexOf('http') !== 0) cover = cover.indexOf('//') === 0 ? 'https:' + cover : YH_HOST + cover;

    // 详情头项
    d.push({
        title: name,
        url: String(MY_URL || ''),
        pic_url: cover,
        desc: desc,
        col_type: 'movie_1',
    });

    // 剧集：/p/ 详情页只渲染最近10集，/v/{id}/{cat} 分集页含完整列表，优先取后者
    var epHtml = html;
    var pm = /\/p\/(\d+)\/(\d+)/.exec(String(MY_URL || ''));
    if (pm) {
        try {
            var vUrl = YH_HOST + '/v/' + pm[1] + '/' + pm[2];
            var vHtml = String(fetch(vUrl, {headers: {'User-Agent': 'Mozilla/5.0'}}) || '');
            if (vHtml.indexOf('module-play-list-link') >= 0) epHtml = vHtml;
        } catch (e) {}
    }
    var eps = [];
    var epRe = /<a[^>]*href="(\/p\/\d+\/\d+\/\d+)"[^>]*class="module-play-list-link"[^>]*>\s*<span>([\s\S]*?)<\/span>/g;
    var em;
    while ((em = epRe.exec(epHtml)) !== null) {
        eps.push({title: em[2].trim(), url: (em[1].indexOf('http') === 0 ? em[1] : YH_HOST + em[1])});
    }
    // lazyRule 回调会被序列化到独立环境执行，函数体内零外部依赖：从剧集页提取 Iyplayer.sources[0] 的 s、顶层 x，请求 openapi 拿 m3u8
    var playFn = () => {
        var host = 'https://www.yhdmtv.cc';
        try {
            var purl = input.indexOf('http') === 0 ? input : host + input;
            var page = String(fetch(purl, {headers: {'User-Agent': 'Mozilla/5.0'}}));
            var sm = /"sources":\[\{"id":(\d+)[^}]*?"s":"([a-z0-9]+)"/.exec(page);
            var xm = /"x":"([a-z0-9]+)"/.exec(page);
            if (!sm || !xm) return '';
            var sid = sm[1], sv = sm[2], xv = xm[1];
            var api = host + '/openapi/playline/' + sid + '?e=' + xv + '&s=' + sv + '&d=20803';
            var r = JSON.parse(fetch(api, {headers: {'User-Agent': 'Mozilla/5.0', 'Referer': host + '/'}}));
            var m3u8 = r && r.data && r.data.url;
            if (!m3u8 || m3u8.indexOf('http') !== 0) return '';
            return m3u8;
        } catch (e) { return ''; }
    };
    eps.forEach(function (ep) {
        d.push({
            title: ep.title,
            url: $(ep.url).lazyRule(playFn),
            col_type: 'text_2',
        });
    });
    setResult(d);
};
