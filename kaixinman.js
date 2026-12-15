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
        // lazyRule 函数体会被序列化到独立环境执行，不能引用任何外部变量/常量。
        // 内置纯JS AES-128-CBC 解密，零外部依赖（不调用 getCryptoJS/CryptoJS）。
        const decryptFn = () => {
            const gmul = (a, b) => { let r = 0; for (let i = 0; i < 8; i++) { if (b & 1) r ^= a; const hi = a & 128; a = (a << 1) & 255; if (hi) a ^= 27; b >>= 1; } return r & 255; };
            const rotl = (x, n) => ((x << n) | (x >> (8 - n))) & 255;
            const gfPow = (a, n) => { let r = 1; while (n) { if (n & 1) r = gmul(r, a); a = gmul(a, a); n >>= 1; } return r; };
            const S = new Array(256), IS = new Array(256);
            for (let i = 0; i < 256; i++) { const inv = i === 0 ? 0 : gfPow(i, 254); S[i] = inv ^ rotl(inv, 1) ^ rotl(inv, 2) ^ rotl(inv, 3) ^ rotl(inv, 4) ^ 99; }
            for (let i = 0; i < 256; i++) IS[S[i]] = i;
            const RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
            const expandKey = key => { const w = []; for (let i = 0; i < 16; i++) w[i] = key[i];
                for (let i = 16; i < 176; i += 4) { let t = [w[i-4], w[i-3], w[i-2], w[i-1]];
                    if (i % 16 === 0) { const rot = [t[1], t[2], t[3], t[0]]; t = [S[rot[0]] ^ RCON[i/16-1], S[rot[1]], S[rot[2]], S[rot[3]]]; }
                    w[i] = w[i-16] ^ t[0]; w[i+1] = w[i-15] ^ t[1]; w[i+2] = w[i-14] ^ t[2]; w[i+3] = w[i-13] ^ t[3];
                } return w; };
            const decBlock = (w, blk) => { const s = blk.slice(); for (let i = 0; i < 16; i++) s[i] ^= w[160+i];
                for (let rnd = 9; rnd >= 1; rnd--) {
                    for (let i = 0; i < 16; i++) s[i] = IS[s[i]];
                    for (let r = 1; r < 4; r++) { const row = [s[r], s[r+4], s[r+8], s[r+12]]; for (let c = 0; c < 4; c++) s[r+4*c] = row[(c-r+4)%4]; }
                    for (let i = 0; i < 16; i++) s[i] ^= w[rnd*16+i];
                    for (let c = 0; c < 4; c++) { const a0=s[4*c],a1=s[4*c+1],a2=s[4*c+2],a3=s[4*c+3];
                        s[4*c]   = gmul(a0,14)^gmul(a1,11)^gmul(a2,13)^gmul(a3,9);
                        s[4*c+1] = gmul(a0,9)^gmul(a1,14)^gmul(a2,11)^gmul(a3,13);
                        s[4*c+2] = gmul(a0,13)^gmul(a1,9)^gmul(a2,14)^gmul(a3,11);
                        s[4*c+3] = gmul(a0,11)^gmul(a1,13)^gmul(a2,9)^gmul(a3,14); }
                }
                for (let i = 0; i < 16; i++) s[i] = IS[s[i]];
                for (let r = 1; r < 4; r++) { const row = [s[r], s[r+4], s[r+8], s[r+12]]; for (let c = 0; c < 4; c++) s[r+4*c] = row[(c-r+4)%4]; }
                for (let i = 0; i < 16; i++) s[i] ^= w[i]; return s; };
            const b64dec = str => { const T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
                const out = []; let buf = 0, bits = 0;
                for (let i = 0; i < str.length; i++) { const v = T.indexOf(str[i]); if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } } return out; };
            const utf8dec = bytes => { let out = '', i = 0;
                while (i < bytes.length) { const c = bytes[i++];
                    if (c < 128) out += String.fromCharCode(c);
                    else if (c < 224) out += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
                    else if (c < 240) out += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
                    else out += String.fromCharCode(((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
                } return out; };
            const host = 'https://www.kaixinman.com';
            try {
                const u = input.indexOf('http') === 0 ? input : host + input;
                const page = String(fetch(u, {}));
                const mm = page.match(/var\s+params\s*=\s*'([^']+)'/);
                if (!mm) return 'pics://';
                const bs = String.fromCharCode(92);
                const p = mm[1].split(bs + '/').join('/').split(bs + 'u002b').join('+');
                const raw = b64dec(p);
                const ks = '5V&RoR%Jf@pJPydF', key = []; for (let i = 0; i < ks.length; i++) key.push(ks.charCodeAt(i));
                const iv = raw.slice(0, 16), ct = raw.slice(16), w = expandKey(key), out = []; let prev = iv.slice();
                for (let off = 0; off < ct.length; off += 16) { const blk = ct.slice(off, off + 16), dec = decBlock(w, blk);
                    for (let i = 0; i < 16; i++) out.push(dec[i] ^ prev[i]); prev = blk; }
                const pad = out[out.length - 1]; if (pad > 0 && pad <= 16) out.length = out.length - pad;
                const arr = JSON.parse(utf8dec(out)).chapter_images;
                if (!arr || !arr.length) return 'pics://';
                return 'pics://' + arr.join('&&');
            } catch (e) { return 'pics://'; }
        };
        d.push({
            title: cTitle,
            url: $(fullUrl).lazyRule(decryptFn),
            col_type: 'text_2',
        });
    });
    setResult(d);
};
