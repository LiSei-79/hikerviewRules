// 开心漫 - 海阔视界新版规则 (pdfh/pdfa/setResult)
// 元信息里 find_rule / searchFind / detail_find_rule 用 eval(fetch(本文件)) 调用下面三个函数
var KX_HOST = 'https://www.kaixinman.com';
var KX_AES_KEY = '5V&RoR%Jf@pJPydF';

// 取列表页 HTML：fypage 由海阔框架替换为真实页码，优先用框架已加载的当前页，避免重复请求
var kxListHtml = _ => {
    let html = getResCode();
    if (html && String(html).indexOf('comic-item') >= 0) return html;
    // 兜底：框架未正确加载时自行拉取。firstPage 语法第一页用指定地址，否则 fypage 兜底为 1
    try {
        let u = String(MY_URL || '');
        const fp = u.match(/\[firstPage=([^\]]+)\]/);
        u = fp ? fp[1] : u.replace(/fypage/g, '1');
        if (u.indexOf('http') === 0) {
            return fetch(u, {headers: {'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0 Mobile Safari/537.36'}});
        }
    } catch (e) {}
    return html;
};

// 列表解析（首页/分类/搜索共用）—— 按 <li> 边界切块 + 链接去重，彻底避免重复
var kxListParse = _ => {
    const d = [];
    const seen = {};
    const html = String(kxListHtml() || '');
    // 每个漫画恰好包在一个 <li class="col-md-6 ..."> 里，用 li 边界切分最稳
    const blocks = html.match(/<li[^>]*>\s*<div class="comic-item">[\s\S]*?<\/li>/g) || [];
    const pick = (s, re) => { const m = re.exec(s); return m ? m[1].trim() : ''; };
    blocks.forEach(block => {
        const title = pick(block, /<div class="comic-info">[\s\S]*?<h4[^>]*>\s*<a[^>]*title="([^"]+)"/)
                   || pick(block, /class="comic-cover[^"]*"[^>]*title="([^"]+)"/);
        let url = pick(block, /<div class="comic-info">[\s\S]*?<h4[^>]*>\s*<a[^>]*href="([^"]+)"/)
               || pick(block, /class="thumb-link"[^>]*href="([^"]+)"/);
        let pic = pick(block, /class="comic-cover[^"]*"[^>]*data-original="([^"]+)"/)
               || pick(block, /class="comic-cover[^"]*"[^>]*src="([^"]+)"/);
        const desc = pick(block, /<p[^>]*>([\s\S]*?)<\/p>/).replace(/<[^>]+>/g, '').trim();
        if (url && url.indexOf('http') !== 0) url = url.indexOf('//') === 0 ? 'https:' + url : KX_HOST + url;
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : KX_HOST + pic;
        // 按 url 去重：即使分页重叠或块边界异常，同一本漫画只保留第一条
        if (title && url && !seen[url]) {
            seen[url] = 1;
            d.push({
                title: title,
                url: url,
                pic_url: pic || '',
                img: pic || '',
                col_type: 'movie_3',
                desc: desc || '',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类
var baseParse = _ => kxListParse();

// 搜索
var searchParse = _ => kxListParse();

// 详情 + 章节目录
var secParse = _ => {
    const d = [];
    const html = getResCode();
    const name = pdfh(html, '.comic-cover-box&&.comic-cover&&title')
              || pdfh(html, '.comic-detail&&h1&&span&&Text')
              || '开心漫';
    const cover = pdfh(html, '.comic-cover-box&&img&&data-original')
               || pdfh(html, '.comic-cover-box&&img&&src');
    const status = pdfh(html, '.comic-cover-box&&.comic-cover&&span&&Text');
    const desc = (pdfh(html, '.desc&&span&&Text') || '').replace('简介：', '');

    // 详情头项
    d.push({
        title: name + (status ? ' [' + status + ']' : ''),
        url: MY_URL,
        pic_url: cover && cover.indexOf('http') === 0 ? cover : (cover ? KX_HOST + cover : ''),
        desc: desc,
        col_type: 'movie_1',
    });

    // 章节：每话用 lazyRule 点开时解密图片
    const chapters = pdfa(html, '.chapter-list&&li');
    chapters.forEach(item => {
        const cTitle = pdfh(item, 'a&&Text') || '章节';
        const cUrl = pd(item, 'a&&href', KX_HOST);
        if (!cUrl) return;
        const fullUrl = cUrl.indexOf('http') === 0 ? cUrl : KX_HOST + cUrl;
        // 注意：lazyRule 的函数体会被序列化到独立环境执行，不能引用任何外部变量/常量。
        // 因此 host、密钥、解密逻辑全部内联在函数内部；用 $.toString 生成标准序列化代码。
        const decryptFn = () => {
            eval(getCryptoJS());
            const host = 'https://www.kaixinman.com';
            const u = input.indexOf('http') === 0 ? input : host + input;
            const page = fetch(u, {});
            const mm = page.match(/var\s+params\s*=\s*'([^']+)'/);
            if (!mm) return 'pics://';
            const bs = String.fromCharCode(92);
            const p = mm[1].split(bs + '/').join('/').split(bs + 'u002b').join('+');
            try {
                const raw = CryptoJS.enc['B' + 'a' + 's' + 'e' + '6' + '4'].parse(p);
                const iv = CryptoJS.lib.WordArray.create(raw.words.slice(0, 4), 16);
                const ct = CryptoJS.lib.WordArray.create(raw.words.slice(4), raw.sigBytes - 16);
                const json = CryptoJS.AES.decrypt(
                    { ciphertext: ct },
                    CryptoJS.enc.Utf8.parse('5V&RoR%Jf@pJPydF'),
                    { iv: iv }
                ).toString(CryptoJS.enc.Utf8);
                const arr = JSON.parse(json).chapter_images;
                if (!arr || !arr.length) return 'pics://';
                return 'pics://' + arr.join('&&');
            } catch (e) {
                return 'pics://';
            }
        };
        d.push({
            title: cTitle,
            url: $(fullUrl).lazyRule(decryptFn),
            col_type: 'text_2',
        });
    });
    setResult(d);
};
