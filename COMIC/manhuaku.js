// 漫画库 manhuaku.com.cn - 海阔视界新版规则 (type:picture)
// 静态 HTML：分类页/搜索页卡片结构一致，纯正则切块
// 详情页本身就是章节目录 -> 卡片给裸 URL，进 detail_find_rule(secParse)
// 全章节走 POST /comic/{id} JSON；章节图片 data-src 明文 webp，防盗链需 Referer
var MH_HOST = 'https://www.manhuaku.com.cn';
var MH_VER = 1;
var MH_UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

// 取当前页 HTML：优先框架已加载内容，兜底自行 fetch
var mhHtml = _ => {
    var h = getResCode();
    if (h && String(h).indexOf('class="book"') >= 0) return String(h);
    try {
        var u = String(MY_URL || '');
        if (u.indexOf('http') === 0) return fetch(u, {headers: {'User-Agent': MH_UA, 'Referer': MH_HOST + '/'}});
    } catch (e) {}
    return String(h || '');
};

// 列表卡片解析：分类页与搜索页结构一致
var mhCards = _ => {
    var d = [];
    var seen = {};
    var html = mhHtml();
    var re = /<a\s+class="book"\s+href="([^"]+)"[^>]*>[\s\S]*?background-image:url\('([^']+)'\)[\s\S]*?<h3>([^<]+)<\/h3>/g;
    var m;
    while ((m = re.exec(html)) !== null) {
        var link = m[1];
        var pic = m[2];
        var title = String(m[3]).trim();
        var latest = '';
        var lm = /data-title="([^"]*)"/.exec(m[0]);
        if (lm) latest = lm[1];
        if (link.indexOf('http') !== 0) link = MH_HOST + (link.indexOf('/') === 0 ? link : '/' + link);
        if (pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : MH_HOST + (pic.indexOf('/') === 0 ? pic : '/' + pic);
        if (!title || seen[link]) continue;
        seen[link] = 1;
        d.push({
            title: title,
            url: link,
            pic_url: pic,
            img: pic,
            col_type: 'movie_3',
            desc: (latest ? latest + ' · ' : '') + 'v' + MH_VER + ' 点开看章节'
        });
    }
    return d;
};

// 首页 / 分类
var baseParse = _ => { setResult(mhCards()); };

// 搜索：/search?query=**&page=fypage（独立解析，不继承其它入口）
var searchParse = _ => { setResult(mhCards()); };

// 章节图片懒解析（独立环境，零外部引用）：从章节页 data-src 提明文图，返回 pics://
// 图片需 Referer，站点无 Referer 会直接断连；@headers 拼在每张图 URL 末尾
var mhChapterFn = _ => {
    var u = String(input || '');
    try {
        var h = fetch(u, {headers: {'User-Agent': 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36', 'Referer': 'https://www.manhuaku.com.cn/'}});
        var imgs = [];
        var re = /data-src="(https?:\/\/[^"]+)"/g;
        var m;
        while ((m = re.exec(h)) !== null) {
            var x = m[1];
            if (imgs.indexOf(x) < 0) imgs.push(x);
        }
        if (!imgs.length) return '';
        var hdr = '@headers={"Referer":"https://www.manhuaku.com.cn/","User-Agent":"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"}';
        var out = [];
        for (var i = 0; i < imgs.length; i++) out.push(imgs[i] + hdr);
        return 'pics://' + out.join('&&');
    } catch (e) { return ''; }
};

// 详情 = 章节目录：POST /comic/{id} 取全章节（服务端 HTML 只给最新12章）
var secParse = _ => {
    var u = String(MY_URL || '');
    var m = /\/comic\/(\d+)(?:\.html)?/.exec(u);
    if (!m) { setResult([]); return; }
    var cid = m[1];
    var chs = [];
    try {
        var txt = fetch(MH_HOST + '/comic/' + cid, {method: 'POST', body: {}, headers: {'User-Agent': MH_UA, 'Referer': u}});
        var j = JSON.parse(txt);
        if (j && j.data && j.data.chapters) chs = j.data.chapters;
    } catch (e) {}
    // 兜底：接口异常时取 HTML 初始章节
    if (!chs.length) {
        var h = mhHtml();
        // 只取章节目录容器，避免把"开始阅读/最新章节/从第一章开始"也算成章节
        var box = /<div class="chapters" id="chaptersList">([\s\S]*?)<\/div>/.exec(h);
        var scope = box ? box[1] : '';
        var re = /<a href="(\/chapter\/[^"]+)"[^>]*>([^<]+)<\/a>/g;
        var mm;
        while ((mm = re.exec(scope)) !== null) {
            var im = /-(\d+)\.html/.exec(mm[1]);
            if (im) chs.push({id: im[1], chapterName: String(mm[2]).trim()});
        }
    }
    var d = [];
    for (var i = 0; i < chs.length; i++) {
        var ch = chs[i];
        var cu = MH_HOST + '/chapter/' + cid + '-' + ch.id + '.html';
        d.push({
            title: String(ch.chapterName || '第' + (i + 1) + '话'),
            url: $(cu).lazyRule(mhChapterFn),
            col_type: 'text_2',
            desc: 'v' + MH_VER + ' 点开看图'
        });
    }
    setResult(d);
};
