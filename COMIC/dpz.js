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
            // ★v12 排行榜差异化逻辑：内联 fetch 每个子条目 → 汇总正文图 → 返回一个 pics:// 合集。
            //   ★铁律：本函数源码会被 $(url).lazyRule() 整段塞进每张卡片 URL，源码(含注释)里绝不可
            //    出现规则委派标记字面量，否则客户端按该标记 split 会从中间截断函数 →
            //    「未结束的字符串字面量」且所有分类卡片一起坏（v11 全分类崩溃的根因）。
            //   委派二次解析统一改为内联 fetch 循环，既聚合 pics 又不触发规则二次序列化。
            var cateHint = '';
            try { cateHint = String(MY_URL || ''); } catch (ce0) {}
            try { log('[DPZ] ranking branch hit, subs>=' + dirCount + ', MY_URL=' + cateHint + ', input=' + u); } catch (le0) {}
            var rAll = /<a[^>]*href="([^"]*\/archives\/\d+\/)"[^>]*class="[^"]*btn-primary[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
            var ram;
            var subUrls = [];
            var subSeen = {};
            while ((ram = rAll.exec(bodyB)) !== null) {
                var su0 = String(ram[1]).split('\\/').join('/');
                if (su0.indexOf('http') !== 0) su0 = DPZ_HOST + (su0.indexOf('/') === 0 ? su0 : '/' + su0);
                if (!subSeen[su0]) { subSeen[su0] = 1; subUrls.push(su0); }
            }
            // 紧凑解密回调：与 dpzDecFn 同算法、零外部变量；禁逻辑与号（会破坏 pics:// 的 && 分割）
            var decFn = _ => {
                try {
                    var ji = new JavaImporter();
                    ji.importPackage(Packages.com.example.hikerview.utils);
                    ji.importPackage(Packages.javax.crypto);
                    ji.importPackage(Packages.javax.crypto.spec);
                    with (ji) {
                        var raw = FileUtil.toBytes(input);
                        if (!raw || raw.length < 32) return input;
                        var kk = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                        var vv = java.lang.reflect.Array.newInstance(java.lang.Byte.TYPE, 16);
                        var ks = 'f5d965df75336270', ivs = '97b60394abc2fbe1';
                        for (var ii = 0; ii < 16; ii++) { kk[ii] = ks.charCodeAt(ii); vv[ii] = ivs.charCodeAt(ii); }
                        var cc = Cipher.getInstance('AES/CBC/PKCS5Padding');
                        cc.init(Cipher.DECRYPT_MODE, new SecretKeySpec(kk, 'AES'), new IvParameterSpec(vv));
                        var pp = cc.doFinal(raw);
                        var f0 = pp[0] & 255;
                        var f1 = pp[1] & 255;
                        var ok = 0;
                        if (f0 === 255) { if (f1 === 216) ok = 1; }
                        if (f0 === 137) { if (f1 === 80) ok = 1; }
                        if (ok === 1) return FileUtil.toInputStream(pp);
                        return input;
                    }
                } catch (ee) { return input; }
            };
            var allImgs = [];
            var imgSeen = {};
            for (var si = 0; si < subUrls.length; si++) {
                try {
                    var sh = String(fetch(subUrls[si], {headers: {'User-Agent': 'Mozilla/5.0'}}));
                    var sPos = sh.indexOf('class="post-content" itemprop="articleBody"');
                    if (sPos < 0) sPos = sh.indexOf('itemprop="articleBody"');
                    var sBody = sPos >= 0 ? sh.substring(sPos) : sh;
                    var sEnd = sBody.indexOf('ssp-article-bottom-banner');
                    if (sEnd > 0) sBody = sBody.substring(0, sEnd);
                    var ir = /z-image-loader-url="(https?:\/\/[^"]+)"/g;
                    var imm;
                    var perCount = 0;
                    while ((imm = ir.exec(sBody)) !== null) {
                        if (perCount >= 20) break;
                        var ix = String(imm[1]).replace(/&amp;/g, '&');
                        if (ix.indexOf('http') === 0 && !imgSeen[ix]) { imgSeen[ix] = 1; allImgs.push(ix); perCount++; }
                    }
                    try { log('[DPZ] ranking sub ' + (si + 1) + ' imgs=' + perCount); } catch (le1) {}
                } catch (fe) { try { log('[DPZ] ranking sub ' + (si + 1) + ' fetch failed'); } catch (le2) {} }
            }
            if (allImgs.length) {
                var pout = [];
                for (var pi = 0; pi < allImgs.length; pi++) pout.push($(allImgs[pi]).image(decFn));
                var picsUrl = 'pics://' + pout.join('&&');
                try { log('[DPZ] ranking pics total=' + allImgs.length + ', urlLen=' + picsUrl.length); } catch (le3) {}
                return picsUrl;
            }
            try { log('[DPZ] ranking no imgs, fallback'); } catch (le4) {}
            return '';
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
            d.push({
                title: title,
                url: $(url).lazyRule(dpzOpenFn),
                pic_url: cover,
                img: cover,
                col_type: 'movie_3',
                desc: 'v12 · 视频优先 · 排行榜聚合图集',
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
        if (stt && !sSeen[su]) { sSeen[su] = 1; sList.push({title: stt, url: su, col_type: 'text_2', desc: '二级目录 · 点击进入'}); }
    }
    if (sList.length >= 2) { setResult(sList); return; }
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

// v12: 排行榜差异化二级解析全部内联在 dpzOpenFn 的 lazyRule 里（内容+MY_URL 识别 → 内联 fetch 子条目 → pics:// 合集）。
//      ★铁律：dpzOpenFn 源码会被 $(url).lazyRule() 整段塞进每张卡片 URL，源码(含注释)内绝不可
//      出现规则委派标记的字面量，否则客户端按该标记 split 会从中间截断 → 所有分类一起报
//      「未结束的字符串字面量」（v11 全分类崩溃根因，已用真实 Hikerurl.js + 客户端切分复现）。
//      历史：v8 pageList 子页格式错误 → v9/v10 $(url).rule(fn) 回调 toString 被二次序列化破坏 →
//      v11 极简规则字符串仍因含标记字面量截断全部分类 → v12 改内联聚合。

