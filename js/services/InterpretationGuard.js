/**
 * Deterministic output guard for the four-rune prose interpretation.
 * It repairs only predictable formatting/cliche issues; content failures are
 * reported to the caller so it can request one retry before using fallback prose.
 */
class InterpretationGuard {
    static MIN_CHARS = 350;
    static MAX_CHARS = 450;
    static RETRY_MAX_CHARS = 480;
    static MIN_SENTENCES = 6;
    static MAX_SENTENCES = 18;

    static CLICHE_REPLACEMENTS = [
        [/總而言之/g, '說到底'],
        [/綜上所述/g, '因此'],
        [/值得注意的是?/g, '更需留意的是'],
        [/這代表著/g, '這也提醒你'],
        [/親愛的[，,：:\s]*/g, ''],
        [/加油/g, '先穩住步伐'],
        [/一切都會好起來/g, '局面仍有調整空間'],
        [/請記住/g, '不妨留意'],
        [/這是一個([^。！？!?]{1,24})的時刻/g, '$1的時候'],
    ];

    static SYSTEM_TERMS = [
        '我們', '人們', '客觀結構', '命定指數', '艾特', '元素', '張力', '草稿',
        '主光', '補光', '聚光燈', '分層', '現實物質', '外在環境', '內在心境',
        '旁白', '這組牌顯示', '牌面顯示',
    ];

    static OPENING_PATTERNS = [
        /(^|[。！？!?]\s*|\n\s*)(?:總的來說|簡而言之|首先|其次|最後|值得注意的是)[，,：:]?\s*/gm,
    ];

    static ENDING_PATTERNS = [
        /(?:希望你一切都好|祝你一切順利|加油|請記住)[。！？!?！\s]*$/,
    ];

    _plainText(raw) {
        return String(raw ?? '')
            .replace(/```(?:html|markdown|text)?\s*/gi, '')
            .replace(/```/g, '')
            .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
            .replace(/<br\s*\/?\s*>/gi, '\n')
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;|&#160;/gi, ' ')
            .replace(/&amp;/gi, '&')
            .replace(/&lt;/gi, '<')
            .replace(/&gt;/gi, '>')
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/[\u200B-\u200D\uFEFF]/g, '')
            .replace(/[\t\r ]+/g, ' ')
            .trim();
    }

    _sentences(text) {
        return (text.match(/[^。！？!?]+[。！？!?]+|[^。！？!?]+$/g) || [])
            .map(sentence => sentence.trim())
            .filter(Boolean);
    }

    _threeParagraphs(text) {
        const current = text.split(/\n+/).map(p => p.trim()).filter(Boolean);
        if (current.length === 3) return current;

        const sentences = this._sentences(current.join(' '));
        if (sentences.length < 3) return current;
        const total = sentences.join('').length;
        const targets = [total / 3, total * 2 / 3];
        const groups = ['', '', ''];
        let group = 0;
        let consumed = 0;
        for (let i = 0; i < sentences.length; i += 1) {
            const sentence = sentences[i];
            const remainingSentences = sentences.length - i;
            if (group < 2 && groups[group] && consumed >= targets[group] && remainingSentences >= 3 - group) {
                group += 1;
            }
            groups[group] += (groups[group] ? '' : '') + sentence;
            consumed += sentence.length;
        }
        return groups.map(p => p.trim()).filter(Boolean);
    }

    _keywordGroups(session) {
        return (session?.selectedRunes || []).map((rune, index) => {
            const keywords = Array.isArray(rune?.keywords) ? rune.keywords : [];
            const name = rune?.chineseName;
            return {
                label: ['整體指引', '過去', '當下', '未來'][index] || `符石${index + 1}`,
                terms: [...new Set([...(name ? [name] : []), ...keywords].filter(term => typeof term === 'string' && term.trim()))],
            };
        });
    }

    _replaceCliches(text) {
        let result = text;
        for (const [pattern, replacement] of InterpretationGuard.CLICHE_REPLACEMENTS) {
            result = result.replace(pattern, replacement);
        }
        for (const pattern of InterpretationGuard.OPENING_PATTERNS) {
            result = result.replace(pattern, '$1');
        }
        for (const pattern of InterpretationGuard.ENDING_PATTERNS) {
            result = result.replace(pattern, '');
        }
        return result;
    }

    _trimToLimit(paragraphs) {
        let text = paragraphs.join('\n\n');
        let count = text.replace(/\s/g, '').length;
        if (count <= InterpretationGuard.MAX_CHARS || count > InterpretationGuard.RETRY_MAX_CHARS) {
            return { paragraphs, count };
        }

        // Only trim at complete sentence boundaries, starting at the final paragraph.
        while (count > InterpretationGuard.MAX_CHARS && paragraphs[2]) {
            const sentences = this._sentences(paragraphs[2]);
            if (sentences.length <= 1) break;
            sentences.pop();
            paragraphs[2] = sentences.join('');
            text = paragraphs.join('\n\n');
            count = text.replace(/\s/g, '').length;
        }
        return { paragraphs, count };
    }

    evaluate(raw, session) {
        const source = this._plainText(raw);
        const rawText = String(raw ?? '');
        const listDetected = /<li\b/i.test(rawText)
            || source.split('\n').some(line => /^\s*(?:[-*•]|\d+[.)、])\s+/.test(line));
        let text = this._replaceCliches(source)
            .replace(/^\s{0,3}#{1,6}\s*/gm, '')
            .replace(/^\s*>\s?/gm, '')
            .replace(/^\s*(?:[-*•]|\d+[.)、])\s+/gm, '')
            .replace(/\*\*|__|~~|`/g, '')
            .replace(/^\s*[-—]{3,}\s*$/gm, '')
            .replace(/\n{2,}/g, '\n')
            .trim();

        let paragraphs = this._threeParagraphs(text);
        let count = paragraphs.join('\n\n').replace(/\s/g, '').length;
        const issues = [];
        if (listDetected) issues.push({ code: 'list-format', detail: '輸出含條列格式' });

        if (count > InterpretationGuard.RETRY_MAX_CHARS) {
            issues.push({ code: 'too-long', detail: `目前 ${count} 字，超過可局部修補範圍` });
        } else if (count > InterpretationGuard.MAX_CHARS) {
            const trimmed = this._trimToLimit(paragraphs);
            paragraphs = trimmed.paragraphs;
            count = trimmed.count;
            if (count > InterpretationGuard.MAX_CHARS) {
                issues.push({ code: 'too-long', detail: `無法在完整句尾截至 ${InterpretationGuard.MAX_CHARS} 字內` });
            }
        }

        if (paragraphs.length !== 3) {
            issues.push({ code: 'paragraph-count', detail: `需要三段，整理後為 ${paragraphs.length} 段` });
        }
        if (count < InterpretationGuard.MIN_CHARS) {
            issues.push({ code: 'too-short', detail: `目前 ${count} 字，少於 ${InterpretationGuard.MIN_CHARS} 字` });
        }

        const normalized = paragraphs.join('\n\n');
        const sentenceCount = this._sentences(normalized).length;
        if (sentenceCount < InterpretationGuard.MIN_SENTENCES || sentenceCount > InterpretationGuard.MAX_SENTENCES) {
            issues.push({ code: 'sentence-count', detail: `目前 ${sentenceCount} 句，允許 ${InterpretationGuard.MIN_SENTENCES}～${InterpretationGuard.MAX_SENTENCES} 句` });
        }
        const systemTerms = InterpretationGuard.SYSTEM_TERMS.filter(term => normalized.includes(term));
        if (systemTerms.length) {
            issues.push({ code: 'system-terms', detail: `命中禁用系統詞：${systemTerms.join('、')}` });
        }

        for (const group of this._keywordGroups(session)) {
            if (group.terms.length && !group.terms.some(term => normalized.includes(term))) {
                issues.push({ code: 'missing-core', detail: `缺少${group.label}的牌面核心詞（${group.terms.slice(0, 5).join('、')}）` });
            }
        }

        return {
            text: normalized,
            html: paragraphs.map(paragraph => `<p>${this._escapeHtml(paragraph)}</p>`).join(''),
            count,
            listDetected,
            issues,
            requiresRetry: issues.length > 0,
        };
    }

    _escapeHtml(text) {
        return text.replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[char]));
    }

    fallback(session) {
        const runes = session?.selectedRunes || [];
        const keywords = runes.map(rune => rune?.keywords?.[0] || rune?.chineseName || '眼前的課題');
        const names = runes.map(rune => rune?.chineseName || '這顆符石');
        const [overallName, pastName, presentName, futureName] = names;
        const [overallKey, pastKey, presentKey, futureKey] = keywords;
        const [overallRune, pastRune, presentRune, futureRune] = runes;
        const cue = rune => rune?.isReversed ? '逆位需重新整理' : '正位可穩步延續';
        const paragraphs = [
            `你提出的問題，可以先從過去留下的線索看起。${pastName}帶來的${pastKey}，${cue(pastRune)}，至今仍牽動你的選擇。那段經驗不只留下結果，也讓你更清楚什麼值得保留、哪些期待需要重新衡量。整體指引落在${overallName}與${overallKey}，${cue(overallRune)}，提醒你把想去的方向和眼前能採取的步伐放在一起考量。`,
            `當下的${presentName}把焦點帶回${presentKey}，${cue(presentRune)}。你不必急著替事情定論，可以先分辨哪些部分能由自己處理，哪些仍需要時間。過去的${pastKey}與眼前的${presentKey}彼此牽動，形成這次值得留心的轉折：留下有用的經驗，也調整已不合時宜的做法。若心裡仍有猶豫，先選一件範圍清楚、能看見結果的小事，讓下一步有實際依據。`,
            `往後的${futureName}指向${futureKey}，${cue(futureRune)}。這不是對未來保證單一結果，而是提醒你留心接下來出現的線索。把${overallKey}當作參考方向，不必視為立刻完成的要求；條件改變時，方法也可以跟著調整。你可以留一段時間回看進度，確認投入是否帶來想要的變化。眼前無須一次解決所有問題，先穩穩走完這一步，再依新的情況安排後續。`,
        ];
        return paragraphs.map(paragraph => `<p>${this._escapeHtml(paragraph)}</p>`).join('');
    }
}
