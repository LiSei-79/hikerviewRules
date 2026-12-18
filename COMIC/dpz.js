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

// 图片解密回调 v5（$(url).image(fn) → url@headers={}@js=(fn)()）：input 为 InputStream，返回必须为 InputStream
// 逆向站点 /usr/themes/Mirages/js/7.10.0/image.20261207.js 得到（十进制字符码混淆）：
//   key = cc("102_53_100_57_54_53_100_102_55_53_51_51_54_50_55_48") = f5d965df75336270
//   iv  = cc("57_55_98_54_48_51_57_52_97_98_99_50_102_98_101_49") = 97b60394abc2fbe1
//   算法 = CryptoJS.AES.decrypt(..., CBC, Pkcs7)，站点 fetch blob → 解密 → Blob → objectURL
//   crypto-manager.js 里的 media_key/media_iv 是另一套（RSA 动态下发，用于接口/上传），不要混用
// v4 纯 JS AES 每图 4KB 回调 + 逐字节解释执行，20 张封面把 UI 线程拖死（慢/闪退）。
// v5 改 Java 原生 Cipher：本地 java8 实测 100928B 密文 → 100918B 明文 ff d8 ff db。
// ★ 独立环境：零外部变量、零块级声明关键字、源码禁逻辑与号（会破坏 pics:// 分割）。
var dpzImgDecodeFn = _ => {
    try {
        var dpzJi = new JavaImporter();
        dpzJi.importPackage(Packages.com.example.hikerview.utils);
        dpzJi.importPackage(Packages.javax.crypto);
        dpzJi.importPackage(Packages.javax.crypto.spec);
        with (dpzJi) {
            var dpzMark = dpzH => { try { var dpzMb = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 69); for (var dpzMi = 0; dpzMi < 69; dpzMi++) dpzMb[dpzMi] = parseInt(dpzH.substr(dpzMi * 2, 2), 16); return FileUtil.toInputStream(dpzMb); } catch (e2) { return input; } };
            try {
                var dpzRaw = FileUtil.toBytes(input);
                if (!dpzRaw || dpzRaw.length < 32) return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082');
                var dpzKey = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                var dpzIv = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                var dpzKs = 'f5d965df75336270', dpzIs = '97b60394abc2fbe1';
                for (var dpzI = 0; dpzI < 16; dpzI++) { dpzKey[dpzI] = dpzKs.charCodeAt(dpzI); dpzIv[dpzI] = dpzIs.charCodeAt(dpzI); }
                var dpzC = Cipher.getInstance('AES/CBC/PKCS5Padding');
                dpzC.init(Cipher.DECRYPT_MODE, new SecretKeySpec(dpzKey, 'AES'), new IvParameterSpec(dpzIv));
                var dpzP = dpzC.doFinal(dpzRaw);
                var dpzA = dpzP[0] & 255, dpzB = dpzP[1] & 255, dpzC3 = dpzP[2] & 255;
                var dpzOk = 0;
                if (dpzA === 255) { if (dpzB === 216) { if (dpzC3 === 255) dpzOk = 1; } }
                if (dpzA === 137) { if (dpzB === 80) { if (dpzC3 === 78) dpzOk = 1; } }
                if (dpzOk === 1) return FileUtil.toInputStream(dpzP);
                return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c636060f80f00010301000889c2ec0000000049454e44ae426082');
            } catch (dpzErr) { return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082'); }
        }
    } catch (dpzErr2) { return input; }
    return input;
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
    // lazyRule 独立环境，解密回调必须内联；与 dpzImgDecodeFn 同款但不得引用外部变量
    var dpzDecFn = _ => {
        try {
            var dpzJi = new JavaImporter();
            dpzJi.importPackage(Packages.com.example.hikerview.utils);
            dpzJi.importPackage(Packages.javax.crypto);
            dpzJi.importPackage(Packages.javax.crypto.spec);
            with (dpzJi) {
                var dpzMark = dpzH => { try { var dpzMb = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 69); for (var dpzMi = 0; dpzMi < 69; dpzMi++) dpzMb[dpzMi] = parseInt(dpzH.substr(dpzMi * 2, 2), 16); return FileUtil.toInputStream(dpzMb); } catch (e2) { return input; } };
                try {
                    var dpzRaw = FileUtil.toBytes(input);
                    if (!dpzRaw || dpzRaw.length < 32) return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082');
                    var dpzKey = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                    var dpzIv = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                    var dpzKs = 'f5d965df75336270', dpzIs = '97b60394abc2fbe1';
                    for (var dpzI = 0; dpzI < 16; dpzI++) { dpzKey[dpzI] = dpzKs.charCodeAt(dpzI); dpzIv[dpzI] = dpzIs.charCodeAt(dpzI); }
                    var dpzC = Cipher.getInstance('AES/CBC/PKCS5Padding');
                    dpzC.init(Cipher.DECRYPT_MODE, new SecretKeySpec(dpzKey, 'AES'), new IvParameterSpec(dpzIv));
                    var dpzP = dpzC.doFinal(dpzRaw);
                    var dpzA = dpzP[0] & 255, dpzB = dpzP[1] & 255, dpzC3 = dpzP[2] & 255;
                    var dpzOk = 0;
                    if (dpzA === 255) { if (dpzB === 216) { if (dpzC3 === 255) dpzOk = 1; } }
                    if (dpzA === 137) { if (dpzB === 80) { if (dpzC3 === 78) dpzOk = 1; } }
                    if (dpzOk === 1) return FileUtil.toInputStream(dpzP);
                    return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c636060f80f00010301000889c2ec0000000049454e44ae426082');
                } catch (dpzErr) { return dpzMark('89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082'); }
            }
        } catch (dpzErr2) { return input; }
        return input;
    };
    var u = String(input || '');
    try {
        var h = String(fetch(u, {headers: {'User-Agent': 'Mozilla/5.0'}}));
        // 0) 二级目录识别：排行榜/合集类文章正文含多个 <a class="btn btn-primary" href="/archives/ID/">子条目
        //    这类页自身配图只是示意图，真正内容在各子链接里 → 用官方 $(url).rule(fn) 展开二级列表
        var startB = h.indexOf('class="post-content" itemprop="articleBody"');
        if (startB < 0) startB = h.indexOf('itemprop="articleBody"');
        var bodyB = startB >= 0 ? h.substring(startB) : h;
        var endB = bodyB.indexOf('ssp-article-bottom-banner');
        if (endB > 0) bodyB = bodyB.substring(0, endB);
        // 站点实际写法：<a href="/archives/ID/" target="_blank" class="btn btn-primary">标题</a>（href 在 class 前）
        var dre = /<a[^>]*href="([^"]*\/archives\/\d+\/)"[^>]*class="[^"]*btn-primary[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
        var dm, dirCount = 0;
        while ((dm = dre.exec(bodyB)) !== null) { dirCount++; if (dirCount >= 2) break; }
        if (dirCount >= 2) {
            // ★v15 兜底：若 lazyRule 拿到的仍是目录页(>=2 子链接)，原样返回文章 URL，
            //   让客户端再走一次 detail_find_rule(secParse) 展开目录（不含任何标记字面量）。
            try { log('[DPZ] lazyRule dir -> detail, u=' + u); } catch (de1) {}
            return u;
        }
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
        if (imgs.length) {
            var out = [];
            for (var ii = 0; ii < imgs.length; ii++) out.push($(imgs[ii]).image(dpzDecFn));
            return 'pics://' + out.join('&&');
        }
        return '';
    } catch (e) { return ''; }
};

// 列表解析（首页/分类/搜索共用）：按 archive-link-data 卡片切块 + URL 去重
var dpzListParse = _ => {
    var d = [];
    var seen = {};
    var html = String(dpzListHtml() || '');
    // 分类标识：MY_URL 模板里 fyclass 已被替换为 page/category/mrcg 等；排行榜=category/mrcg
    var listCate = '';
    try { listCate = String(MY_URL || ''); } catch (ce) {}
    var isRankCate = listCate.indexOf('category/mrcg') >= 0;
    try { log('[DPZ] list parse, MY_URL=' + listCate + ', isRank=' + isRankCate); } catch (ce2) {}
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
        // ★v7: 加 cache-buster 换海阔图片缓存 key（第1页反复测试被缓存了早期裂图，第2页无缓存故正常）
        if (pic) { if (pic.indexOf('?') < 0) pic = pic + '?v=7'; else pic = pic + '&v=7'; }
        var cover = pic ? String($(pic).image(dpzImgDecodeFn)).replace(/\s*\n\s*/g, ' ') : '';
        if (title && url && !seen[url]) {
            seen[url] = 1;
            // ★v14 排行榜分类：MY_URL 含 category/mrcg 时，卡片直接给排行榜文章 URL，
            //   进 detail_find_rule(secParse) 只返回正文里的子链接目录列表（不 fetch、不聚合）；
            //   点击任一子链接再走普通详情（视频优先 → 无视频出图集）。普通分类维持 lazyRule 不变。
            var cardUrl = isRankCate ? url : $(url).lazyRule(dpzOpenFn);
            try { log('[DPZ] card isRank=' + isRankCate + ' url=' + url); } catch (cle) {}
            d.push({
                title: title,
                url: cardUrl,
                pic_url: cover,
                img: cover,
                col_type: 'movie_3',
                desc: isRankCate ? 'v15 · 排行榜目录 · 点开选条目' : 'v15 · 视频优先 · 无视频看图集',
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

// 详情兜底：先识别二级目录 → 视频优先 → 无视频才出图集
var secParse = _ => {
    var html = String(getResCode() || '');
    var title = '吃瓜内容';
    var mt = /<title>([^<]+)<\/title>/.exec(html);
    if (mt) title = mt[1].split('-')[0].trim();
    // ★v7: 直接打开排行榜/合集类文章时，同样展开二级目录（与 dpzOpenFn 逻辑一致）
    var sb = html.indexOf('class="post-content" itemprop="articleBody"');
    if (sb < 0) sb = html.indexOf('itemprop="articleBody"');
    var bb = sb >= 0 ? html.substring(sb) : html;
    var eb = bb.indexOf('ssp-article-bottom-banner');
    if (eb > 0) bb = bb.substring(0, eb);
    var sr = /<a[^>]*href="([^"]*\/archives\/\d+\/)"[^>]*class="[^"]*btn-primary[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
    var sm, sList = [], sSeen = {};
    while ((sm = sr.exec(bb)) !== null) {
        var su = String(sm[1]).split('\\/').join('/');
        if (su.indexOf('http') !== 0) su = DPZ_HOST + su;
        var stt = String(sm[2]).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
        // ★v15 排除「猜你喜欢」区块：该区块在正文末尾“猜你喜欢/点击查看”之后，非本排行榜条目
        var ctxBefore = bb.substring(Math.max(0, sm.index - 400), sm.index);
        if (ctxBefore.indexOf('猜你喜欢') >= 0) continue;
        if (stt && !sSeen[su]) {
            sSeen[su] = 1;
            // ★v15 封面取 btn 之前最近的一张排行榜配图（alt=排行榜N），与标题一一对应；
            //   之前误取 btn 之后的图，导致图文错位。不再 fetch 子链接，只从当前页现成 DOM 取。
            var spic = '';
            var pre = bb.substring(Math.max(0, sm.index - 700), sm.index);
            var pim = pre.match(/z-image-loader-url="(https?:\/\/[^"]+)"/g);
            if (pim && pim.length) {
                var pir = /z-image-loader-url="(https?:\/\/[^"]+)"/.exec(pim[pim.length - 1]);
                if (pir) {
                    spic = String(pir[1]).replace(/&amp;/g, '&');
                    if (spic.indexOf('?') < 0) spic += '?v=15'; else spic += '&v=15';
                    try { spic = String($(spic).image(dpzImgDecodeFn)); } catch (spe) { spic = ''; }
                }
            }
            // ★v15 关键修复：条目 url 用 lazyRule(dpzOpenFn)，点击时 fetch 详情页 → 视频优先 → 无视频出图集；
            //   裸文章 URL 会被海阔当成普通网页直接打开（用户反馈的“直接打开网页”）。
            sList.push({title: stt, url: $(su).lazyRule(dpzOpenFn), pic_url: spic, img: spic, col_type: 'movie_3', desc: '排行榜条目 · 点击解析'});
        }
    }
    if (sList.length >= 2) {
        // ★v15 排行榜/合集目录页：只返回子链接目录数组，不 fetch 子链接内容、不做任何聚合。
        //   每条 url = $(文章地址).lazyRule(dpzOpenFn)，点击走动态解析（视频优先 → 无视频出图集）。
        //   分支判断只看页面结构（正文内 >=2 个 btn-primary 子链接），不用分类标识：
        //   子链接详情页只有 1 个 btn-primary，会自动落入下面的普通详情分支，不会再次进这里。
        try { log('[DPZ] secParse ranking catalog(list only), subs=' + sList.length); } catch (sle) {}
        setResult(sList);
        return;
    }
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
    var gallery = [];
    for (var gi = 0; gi < imgs.length; gi++) gallery.push($(imgs[gi]).image(dpzImgDecodeFn));
    setResult([{
        title: title,
        url: 'pics://' + gallery.join('&&'),
        pic_url: gallery[0],
        img: gallery[0],
        col_type: 'movie_1',
        desc: imgs.length + '张 · 点击进入图集',
    }]);
};

// v15（当前）: 排行榜目录列表的三个修正：
//     ① 子条目 url 由裸文章地址改为 $(文章地址).lazyRule(dpzOpenFn)：点击时动态解析
//        （fetch 详情页 → 视频优先 → 无视频出图集），修复“直接打开网页”的问题。
//     ② 封面取 btn btn-primary 之前最近的一张排行榜配图(alt=排行榜N)，与标题一一对应，
//        修复 v14 误取 btn 之后配图导致的图文错位。
//     ③ 排除正文末尾“猜你喜欢/点击查看”区块内的关联排行榜节点。
//     目录层仍只返回子链接数组（title/url/可选 pic/desc），不 fetch 子链接、不聚合；
//     分支只看页面结构(>=2 个 btn-primary)，不用分类标识，排行榜与普通分类保持隔离。
//     ★铁律：dpzOpenFn / dpzImgDecodeFn 源码会被 $(url).lazyRule() / $(pic).image() 整段塞进 URL，
//     源码(含注释)内绝不可出现规则委派标记字面量，否则客户端按标记 split 会截断 → 全部分类报「未结束的字符串字面量」。
//     历史：v12 lazyRule 内联聚合链接为空 → v13 detail 层聚合 pics → v14 纯目录列表(裸URL,图文错位) →
//     v15 目录条目改 lazyRule + 修正配图位置 + 排除猜你喜欢。

