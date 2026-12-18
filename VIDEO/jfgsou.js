// X云搜 海阔视界新版规则（搜索 + 视频解析）
// 铁律：零块级声明，全 var；同名变量唯一；回调零外部依赖
var JF_HOST = 'https://xn---jfgsoucom-4s2r687bes0e8b8dk65a.jfgsou-com.com';

var jfDecode = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

// 首页/分类（用户不需要，留空）
var baseParse = _ => setResult([]);

// 搜索：解析 /search?q= 的 video-card 卡片
var searchParse = _ => {
    var d = [], seen = {};
    var kw = '';
    var myUrl = String(MY_URL || '');
    try {
        var km = myUrl.match(/[?&]q=([^&]+)/);
        if (km) kw = decodeURIComponent(km[1]);
    } catch (e) {}
    if (!kw && typeof input === 'string') kw = input;
    if (!kw) { setResult(d); return; }
    var page = 1;
    try { if (MY_PAGE && MY_PAGE > 1) page = MY_PAGE; } catch (e) {}
    var html = '';
    try { html = String(getResCode() || ''); } catch (e) {}
    if (page > 1 || html.indexOf('video-card') < 0) {
        var surl = JF_HOST + '/search?q=' + encodeURIComponent(kw) + (page > 1 ? '&page=' + page : '');
        try { html = String(fetch(surl, {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    }
    var blocks = html.match(/<article class="video-card">[\s\S]*?<\/article>/g) || [];
    blocks.forEach(function (b) {
        var um = /class="video-thumb"[^>]*href="(\/video\/\d+)"/.exec(b);
        if (!um) um = /href="(\/video\/\d+)"/.exec(b);
        var vid = um ? um[1] : '';
        var tm = /<h3><a[^>]*href="[^"]*"[^>]*>([\s\S]*?)<\/a><\/h3>/.exec(b);
        var title = tm ? tm[1].replace(/<[^>]+>/g, '').replace(/_ title=[\s\S]*$/, '').trim() : '';
        title = jfDecode(title);
        var pm = /data-source-src="([^"]+)"/.exec(b);
        if (!pm) pm = /data-poster-src="([^"]+)"/.exec(b);
        if (!pm) pm = /<img[^>]*src="([^"]+)"/.exec(b);
        var pic = pm ? pm[1] : '';
        if (pic && pic.indexOf('/assets/') === 0) pic = '';
        var cm = /class="card-meta">\s*<span>([^<]*)<\/span>/.exec(b);
        var cat = cm ? jfDecode(cm[1].trim()) : '';
        var dm = /duration-badge[\s\S]*?<\/i>([^<]*)</.exec(b);
        var dur = dm ? dm[1].trim() : '';
        if (!vid || !title) return;
        var url = JF_HOST + vid;
        if (seen[url]) return;
        seen[url] = 1;
        d.push({title: title, url: url, pic_url: pic, img: pic, col_type: 'movie_3', desc: (cat ? cat + ' · ' : '') + dur});
    });
    setResult(d);
};

// 详情 + 播放解析：从详情页 data-play-data-url 取 play JSON，拼 m3u8
var secParse = _ => {
    var d = [];
    var html = '';
    try { html = String(getResCode() || ''); } catch (e) {}
    if (html.indexOf('data-play-data-url') < 0) {
        try { html = String(fetch(String(MY_URL || ''), {headers: {'User-Agent': 'Mozilla/5.0'}})); } catch (e) {}
    }
    html = String(html || '');
    var name = '', cover = '', desc = '';
    var nm = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    if (nm) name = jfDecode(nm[1].replace(/<[^>]+>/g, '').trim());
    var om = /property="og:image"[^>]*content="([^"]+)"/.exec(html);
    if (om) cover = om[1];
    if (!cover) { var pm2 = /data-poster-src="([^"]+)"/.exec(html); if (pm2) cover = pm2[1]; }
    var dm2 = /property="og:description"[^>]*content="([^"]+)"/.exec(html);
    if (dm2) desc = jfDecode(dm2[1]);
    if (!name) name = '视频';
    d.push({title: name, url: String(MY_URL || ''), pic_url: cover, img: cover, desc: desc, col_type: 'movie_1'});

    var playUrl = '';
    var pu = /data-play-data-url="([^"]+)"/.exec(html);
    if (pu) playUrl = pu[1];
    if (!playUrl) {
        var vi = /data-video-page-id="(\d+)"/.exec(html);
        if (vi) playUrl = 'https://pd.xsocdn.com/data/v1/play/' + vi[1] + '.json';
    }
    var m3u8 = '';
    if (playUrl) {
        try {
            var pj = JSON.parse(fetch(playUrl, {headers: {'Accept': 'application/json'}}));
            var lines = (pj && pj.lines) || [];
            var domains = {};
            var dmu = (pj && pj.domain_map_url) || '';
            if (dmu) {
                try { var dj = JSON.parse(fetch(dmu, {headers: {'Accept': 'application/json'}})); domains = (dj && dj.domains) || {}; } catch (e) {}
            }
            if (lines.length) {
                var ln = lines[0];
                var oh = String(ln.host || '').toLowerCase();
                var ov = domains[oh] || {};
                var lsch = String(ov.scheme || ln.scheme || 'https');
                var lnHost = String(ov.host || oh);
                var lpath = String(ln.path || '');
                if (lsch.indexOf('http') === 0 && lnHost && lpath.indexOf('/') === 0) m3u8 = lsch + '://' + lnHost + lpath;
            }
        } catch (e) {}
    }
    if (m3u8) d.push({title: '立即播放', url: m3u8, col_type: 'text_2'});
    setResult(d);
};
