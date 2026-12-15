// 开心漫 - 海阔视界新版规则 (pdfh/pdfa/setResult)
// 元信息里 find_rule / searchFind / detail_find_rule 用 eval(fetch(本文件)) 调用下面三个函数
const KX_HOST = 'https://www.kaixinman.com';
const KX_AES_KEY = '5V&RoR%Jf@pJPydF';

// 列表解析（首页/分类/搜索共用）
const kxListParse = _ => {
    const d = [];
    const html = getResCode();
    const list = pdfa(html, '.comic-item');
    list.forEach(item => {
        // title 属性=漫画名，Text 取不到时回退；pd 第三个参数自动补全链接
        let title = pdfh(item, '.comic-info&&h4&&a&&title')
                 || pd(item, '.comic-info&&h4&&a&&title')
                 || pdfh(item, '.comic-cover&&title')
                 || pdfh(item, '.comic-info&&h4&&a&&Text');
        let url = pd(item, '.comic-info&&h4&&a&&href', KX_HOST)
               || pd(item, '.thumb-link&&href', KX_HOST);
        let pic = pdfh(item, '.comic-cover&&data-original')
               || pdfh(item, '.comic-cover&&src');
        if (url && url.indexOf('http') !== 0) url = KX_HOST + url;
        if (pic && pic.indexOf('http') !== 0) pic = pic.indexOf('//') === 0 ? 'https:' + pic : KX_HOST + pic;
        if (title && url) {
            d.push({
                title: title,
                url: url,
                pic_url: pic || '',
                desc: pdfh(item, '.comic-info&&p&&Text') || '',
            });
        }
    });
    setResult(d);
};

// 首页 / 分类
const baseParse = _ => kxListParse();

// 搜索
const searchParse = _ => kxListParse();

// 详情 + 章节目录
const secParse = _ => {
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
        d.push({
            title: cTitle,
            url: $(fullUrl).lazyRule(() => {
                eval(getCryptoJS());
                const inputUrl = input.indexOf('http') === 0 ? input : KX_HOST + input;
                const page = fetch(inputUrl, {});
                const mm = page.match(/var\s+params\s*=\s*'([^']+)'/);
                if (!mm) return 'pics://';
                // 还原转义
                const bs = String.fromCharCode(92);
                const p = mm[1].split(bs + '/').join('/').split(bs + 'u002b').join('+');
                try {
                    const raw = CryptoJS.enc['B' + 'a' + 's' + 'e' + '6' + '4'].parse(p);
                    const iv = CryptoJS.lib.WordArray.create(raw.words.slice(0, 4), 16);
                    const ct = CryptoJS.lib.WordArray.create(raw.words.slice(4), raw.sigBytes - 16);
                    const json = CryptoJS.AES.decrypt(
                        { ciphertext: ct },
                        CryptoJS.enc.Utf8.parse(KX_AES_KEY),
                        { iv: iv }
                    ).toString(CryptoJS.enc.Utf8);
                    const arr = JSON.parse(json).chapter_images;
                    if (!arr || !arr.length) return 'pics://';
                    return 'pics://' + arr.join('&&');
                } catch (e) {
                    return 'pics://';
                }
            }),
            col_type: 'text_2',
        });
    });
    setResult(d);
};
