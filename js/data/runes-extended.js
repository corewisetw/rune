/**
 * 盧恩符石擴充資料 — SEO 內容頁用
 *
 * 內容依據：
 *   - Anglo-Saxon Rune Poem（古英語，約 8-9 世紀）
 *   - Norwegian Rune Poem（古挪威語，約 13 世紀）
 *   - Icelandic Rune Poem（約 15 世紀）
 *   - Proto-Germanic 語言學詞源
 *   - 散文埃達（Prose Edda）、詩篇埃達（Poetic Edda）
 *
 * 以上皆為公共領域的歷史文獻，非捏造內容。
 * 建議對照來源：sacred-texts.com/neu/runepoems.htm
 */

const RUNES_EXTENDED = [
    {
        slug: 'fehu',
        aett: 'Freyr',           // 所屬阿特（八符石組）
        aettZh: '弗雷阿特',
        element: 'Fire',
        elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *fehu, meaning "cattle, livestock." In early Germanic society, cattle were the primary measure of mobile wealth.',
            zh: '源自原始日耳曼語 *fehu，意為「牲畜、家畜」。在早期日耳曼社會，牛隻是流動財富的主要衡量標準，象徵個人的生產力與社會地位。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「財富是人人的慰藉，然每人皆應慷慨分享，若他希望在主的眼前贏得榮耀。」',
        },

        mythology: {
            zh: '費胡與瓦納神族（Vanir）的豐饒之神弗雷（Freyr）和芙蕾雅（Freya）相關聯。北歐神話中，弗雷統管雨露與豐收，費胡符石承載了同樣的能量——財富需要流動才能增值。',
            en: 'Fehu is linked to the Vanir deities Freyr and Freya, gods of fertility and abundance. Like cattle that must graze and move, wealth must circulate to remain vital.',
        },

        aspects: {
            love: {
                zh: '費胡在感情中象徵付出與回報的平衡。正位提示感情豐盛、雙方慷慨對待彼此；逆位則警示可能出現佔有慾或一方投入失衡的狀況。',
                en: 'In love, Fehu signals generosity and reciprocity. Upright suggests a rich, giving relationship; reversed warns of possessiveness or imbalance in effort.',
            },
            career: {
                zh: '事業上，費胡是財務收益的正面訊號。正位代表薪資增加、新機會或成功的商業交易；逆位提醒需謹慎管理資源，避免揮霍或投資失誤。',
                en: 'Upright, Fehu signals financial gain, new opportunities, or successful ventures. Reversed suggests financial mismanagement or scattered energy.',
            },
            wealth: {
                zh: '費胡是最直接代表財富的符石，強調財富應流動而非囤積。它提醒我們善用資源、適時分享，才能吸引更多豐盛進入生命。',
                en: 'The most direct wealth rune. It emphasizes circulation over hoarding—wealth shared and invested wisely multiplies.',
            },
        },

        metaTitle: { zh: '費胡（Fehu）符石意義｜盧恩符石完整解析', en: 'Fehu Rune Meaning & Interpretation | Elder Futhark Guide' },
        metaDesc:  { zh: '探索費胡（Fehu）盧恩符石的完整意義，包含詞源、北歐神話、感情事業財富三面向解讀，以及正位與逆位占卜解析。', en: 'Complete guide to Fehu rune: etymology, Norse mythology, upright and reversed meanings, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'uruz',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *uruz, meaning "aurochs"—the now-extinct wild ox of Europe. It symbolises raw, untamed strength.',
            zh: '源自原始日耳曼語 *uruz，意為「原牛（Aurochs）」——歐洲已滅絕的野生牛，象徵未馴化的原始力量與生命能量。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「原牛傲然挺立，角堅而鋒利；它是最兇猛的野獸，以角戰鬥，橫行於荒原。」',
        },

        mythology: {
            zh: '烏魯茲代表古代神話中的原始創造力量。在北歐宇宙論中，宇宙的誕生源自冰與火的交會，原牛的能量象徵這股最初的衝擊——混沌轉化為形式的瞬間。',
            en: 'Uruz embodies primordial creative force. In Norse cosmology, the cosmos was shaped from primal energies; Uruz captures this raw, formative power.',
        },

        aspects: {
            love: { zh: '烏魯茲在感情中代表原始的吸引力與激情。正位帶來充沛的生命力和深刻的情感連結；逆位可能暗示力量使用不當，或感情中出現支配與控制的傾向。', en: 'Upright: raw passion and vital attraction. Reversed: potential for dominance or misdirected energy in relationships.' },
            career: { zh: '事業上，烏魯茲代表克服巨大障礙的力量。正位顯示你有足夠的毅力和體力突破瓶頸；逆位提示能量分散，需要重新聚焦。', en: 'Upright: strength to overcome major obstacles, physical endurance. Reversed: scattered energy, need to refocus efforts.' },
            wealth: { zh: '財富方面，烏魯茲提醒財富來自持續的努力而非一蹴而就。它代表透過汗水與毅力累積的實質成果，而非僥倖得來。', en: 'Wealth built through sustained effort and persistence. Uruz rewards those who do the hard work consistently.' },
        },

        metaTitle: { zh: '烏魯茲（Uruz）符石意義｜盧恩符石完整解析', en: 'Uruz Rune Meaning & Interpretation | Elder Futhark Guide' },
        metaDesc:  { zh: '深入了解烏魯茲（Uruz）盧恩符石，探索原牛的象徵意義、北歐神話連結、感情事業財富解讀，以及正逆位完整解析。', en: 'Complete guide to Uruz rune: the aurochs, primal strength, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'thurisaz',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Fire', elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *þurisaz, meaning "giant, thurse." Also related to Thor (Þórr), the thunder god.',
            zh: '源自原始日耳曼語 *þurisaz，意為「霜巨人、巨怪」。同時與雷神索爾（Þórr）的名字相關，代表雷電的爆發力。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「荊棘極其銳利，對觸碰它的人是殘酷之物；任何勇士觸碰它，都難逃傷痛。」',
        },

        mythology: {
            zh: '索里薩茲與雷神索爾的力量緊密相連。索爾以神鎚姆喬尼爾（Mjölnir）守衛人類領域對抗巨人；這個符石代表同樣的守護力量——有時傷害必須到來才能帶來保護。',
            en: 'Thurisaz is linked to Thor and his hammer Mjölnir. As Thor defends Midgard against the giants (Thurses), this rune embodies protective force and the necessary power of challenge.',
        },

        aspects: {
            love: { zh: '感情上，索里薩茲提示需要謹慎三思再行動。正位帶來保護的能量，能抵禦外部威脅；逆位則警示衝動、暴力或魯莽的言行可能傷害關係。', en: 'Upright: protective energy in relationships. Reversed: warning against impulsive actions or aggressive behavior that may harm bonds.' },
            career: { zh: '事業上，索里薩茲象徵突破阻礙的力量。面對頑固的障礙時，它給予你清除障礙的勇氣；但也提醒需用智慧而非蠻力行事。', en: 'Upright: power to break through stubborn obstacles. Use strength wisely; brute force alone rarely succeeds long-term.' },
            wealth: { zh: '財富方面，索里薩茲提醒財務決策前需充分評估風險。它有時預示意外的資金波動——可能是突如其來的損失，也可能是意料外的機遇。', en: 'Suggests volatility in finances. Assess risks carefully before major decisions; both sudden losses and unexpected windfalls are possible.' },
        },

        metaTitle: { zh: '索里薩茲（Thurisaz）符石意義｜盧恩符石完整解析', en: 'Thurisaz Rune Meaning & Interpretation | Elder Futhark Guide' },
        metaDesc:  { zh: '探索索里薩茲（Thurisaz）盧恩符石，了解雷神索爾的力量象徵、荊棘的防護意涵，以及在感情、事業、財富方面的完整占卜解析。', en: 'Thurisaz rune guide: Thor\'s power, protective thorns, and complete interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'ansuz',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'From Proto-Germanic *ansuz, meaning "god, deity"—specifically associated with Odin (Woden), the Allfather.',
            zh: '源自原始日耳曼語 *ansuz，意為「神靈、神祇」，特指萬神之父奧丁（Odin / Woden）。語言、詩歌、智慧皆是奧丁所賜予人類的禮物。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「口是所有語言的源泉，智慧的支柱，智者的慰藉，每位學者的喜悅與依靠。」',
        },

        mythology: {
            zh: '安蘇茲是奧丁符石，代表神聖的智慧與知識。奧丁以九天倒懸在世界之樹尤格德拉希爾（Yggdrasil）上換取盧恩符文的秘密，安蘇茲正是這種犧牲換取啟示的象徵。',
            en: 'Ansuz is Odin\'s rune. Odin hung nine nights on Yggdrasil to receive the runes\' secrets. Ansuz represents divine inspiration, the spoken word, and wisdom gained through sacrifice.',
        },

        aspects: {
            love: { zh: '感情上，安蘇茲強調真誠溝通的重要性。正位帶來清晰的表達和深刻的理解；逆位提示誤解、謊言或單方面無法傾聽對方的困境。', en: 'Upright: clear, honest communication deepens intimacy. Reversed: miscommunication, deception, or failure to truly listen.' },
            career: { zh: '事業上，安蘇茲是演講、寫作、教學、諮詢等涉及語言工作的吉兆。它也帶來靈感突破——一個想法或一句話可能改變一切。', en: 'Excellent for communication-based work: writing, speaking, teaching. Upright signals inspired ideas and eloquent expression.' },
            wealth: { zh: '智慧是最永恆的財富，安蘇茲正是這個道理的體現。投資在教育、知識和人際關係網絡上，將帶來長遠的財富回報。', en: 'Wealth through wisdom and words. Networking, negotiation, and education bring lasting prosperity.' },
        },

        metaTitle: { zh: '安蘇茲（Ansuz）符石意義｜奧丁智慧的盧恩', en: 'Ansuz Rune Meaning | Odin\'s Wisdom in Elder Futhark' },
        metaDesc:  { zh: '深入解析安蘇茲（Ansuz）盧恩符石，探索奧丁的智慧象徵、語言與神聖知識的意涵，以及感情、事業、財富的占卜解讀。', en: 'Complete Ansuz rune guide: Odin\'s wisdom, divine communication, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'raidho',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'From Proto-Germanic *raidō, meaning "ride, journey, vehicle." Related to the word "road" in modern English.',
            zh: '源自原始日耳曼語 *raidō，意為「騎乘、旅程、車輛」，與現代英語「road（道路）」同源，象徵有目的的移動與旅途。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「騎乘對每位戰士在室內看來輕鬆愜意，但對那坐在高大戰馬上、奔馳千里的勇士而言，卻是艱辛的試煉。」',
        },

        mythology: {
            zh: '萊多茲與奧丁的八腳神馬斯萊普尼爾（Sleipnir）相關聯——這匹神馬能穿行於九界之間。符石也象徵宇宙的輪迴節律，提醒我們生命是一段持續的旅程，而非靜止的目的地。',
            en: 'Raidho connects to Odin\'s eight-legged horse Sleipnir, which traverses all Nine Worlds. The rune embodies the cosmic rhythm of movement, the journey as a way of life.',
        },

        aspects: {
            love: { zh: '感情上，萊多茲象徵兩人共同走過的人生旅程。正位代表感情順暢前進，步調一致；逆位則可能暗示兩人方向分歧，或需要重新校準前進的節奏。', en: 'Upright: a relationship moving in the right direction, shared journey. Reversed: misaligned directions or timing issues.' },
            career: { zh: '事業上，萊多茲是進展與發展的吉兆，特別利於旅行相關工作或需要出差的商務計畫。它也象徵職涯朝正確方向穩定前進。', en: 'Favors travel, logistics, or business that requires movement. Signals steady career progress on the right path.' },
            wealth: { zh: '財富方面，萊多茲代表透過持續努力和正確方向積累的財富。它提醒我們財富之路是長途旅程，保持節奏比短跑衝刺更重要。', en: 'Wealth built through consistent, directed effort. The journey to financial stability requires rhythm and correct direction.' },
        },

        metaTitle: { zh: '萊多茲（Raidho）符石意義｜旅程與道路的盧恩', en: 'Raidho Rune Meaning | Journey & Right Path in Elder Futhark' },
        metaDesc:  { zh: '探索萊多茲（Raidho）盧恩符石的旅程象徵、宇宙節律，以及感情、事業、財富方面的完整占卜解析。', en: 'Raidho rune guide: journey, cosmic rhythm, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'kenaz',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Fire', elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *kauną "torch" or *kenaz "knowledge, opening." The torch illuminates darkness and reveals what was hidden.',
            zh: '源自原始日耳曼語 *kenaz，意為「火炬、開口、知識」。火炬照亮黑暗，象徵知識揭示隱藏的真相，也象徵工藝技術的掌握。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「火炬以其蒼白的光焰為所有活人所知；它在貴族們聚集之處常常燃燒著。」',
        },

        mythology: {
            zh: '肯納茲與穆斯貝爾海姆（Muspelheim）的原始之火相關，也與北歐神話中的鐵匠神祇和工藝技術相連。火炬象徵智識之光照亮無知的黑暗，以及人類掌握工藝、創造的能力。',
            en: 'Kenaz connects to the primal fire of Muspelheim and to craft deities. The torch represents the illuminating power of knowledge and the transformative fire of human creativity.',
        },

        aspects: {
            love: { zh: '感情上，肯納茲代表激情之火和深層的親密感。正位燃起愛情的熱度，促進雙方更深的了解與坦誠；逆位則可能暗示熱情熄滅，或關係中的黑暗秘密浮現。', en: 'Upright: passionate intimacy and new revelations in love. Reversed: waning passion or hidden issues coming to light.' },
            career: { zh: '事業上，肯納茲是技藝、創造力和學習的象徵。正位代表技能獲得認可，或在工作中找到創意突破；它特別有利於藝術、設計、技術等創造性職業。', en: 'Excellent for creative and technical fields. Upright signals recognized skill, creative breakthroughs, and mastery.' },
            wealth: { zh: '肯納茲帶來清晰的洞察力，幫助你看清財務機會。正位代表透過技能或知識獲得財富的時機；投資教育和技能提升在此時特別有回報。', en: 'Clarity to see financial opportunities others miss. Investment in skills and knowledge pays dividends.' },
        },

        metaTitle: { zh: '肯納茲（Kenaz）符石意義｜火炬與知識的盧恩', en: 'Kenaz Rune Meaning | Torch, Knowledge & Craft in Elder Futhark' },
        metaDesc:  { zh: '深入解析肯納茲（Kenaz）盧恩符石，探索火炬與知識的象徵、北歐工藝神話，以及感情、事業、財富的占卜解讀。', en: 'Complete Kenaz rune guide: torch, creative fire, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'gebo',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'From Proto-Germanic *gebō, meaning "gift." In Germanic culture, gift-giving was a sacred reciprocal exchange that created bonds of loyalty.',
            zh: '源自原始日耳曼語 *gebō，意為「禮物、給予」。在日耳曼文化中，贈禮是神聖的互惠行為，建立了忠誠與責任的紐帶。',
        },

        poem: {
            source: '（此符石未出現於盧恩詩，但在古英語文本與銘文中有記載）',
            zh: '「慷慨給予者帶來榮耀與尊重，送出的禮物往往以十倍之形返回。」（傳統詮釋）',
        },

        mythology: {
            zh: '格博茲與北歐的「禮物義務」（gift obligation）文化密切相關——給予與接受皆是神聖的行為。在神話中，奧丁曾以自身為禮物換取盧恩知識，芙蕾雅則以魔法飾品賜福於人類。',
            en: 'Gebo embodies the sacred reciprocity of gift exchange in Norse culture. Odin gave himself to himself to gain runic knowledge; gifts bind gods and mortals alike.',
        },

        aspects: {
            love: { zh: '感情上，格博茲是伴侶關係和平等交流的完美象徵——它的形狀本身就是兩個力量的交叉結合。正位代表關係中的和諧互給，雙方皆充分付出與接受；無逆位，因為它的能量是均衡的。', en: 'Gebo is the rune of partnership and balanced exchange. It symbolizes equal giving and receiving in relationships. Often has no reversed meaning, as its energy is inherently balanced.' },
            career: { zh: '事業上，格博茲代表有益的合作關係、公平的合約與商業夥伴。正位時，所有的合作協議都能達到互利的結果，是簽約或建立夥伴關係的吉兆。', en: 'Favors partnerships, contracts, and cooperative ventures. Signals fair exchanges and mutually beneficial agreements.' },
            wealth: { zh: '格博茲提醒財富的流動依賴於慷慨的循環。真正的豐盛不在於囤積，而在於智慧地給予與接受。它是慈善、投資和贈禮的吉兆。', en: 'Wealth flows through generous exchange. Charitable giving, investment in others, and partnerships create lasting abundance.' },
        },

        metaTitle: { zh: '格博茲（Gebo）符石意義｜禮物與夥伴的盧恩', en: 'Gebo Rune Meaning | Gift, Partnership & Sacred Exchange' },
        metaDesc:  { zh: '了解格博茲（Gebo）盧恩符石，探索禮物與互惠的神聖象徵，以及在感情、事業、財富方面的完整占卜解析。', en: 'Gebo rune guide: sacred gift exchange, partnerships, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'wunjo',
        aett: 'Freyr', aettZh: '弗雷阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *wunjō, meaning "joy, delight, perfection." Related to the concept of a clan or community in a state of harmony.',
            zh: '源自原始日耳曼語 *wunjō，意為「喜悅、愉悅、圓滿」，與部族或社群處於和諧狀態的概念相關。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「喜悅是不知苦難、悲傷與焦慮的人所擁有的；他享有豐盛與幸福，擁有足夠的城鎮與堡壘。」',
        },

        mythology: {
            zh: '旺優茲象徵諸神在阿斯嘉特（Asgard）的歡樂盛宴，以及英靈戰士（Einherjar）在英靈神殿（Valhalla）的喜悅。它代表社群凝聚、共同夢想實現後的滿足感。',
            en: 'Wunjo represents the joy of Asgard\'s feasts and the communal harmony of a clan flourishing together. It is the rune of fulfillment after hardship.',
        },

        aspects: {
            love: { zh: '感情上，旺優茲是最代表幸福的符石。正位帶來真摯的快樂、和諧的關係和情感的滿足；逆位則可能暗示喜悅被遮蔽，或表面的快樂掩蓋了潛在的問題。', en: 'Upright: genuine happiness, harmony, and emotional fulfillment in love. Reversed: joy obscured, or happiness masking unresolved issues.' },
            career: { zh: '事業上，旺優茲代表成功被認可、努力獲得回報的喜悅時刻。正位是事業達到圓滿狀態的象徵，表示你的工作帶給你真正的滿足感。', en: 'Upright: career satisfaction, recognition for efforts, and work that brings genuine fulfillment.' },
            wealth: { zh: '旺優茲不僅代表物質財富，更強調財富帶來的幸福感。它提醒我們真正的繁榮包括心靈的平和與生活的喜悅，而非僅僅數字的增長。', en: 'True prosperity includes joy and wellbeing, not just numbers. Wunjo signals a state of contentment where material and spiritual abundance align.' },
        },

        metaTitle: { zh: '旺優茲（Wunjo）符石意義｜喜悅與圓滿的盧恩', en: 'Wunjo Rune Meaning | Joy & Fulfillment in Elder Futhark' },
        metaDesc:  { zh: '探索旺優茲（Wunjo）盧恩符石的喜悅象徵、北歐幸福文化，以及在感情、事業、財富方面的完整占卜解析。', en: 'Wunjo rune guide: joy, clan harmony, and complete interpretations for love, career, and wealth.' },
    },
    {
        slug: 'hagalaz',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Ice', elementZh: '冰',

        etymology: {
            en: 'From Proto-Germanic *haglaz, meaning "hail." Hail destroys crops but also contains the seed of future growth—a paradox of destruction and renewal.',
            zh: '源自原始日耳曼語 *haglaz，意為「冰雹」。冰雹摧毀農作物，卻也帶來了水分和礦物質，象徵毀滅與更新的矛盾統一。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「冰雹是最白的穀粒，從天穹的穹頂旋轉而下；風雨將其掃入灰塵，化為水後消逝。」',
        },

        mythology: {
            zh: '哈格拉茲與北歐宇宙中的中間世界（Midgard）的氣候力量相關，象徵人類無法掌控的命運衝擊。它也被視為世界之樹的第九個世界——尼弗爾海姆（Niflheim）的原始冰霜能量。',
            en: 'Hagalaz represents the uncontrollable forces of fate. Associated with Niflheim and primal ice, it embodies the disruption that precedes transformation.',
        },

        aspects: {
            love: { zh: '感情上，哈格拉茲代表突如其來的衝擊和動盪，但往往也是清除舊有不健康模式的契機。正位提示關係正在經歷必要的震蕩以達到更深的清醒；逆位則暗示破壞性的衝突。', en: 'Upright: necessary disruption that clears unhealthy patterns. Reversed: destructive conflict without constructive outcome.' },
            career: { zh: '事業上，哈格拉茲象徵意外的挫折或計畫被外力打亂。雖然短期內令人不安，但它往往是迫使我們轉向更好機會的催化劑，接受而非對抗才是智慧之道。', en: 'Unexpected setbacks or disruptions. While difficult, Hagalaz forces necessary change and often redirects toward better opportunities.' },
            wealth: { zh: '財富方面，哈格拉茲警示意外的財務損失或外部因素（市場波動、天災等）對財務計畫的影響。建立緊急儲備金和多元投資是此時的智慧選擇。', en: 'Warning of unexpected financial losses or external disruptions. Diversification and emergency funds are wise precautions.' },
        },

        metaTitle: { zh: '哈格拉茲（Hagalaz）符石意義｜轉化之冰的盧恩', en: 'Hagalaz Rune Meaning | Hail, Disruption & Transformation' },
        metaDesc:  { zh: '深入解析哈格拉茲（Hagalaz）盧恩符石，了解冰雹象徵的毀滅與更新，以及在感情、事業、財富方面的占卜解析。', en: 'Hagalaz rune guide: hail, disruption as catalyst, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'nauthiz',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Fire', elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *naudiz, meaning "need, necessity, constraint." The rune shape represents two sticks creating fire by friction—necessity breeds innovation.',
            zh: '源自原始日耳曼語 *naudiz，意為「需求、必然性、約束」。符文形狀象徵兩根木棒磨擦生火——必要性激發創造力。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「需求令心靈沉重，卻往往成為幫助與救贖的來源；若能正確理解，它也是一種慰藉。」',
        },

        mythology: {
            zh: '瑙提茲與北歐神話中的諾恩命運三女神（Norns）相關，特別是命運的不可避免性。同時與「需火」（Need-fire）的古老儀式相連——在危難時刻用摩擦生出的聖火，象徵人類在絕境中激發的潛能。',
            en: 'Nauthiz is linked to the Norns and fate\'s inevitability, as well as the ancient ritual of need-fire—sacred fire created by friction in times of crisis, symbolizing human resilience.',
        },

        aspects: {
            love: { zh: '感情上，瑙提茲象徵在關係中感受到的缺乏與渴望。正位提示這種渴望可能成為成長的動力；逆位則警示出於需求而非愛的關係，或依附而非連結的動態。', en: 'Upright: longing that motivates growth. Reversed: relationships driven by neediness or dependency rather than genuine love.' },
            career: { zh: '事業上，瑙提茲代表受限的環境和資源匱乏，但也象徵在限制中激發的創意解決方案。它提醒我們最好的發明往往誕生於「不得不」的時刻。', en: 'Constraints breed creativity. Limited resources push innovative solutions. Upright: necessity as a driver of ingenuity.' },
            wealth: { zh: '財富方面，瑙提茲象徵財務上的緊張和不足。它要求精打細算和延遲滿足，但也提示這段艱難時期能建立長久的財務紀律和韌性。', en: 'Financial tightness demands discipline and delayed gratification. The hardship of Nauthiz builds lasting financial resilience.' },
        },

        metaTitle: { zh: '瑙提茲（Nauthiz）符石意義｜需求與韌性的盧恩', en: 'Nauthiz Rune Meaning | Need, Necessity & Resilience' },
        metaDesc:  { zh: '探索瑙提茲（Nauthiz）盧恩符石，了解需求與創造力的辯證關係，以及在感情、事業、財富方面的完整占卜解析。', en: 'Nauthiz rune guide: necessity, constraint, and how hardship breeds resilience—interpretations for love, career, and wealth.' },
    },
    {
        slug: 'isa',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Ice', elementZh: '冰',

        etymology: {
            en: 'From Proto-Germanic *isaz, meaning "ice." Ice freezes and halts; it also preserves and can be a bridge between worlds.',
            zh: '源自原始日耳曼語 *isaz，意為「冰」。冰凍結一切、使之停滯，同時也能保存與橋接——北歐神話中，冰橋是跨越世界的通道。',
        },

        poem: {
            source: 'Norwegian Rune Poem',
            zh: '「冰是寬廣的橋梁，盲人必須被引領而過；幸運的人，岸上的魚正在等候。」',
        },

        mythology: {
            zh: '伊薩茲象徵尼弗爾海姆（Niflheim）的原始冰霜，是世界誕生之前的靜止狀態。在北歐宇宙論中，冰與火的交會創造了生命；因此伊薩茲的靜止並非死亡，而是創造之前的沉潛。',
            en: 'Isa represents Niflheim\'s primal ice, the stillness before creation. In Norse cosmology, ice and fire meeting created life—thus Isa\'s stillness is potential, not death.',
        },

        aspects: {
            love: { zh: '感情上，伊薩茲象徵關係暫時的凝固或停滯。正位建議此時靜待觀察，不要強行推進；逆位則可能代表感情已陷入難以解凍的冰封狀態。', en: 'Upright: a frozen pause in the relationship, suggesting patience and observation. Reversed: a situation that may be truly stuck.' },
            career: { zh: '事業上，伊薩茲代表暫時的停頓和阻礙前進的力量。這是深思熟慮、重新評估計畫的好時機，而非強行突破；正位提示靜待時機，時機未到的行動只會白費力氣。', en: 'Upright: a necessary pause for planning and evaluation. Avoid forcing progress; use this stillness to sharpen your strategy.' },
            wealth: { zh: '財富方面，伊薩茲提示財務流動暫時受阻，資金可能被凍結或計畫停滯。建議保守策略，保留現金流動性，等待更有利的時機再採取行動。', en: 'Financial flow is blocked or frozen. Conserve resources, maintain liquidity, and wait for a more favorable time to act.' },
        },

        metaTitle: { zh: '伊薩茲（Isa）符石意義｜冰霜與靜止的盧恩', en: 'Isa Rune Meaning | Ice, Stillness & Preservation in Elder Futhark' },
        metaDesc:  { zh: '探索伊薩茲（Isa）盧恩符石的冰霜象徵與靜止智慧，以及在感情、事業、財富方面的完整占卜解析。', en: 'Isa rune guide: ice, necessary stillness, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'jera',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *jēra, meaning "good year, harvest." The rune represents the cycle of seasons and the reward for patient labor.',
            zh: '源自原始日耳曼語 *jēra，意為「豐收之年、農業年度」。符文象徵季節的輪轉和耐心勞作後的報償，是自然循環節律的具現。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「豐年是人們的喜悅，當全能的神聖天王讓大地顯現出光輝的果實，賜予窮人，賜予每個人。」',
        },

        mythology: {
            zh: '耶拉茲與北歐農業神弗雷（Freyr）和豐饒女神格爾德（Gerðr）的神話結合相關，象徵宇宙的自然循環。它也反映了北歐人對時間的理解——生命是週期性的輪迴，而非線性的前進。',
            en: 'Jera connects to Freyr and Gerðr\'s sacred marriage, symbolizing the earth\'s fruitful cycle. It reflects the Norse understanding of time as cyclical, not linear.',
        },

        aspects: {
            love: { zh: '感情上，耶拉茲代表緩慢但真實的感情進展，提醒我們感情需要時間培育才能結出果實。正位象徵關係到達了收穫期，雙方的耐心與付出終於開花結果。', en: 'Upright: a relationship reaching its natural harvest after patient cultivation. Love that grows slowly is often the most enduring.' },
            career: { zh: '事業上，耶拉茲是努力終獲報償的最佳符石，象徵長期投入後獲得的成果。正位時，你的辛勤工作正在進入收穫期，升職、加薪或計畫完成指日可待。', en: 'The harvest rune for career. Upright: long-term efforts are reaching fruition. Expect recognition, promotion, or project completion.' },
            wealth: { zh: '財富方面，耶拉茲象徵長線投資終獲回報，代表耐心等待後的財務豐收。它也提醒我們財富增長是循環性的——播種、耕耘，然後收割。', en: 'Long-term investments bearing fruit. Jera rewards patience; financial harvests come to those who plant wisely and tend carefully.' },
        },

        metaTitle: { zh: '耶拉茲（Jera）符石意義｜豐收與循環的盧恩', en: 'Jera Rune Meaning | Harvest, Cycles & Reward for Patience' },
        metaDesc:  { zh: '深入了解耶拉茲（Jera）盧恩符石的豐收象徵、季節輪迴，以及在感情、事業、財富方面的完整占卜解析。', en: 'Jera rune guide: harvest, natural cycles, and the reward for patient effort—interpretations for love, career, and wealth.' },
    },
    {
        slug: 'eihwaz',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'All', elementZh: '五行皆含',

        etymology: {
            en: 'From Proto-Germanic *īhwaz, meaning "yew tree." The yew is evergreen, long-lived, and both toxic and medicinal—a symbol of death and rebirth.',
            zh: '源自原始日耳曼語 *īhwaz，意為「紫杉樹」。紫杉四季常綠、壽命極長，漿果有毒但樹皮可入藥，象徵死亡與重生的並存。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「紫杉是有粗皮的樹，堅固而扎根於大地，守護著火焰，根植於喜悅中。」',
        },

        mythology: {
            zh: '愛沃茲與宇宙世界之樹尤格德拉希爾（Yggdrasil）密切相連——世界之樹常被認為是一棵紫杉而非梣樹。它的根紮入死亡之境，樹幹貫穿生死，枝葉伸入神界，象徵貫穿三界的軸心。',
            en: 'Eihwaz connects to Yggdrasil, often interpreted as a yew. Its roots in death, trunk in life, and branches in the divine make it the axis of worlds—the spine of the cosmos.',
        },

        aspects: {
            love: { zh: '感情上，愛沃茲代表經過考驗、根基深厚的長久關係。正位象徵感情能夠跨越困難、死而復生；即使遭遇危機，這段關係也有足夠的根基撐過去。', en: 'Upright: a deep, enduring bond tested by difficulty and emerging stronger. The relationship has roots that survive storms.' },
            career: { zh: '事業上，愛沃茲代表長遠的職業眼光和對目標的持久承諾。正位提示堅持當前的道路，即使過程漫長艱辛，結果將是深刻且持久的。', en: 'Long-term career vision and commitment. Upright signals endurance through difficulty; the path is long but the result is lasting.' },
            wealth: { zh: '財富方面，愛沃茲象徵傳承的財富和長期穩定的資產。正位代表財務計畫具有深厚的根基，能夠抵禦短期波動；是保守長線投資和遺產規劃的吉兆。', en: 'Enduring, stable wealth—legacy assets and long-term planning. Withstands short-term volatility through deep financial roots.' },
        },

        metaTitle: { zh: '愛沃茲（Eihwaz）符石意義｜紫杉與世界之樹的盧恩', en: 'Eihwaz Rune Meaning | Yew Tree, Yggdrasil & Endurance' },
        metaDesc:  { zh: '探索愛沃茲（Eihwaz）盧恩符石的紫杉象徵、世界之樹神話，以及在感情、事業、財富方面的完整占卜解析。', en: 'Eihwaz rune guide: yew tree, Yggdrasil, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'perthro',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Water', elementZh: '水',

        etymology: {
            en: 'The etymology of Perthro is uncertain—possibly "lot cup" (a container for casting lots), "chess piece," or "pear tree." Its mystery is part of its meaning.',
            zh: '佩爾斯洛的詞源至今存在爭議——可能是「命運之杯」（投擲命簽的容器）、「棋子」或「梨樹」。其神秘性本身就是這個符石的一部分。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「Peorth 是娛樂和消遣的來源，大人物們在酒宴廳中歡樂地聚在一起。」',
        },

        mythology: {
            zh: '佩爾斯洛與諾恩命運三女神（Urðr、Verðandi、Skuld）的命運之井（Urðarbrunnr）相關，象徵命運和偶然性的神秘。投擲命簽的容器，意味著結果無法完全預知，只能坦然面對。',
            en: 'Perthro connects to the Well of Urðr and the three Norns who weave fate. The lot cup symbolizes the mysterious interplay of fate and chance that the Norns embody.',
        },

        aspects: {
            love: { zh: '感情上，佩爾斯洛象徵感情中隱藏的層面即將浮現。正位提示關係中有尚未揭示的秘密或深層潛能即將被發現；逆位警告可能有被隱瞞的事情正在影響關係。', en: 'Hidden depths in a relationship coming to light. Upright: surprising discoveries that deepen intimacy. Reversed: secrets that may undermine trust.' },
            career: { zh: '事業上，佩爾斯洛代表機遇與風險並存的時刻，結果難以預料。正位時，冒險可能帶來意外的收穫；逆位則警示賭博性的決策可能帶來損失。', en: 'Upright: unexpected opportunities with uncertain outcomes—calculated risks may pay off. Reversed: avoid gambling on outcomes you cannot control.' },
            wealth: { zh: '財富方面，佩爾斯洛提示財務上的不確定性，投資的結果難以預料。它警示避免純粹依賴運氣的財務決策，同時也暗示意外之財的可能性。', en: 'Financial uncertainty and the role of chance. Avoid purely luck-based decisions; unexpected windfalls are possible but not guaranteed.' },
        },

        metaTitle: { zh: '佩爾斯洛（Perthro）符石意義｜命運與奧秘的盧恩', en: 'Perthro Rune Meaning | Fate, Mystery & the Lot Cup' },
        metaDesc:  { zh: '深入了解佩爾斯洛（Perthro）盧恩符石的命運象徵，探索諾恩女神與命運之謎，以及在感情、事業、財富方面的占卜解析。', en: 'Perthro rune guide: fate, the Norns, mystery, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'algiz',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'From Proto-Germanic *algiz, possibly meaning "elk" or "protection." The rune shape resembles spread antlers or a person with arms raised in supplication.',
            zh: '源自原始日耳曼語 *algiz，可能意為「麋鹿」或「保護」。符文形狀如展開的麋鹿角，或雙臂高舉祈禱的人形。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「沼澤中的蘆葦生長於水中，造成可怕的傷口，讓觸碰它的每個人鮮血淋漓。」',
        },

        mythology: {
            zh: '阿爾吉茲與女武神（Valkyries）和天鵝少女（Swan Maidens）相關，象徵神聖的守護力量。它也連結到北歐神話中的「避難所」（sanctuary）概念——神聖保護的空間，敵人無法入侵。',
            en: 'Algiz connects to the Valkyries and divine protection. It also represents sanctuary—a sacred space no enemy can penetrate, like the wards placed around a Norse home.',
        },

        aspects: {
            love: { zh: '感情上，阿爾吉茲代表守護所愛之人的強烈本能。正位象徵你與伴侶受到保護，遠離外部威脅；逆位則警示保護邊界被侵犯，或你正在讓有害的人影響你的感情生活。', en: 'Upright: protective love and healthy boundaries. Reversed: warning that your emotional boundaries are being violated.' },
            career: { zh: '事業上，阿爾吉茲提醒在職場中保持清醒的邊界意識，保護自己免受剝削或不公正對待。正位象徵你有強大的後盾支持，敵對的力量難以傷害你。', en: 'Upright: strong protection in your career. Reversed: be wary of those who would exploit or undermine you professionally.' },
            wealth: { zh: '財富方面，阿爾吉茲象徵財務上的保護措施。正位代表良好的財務防禦策略——保險、緊急資金、資產保護；逆位則警示財務上的脆弱性需要立即加強防護。', en: 'Financial protection—insurance, emergency funds, asset protection. Upright: your finances are shielded. Reversed: address financial vulnerabilities.' },
        },

        metaTitle: { zh: '阿爾吉茲（Algiz）符石意義｜守護與保護的盧恩', en: 'Algiz Rune Meaning | Protection, Sanctuary & the Valkyries' },
        metaDesc:  { zh: '探索阿爾吉茲（Algiz）盧恩符石的守護象徵、女武神神話，以及在感情、事業、財富方面的完整占卜解析。', en: 'Algiz rune guide: protection, divine sanctuary, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'sowilo',
        aett: 'Hagal', aettZh: '哈格爾阿特',
        element: 'Fire', elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *sōwilō, meaning "sun." The sun provides light, warmth, and life—Sowilo is one of the most purely positive runes in the Elder Futhark.',
            zh: '源自原始日耳曼語 *sōwilō，意為「太陽」。太陽提供光明、溫暖與生命力——索維洛是老弗薩克中最純粹正面的符石之一。',
        },

        poem: {
            source: 'Norwegian Rune Poem',
            zh: '「太陽是世界之光；我跪拜神聖的裁決。」（Icelandic）「太陽永遠是水手希望中的喜悅。」（Anglo-Saxon）',
        },

        mythology: {
            zh: '索維洛與北歐太陽女神索爾（Sól）相關，她每天駕著太陽馬車橫越天際，被巨狼追逐。太陽代表照亮黑暗的力量、勝利與神的恩典。北歐戰士以太陽符文裝飾盾牌祈求勝利。',
            en: 'Sowilo connects to Sól, the Norse sun goddess. The sun illuminates darkness, guides travelers, and brings victory. Warriors inscribed Sowilo on shields for divine favor in battle.',
        },

        aspects: {
            love: { zh: '感情上，索維洛帶來溫暖、活力和清晰。正位象徵愛情充滿陽光，關係中的疑雲被照亮；它也帶來感情的活力復甦，讓深藏的愛再次發光。', en: 'Upright: warmth, vitality, and clarity in relationships. Love is illuminated; doubts dissolve in the sunlight of honest connection.' },
            career: { zh: '索維洛是事業成功的最佳象徵之一，代表成就被認可、才能得以充分展現的光輝時刻。正位預示事業的巔峰期，你的能力將在陽光下大放光彩。', en: 'One of the best career omens. Upright: recognition, success, and the full expression of your abilities. Your moment to shine.' },
            wealth: { zh: '財富方面，索維洛帶來黃金機遇和清晰的財務判斷力。它照亮了財富之路，讓你看清哪些投資和決策能帶來真正的繁榮。', en: 'Golden opportunities and clear financial judgment. Sowilo illuminates the path to prosperity, revealing the best decisions.' },
        },

        metaTitle: { zh: '索維洛（Sowilo）符石意義｜太陽與勝利的盧恩', en: 'Sowilo Rune Meaning | Sun, Victory & Success in Elder Futhark' },
        metaDesc:  { zh: '探索索維洛（Sowilo）盧恩符石的太陽象徵、北歐勝利傳統，以及在感情、事業、財富方面的完整占卜解析。', en: 'Sowilo rune guide: sun, victory, and complete interpretations for love, career, and wealth.' },
    },
    {
        slug: 'tiwaz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'Named after Tyr (Týr), the Norse god of justice and law. From Proto-Germanic *tīwaz, related to the Proto-Indo-European *dyḗus meaning "sky, god."',
            zh: '以北歐法律與正義之神提爾（Týr）命名。源自原始日耳曼語 *tīwaz，與原始印歐語 *dyḗus（天空、神祇）同源，象徵神聖秩序與正義。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「提爾是貴族們始終信守的指引之星；它在夜空中永不停歇地旋轉。」',
        },

        mythology: {
            zh: '提沃茲源於戰神和法律之神提爾（Týr）的傳說。提爾為了束縛巨狼芬里爾（Fenrir）自願犧牲了右手，以自身的誠信為神界換取安全。這個自我犧牲的正義行為正是此符石的核心精神。',
            en: 'Tiwaz embodies the sacrifice of Tyr, who gave his right hand to bind the wolf Fenrir, ensuring the safety of the gods through personal sacrifice for the greater good—the ultimate act of justice.',
        },

        aspects: {
            love: { zh: '感情上，提沃茲代表承諾、榮譽和在感情中做出的犧牲。正位象徵你願意為所愛之人犧牲自身利益的高尚情操；逆位則警示可能在感情中遭遇不公正或欺騙。', en: 'Upright: honorable commitment and willingness to sacrifice for love. Reversed: injustice or betrayal in relationships.' },
            career: { zh: '事業上，提沃茲是領導力、公平競爭和勝利的象徵。正位代表透過正當手段贏得競爭的勝利，或在工作中扮演公正的領導角色；它也利於法律相關工作。', en: 'Upright: victory through fair competition, strong leadership, and justice. Favors legal work and situations requiring integrity.' },
            wealth: { zh: '財富方面，提沃茲強調透過正直和誠信積累的財富才是真正持久的。它警示不誠信的財務行為將導致長期損失，而遵循道德準則的財務決策將獲得最終勝利。', en: 'Wealth built through integrity and fair dealing is lasting. Ethical financial decisions ultimately prevail over short-term dishonest gains.' },
        },

        metaTitle: { zh: '提沃茲（Tiwaz）符石意義｜正義與提爾神的盧恩', en: 'Tiwaz Rune Meaning | Justice, Tyr & Honorable Sacrifice' },
        metaDesc:  { zh: '深入了解提沃茲（Tiwaz）盧恩符石，探索提爾神的犧牲精神、正義象徵，以及在感情、事業、財富方面的完整占卜解析。', en: 'Tiwaz rune guide: Tyr\'s sacrifice, justice, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'berkano',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *berkanan, meaning "birch tree." The birch is one of the first trees to leaf in spring, symbolizing new beginnings, fertility, and nurturing.',
            zh: '源自原始日耳曼語 *berkanan，意為「樺樹」。樺樹是春天最早吐芽的樹之一，象徵新的開始、生育力和滋養的能量。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「樺樹不結果實，卻無種而生出嫩枝；它的枝葉高貴美麗，以葉冠輝映天際。」',
        },

        mythology: {
            zh: '柏肯諾茲與北歐大地母神貝爾塔（Berchta）及生育女神相關。樺樹在古代北歐是春季儀式中的重要角色，北歐人用樺樹枝條裝飾家園以迎接新年，象徵更新與守護。',
            en: 'Berkano connects to the earth goddess Berchta and birth goddesses. The birch tree was central to Norse spring rituals—its branches decorated homes to invite fertility and protection.',
        },

        aspects: {
            love: { zh: '感情上，柏肯諾茲代表新戀情的開始、懷孕的喜訊或現有關係的更新與重生。正位帶來溫柔滋養的能量，強調在感情中照顧與被照顧的重要性。', en: 'Upright: new love, pregnancy, or the renewal of an existing relationship. Nurturing energy is highlighted—caring for and being cared for.' },
            career: { zh: '事業上，柏肯諾茲象徵新項目的種子正在萌芽，需要耐心照料。正位代表事業的新開始，提醒我們初期需要悉心培育，不可揠苗助長。', en: 'Upright: new projects beginning to sprout, requiring careful nurturing. The early stages need patience; forcing growth too fast damages roots.' },
            wealth: { zh: '財富方面，柏肯諾茲象徵財務的緩慢而穩定成長，如樺樹發芽般在春日慢慢展開。它代表從小處著手的投資逐漸顯露成效，強調長期複利的力量。', en: 'Slow, steady financial growth like a birch budding in spring. Small initial investments gradually show results through patient, consistent nurturing.' },
        },

        metaTitle: { zh: '柏肯諾茲（Berkano）符石意義｜樺樹與新生的盧恩', en: 'Berkano Rune Meaning | Birch, Fertility & New Beginnings' },
        metaDesc:  { zh: '探索柏肯諾茲（Berkano）盧恩符石的樺樹象徵、生育與新生，以及在感情、事業、財富方面的完整占卜解析。', en: 'Berkano rune guide: birch tree, fertility, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'ehwaz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *ehwaz, meaning "horse." The horse was a sacred animal in Norse culture—a companion in life, sacrifice in death, and bridge between worlds.',
            zh: '源自原始日耳曼語 *ehwaz，意為「馬」。馬在北歐文化中是神聖動物——生命中的夥伴，死後的祭品，以及連接世界的橋梁。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「馬在戰士面前是英雄的驕傲；一匹英勇的戰馬，在名流之間傲然邁步，永遠是騎士的慰藉。」',
        },

        mythology: {
            zh: '埃沃茲與奧丁的八腳神馬斯萊普尼爾（Sleipnir）以及雙胞胎英雄亨吉斯特與霍爾沙（Hengist and Horsa）相關，象徵人與馬之間深刻的信任夥伴關係——彼此配合才能達到最快的速度。',
            en: 'Ehwaz connects to Odin\'s horse Sleipnir and the twin horse-heroes Hengist and Horsa. It embodies the deep partnership between horse and rider—trust and coordination creating speed neither could achieve alone.',
        },

        aspects: {
            love: { zh: '感情上，埃沃茲象徵深刻的信任夥伴關係。正位代表雙方步調一致、信任無間，能共同面對任何挑戰；它也代表愛情關係中的進展和向前移動的動力。', en: 'Upright: deep mutual trust and partnership in sync. Moving forward together, in stride—a relationship built on genuine teamwork.' },
            career: { zh: '事業上，埃沃茲代表職業上的合作夥伴或需要團隊協調的工作。正位象徵與同事或夥伴建立了高度的信任與默契，共同推進事業快速發展。', en: 'Upright: strong professional partnerships and teamwork. Signifies career advancement through coordinated effort and deep trust with collaborators.' },
            wealth: { zh: '財富方面，埃沃茲代表透過戰略夥伴關係取得的財務進展。找到正確的夥伴或商業夥伴，能讓財富倍增。它也象徵財務計畫的穩定前進。', en: 'Financial advancement through strategic partnerships. The right business partner multiplies wealth. Steady forward movement in financial planning.' },
        },

        metaTitle: { zh: '埃沃茲（Ehwaz）符石意義｜馬與夥伴的盧恩', en: 'Ehwaz Rune Meaning | Horse, Partnership & Trust in Elder Futhark' },
        metaDesc:  { zh: '探索埃沃茲（Ehwaz）盧恩符石的馬匹象徵、夥伴關係神話，以及在感情、事業、財富方面的完整占卜解析。', en: 'Ehwaz rune guide: horse, partnership, and complete interpretations for love, career, and wealth.' },
    },
    {
        slug: 'mannaz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Air', elementZh: '風',

        etymology: {
            en: 'From Proto-Germanic *mann-, meaning "human being, person." Related to modern English "man" in its original sense of "human."',
            zh: '源自原始日耳曼語 *mann-，意為「人類、人」，是現代英語「man（人）」的詞源，在古意中指所有人類而非特指男性。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「快樂的人是親人們的愛戴；然而每個人都注定要讓自己的同胞失望，因為神決定要將這可憐的肉體交付大地。」',
        },

        mythology: {
            zh: '馬納茲與北歐神話中第一對人類阿斯克（Ask，白蠟樹）和恩布拉（Embla，榆樹或葡萄藤）相關，他們是由三位奧丁兄弟從樹木中創造出來的。這個符石也反映了人類的集體意識和相互依存的本質。',
            en: 'Mannaz connects to Ask and Embla, the first humans created by Odin and his brothers from trees. The rune reflects human consciousness, our interdependence, and the responsibility we carry toward one another.',
        },

        aspects: {
            love: { zh: '感情上，馬納茲強調人際關係中的相互理解和人性的複雜。正位代表你在感情中展現了真實的自我，並以尊重的眼光看待另一半；逆位則警示自我中心或拒絕看見對方真實需求的傾向。', en: 'Upright: authentic connection and mutual understanding in love. Reversed: ego, failure to see your partner\'s true needs.' },
            career: { zh: '事業上，馬納茲象徵工作中的人際關係和集體協作。正位代表良好的職場人際網絡和社會資本，你的聲譽是最大的資產；逆位警示社交孤立或職場關係的失衡。', en: 'Upright: workplace relationships, social capital, and reputation as your greatest career asset. Network and community matter deeply.' },
            wealth: { zh: '財富方面，馬納茲提醒財富的真正來源在於人際關係網絡和社會資本。透過幫助他人、建立信任關係，你所獲得的回報將遠超過個人努力的總和。', en: 'Wealth through human connections and social capital. Helping others and building trust networks returns far more than individual effort alone.' },
        },

        metaTitle: { zh: '馬納茲（Mannaz）符石意義｜人類與自我的盧恩', en: 'Mannaz Rune Meaning | Humanity, Self & Community in Elder Futhark' },
        metaDesc:  { zh: '深入了解馬納茲（Mannaz）盧恩符石的人類象徵、集體意識，以及在感情、事業、財富方面的完整占卜解析。', en: 'Mannaz rune guide: humanity, the self in community, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'laguz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Water', elementZh: '水',

        etymology: {
            en: 'From Proto-Germanic *laguz, meaning "water, lake, leek." Water flows, adapts, and always finds its own level—a symbol of intuition and the subconscious.',
            zh: '源自原始日耳曼語 *laguz，意為「水、湖泊、非蔥」。水流動、適應、總能找到自己的水平——象徵直覺與潛意識的流動。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「大海對人們似乎無邊無際，當他們冒險駕駛不穩的船出行；海浪洶湧，馬匹卻不理會它。」',
        },

        mythology: {
            zh: '拉古茲與北歐海神尼約德（Njörðr）和大海相關，象徵潛意識的深度、原始的情感力量，以及跨越未知水域的勇氣。北歐人既依賴大海為生，又畏懼其無常的力量。',
            en: 'Laguz connects to Njörðr and the vast seas that both sustained and terrified Norse seafarers. It represents the unconscious depths, emotional currents, and the courage to sail unknown waters.',
        },

        aspects: {
            love: { zh: '感情上，拉古茲代表深層的情感流動和直覺的指引。正位象徵感情如水般自然流淌，傾聽內心深處的聲音；逆位則警示情緒的失控或試圖游泳逆流的徒勞。', en: 'Upright: emotional depth and intuitive guidance in love. Go with the flow. Reversed: emotional turbulence or futile struggle against natural currents.' },
            career: { zh: '事業上，拉古茲提示在工作中信任直覺，讓事情自然流動而非強行掌控。它特別有利於創意工作、心理諮詢或任何需要情感智慧的職業。', en: 'Trust intuition over rigid planning. Favors creative fields, counseling, and work requiring emotional intelligence. Upright: flow with opportunities.' },
            wealth: { zh: '財富方面，拉古茲象徵財富的流動性——它不喜歡被強力固定，而是需要靈活的策略隨市場流動。正位提示跟隨財務直覺；逆位則警示財務上的失控。', en: 'Fluid finances requiring flexible strategies. Trust financial intuition; Laguz rewards those who flow with market currents rather than forcing rigid plans.' },
        },

        metaTitle: { zh: '拉古茲（Laguz）符石意義｜水與直覺的盧恩', en: 'Laguz Rune Meaning | Water, Intuition & the Unconscious' },
        metaDesc:  { zh: '探索拉古茲（Laguz）盧恩符石的水象徵、直覺智慧，以及在感情、事業、財富方面的完整占卜解析。', en: 'Laguz rune guide: water, intuition, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'ingwaz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'Named after Ing (Freyr), the fertility god. From Proto-Germanic *Ingwaz. The rune represents the seed, the potential contained and ready to burst forth.',
            zh: '以豐饒之神英格（Ing，即弗雷）命名。源自原始日耳曼語 *Ingwaz。符石象徵種子——蘊含內在的潛能，蓄勢待發的能量。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「英格最初被人們在東丹麥人中所見；然後他向東遠行越過海浪，跟隨他戰車的蹤跡。」',
        },

        mythology: {
            zh: '英格瓦茲與北歐豐饒之神弗雷（Freyr）緊密相連。弗雷是雨露、陽光和農業豐收之神，象徵男性生育力和物質世界的成熟。符石形狀如種子或蛋——完整自足，蘊含完美的潛能。',
            en: 'Ingwaz is Freyr\'s rune. The god of rain, sunshine, and agricultural fertility, Freyr embodies completion and the seed\'s perfect self-contained potential waiting to germinate.',
        },

        aspects: {
            love: { zh: '感情上，英格瓦茲象徵感情已達到了圓滿、充實的狀態——如種子充實飽滿，準備進入下一個生命周期。正位可能預示婚姻、懷孕或感情進入新的承諾階段。', en: 'Upright: a relationship reaching completion and readiness for the next stage—engagement, marriage, or new commitment. Inner fullness expressed.' },
            career: { zh: '事業上，英格瓦茲代表一個項目或工作周期進入圓滿完成的尾聲，同時也是下一個偉大計畫的種子已種下。正位是交付成果、慶祝完成的吉兆。', en: 'Upright: completing a cycle of work successfully. The project is done; the seed for the next great endeavor is already planted.' },
            wealth: { zh: '財富方面，英格瓦茲象徵財務目標的實現和一個積累周期的圓滿結束。正位代表儲蓄或投資計畫達成了設定的里程碑，這筆充實的能量等待著被用於下一個計畫。', en: 'Financial goals achieved. A savings or investment cycle completes; this abundance is ready to seed the next phase of growth.' },
        },

        metaTitle: { zh: '英格瓦茲（Ingwaz）符石意義｜弗雷神與種子的盧恩', en: 'Ingwaz Rune Meaning | Freyr, Fertility & Inner Completion' },
        metaDesc:  { zh: '深入了解英格瓦茲（Ingwaz）盧恩符石，探索弗雷神的豐饒象徵、種子的圓滿潛能，以及在感情、事業、財富方面的完整占卜解析。', en: 'Ingwaz rune guide: Freyr, fertility, the seed\'s perfect potential—interpretations for love, career, and wealth.' },
    },
    {
        slug: 'dagaz',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Fire', elementZh: '火',

        etymology: {
            en: 'From Proto-Germanic *dagaz, meaning "day." The shape resembles the horizon—the meeting point of night and day, old and new, where transformation occurs.',
            zh: '源自原始日耳曼語 *dagaz，意為「白晝」。符文形狀如地平線——黑夜與白天的交接點，舊與新的臨界，轉化在此發生。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「白晝是造物主，全能之神光輝的使者；深受萬民愛戴，它為富有和貧窮者帶來光明和希望。」',
        },

        mythology: {
            zh: '達嘉茲象徵彩虹橋比弗羅斯特（Bifröst）和黎明的轉化時刻——當黑暗與光明在此相遇並相互轉化。北歐神話中，黎明代表新世界從黑暗中誕生的可能，諸如拉格納羅克後的新生。',
            en: 'Dagaz embodies Bifröst and the transformative threshold of dawn, where darkness and light meet and transmute each other. It represents the moment of radical change—a new world born from darkness, like the renewal after Ragnarök.',
        },

        aspects: {
            love: { zh: '感情上，達嘉茲代表感情的重大突破與蛻變——黑暗時期結束，光明到來的時刻。正位象徵關係從困境中升華，或全新感情的突然降臨，如黎明般令人驚喜。', en: 'Upright: a breakthrough in love—darkness giving way to light. A major positive transformation, or the sudden arrival of love where there was none.' },
            career: { zh: '事業上，達嘉茲象徵職業的重大轉折點或突破性成就。正位代表長期努力的結晶終於以戲劇性的方式顯現，或全新職業方向的黎明。', en: 'Upright: a major career breakthrough or turning point. Dramatic realization of long efforts, or the dawn of an entirely new professional direction.' },
            wealth: { zh: '財富方面，達嘉茲象徵財務狀況的重大轉變——從貧乏到豐盛的臨界點。正位代表財運出現決定性的轉折，新的財富周期正在開啟。', en: 'A decisive turning point from scarcity to abundance. Upright: a new cycle of prosperity is dawning; the financial breakthrough you have been working toward.' },
        },

        metaTitle: { zh: '達嘉茲（Dagaz）符石意義｜黎明與突破的盧恩', en: 'Dagaz Rune Meaning | Dawn, Breakthrough & Transformation' },
        metaDesc:  { zh: '探索達嘉茲（Dagaz）盧恩符石的黎明象徵、轉化時刻，以及在感情、事業、財富方面的完整占卜解析。', en: 'Dagaz rune guide: dawn, radical transformation, and interpretations for love, career, and wealth.' },
    },
    {
        slug: 'othala',
        aett: 'Tyr', aettZh: '提爾阿特',
        element: 'Earth', elementZh: '土',

        etymology: {
            en: 'From Proto-Germanic *ōþalan, meaning "inherited estate, homeland, ancestral property." The rune represents what is ours by birthright.',
            zh: '源自原始日耳曼語 *ōþalan，意為「祖傳的土地、家園、繼承的財產」。符石代表我們與生俱來的歸屬——血脈、土地與傳承。',
        },

        poem: {
            source: 'Anglo-Saxon Rune Poem',
            zh: '「家園對每個人都是無比珍貴；若他能在那裡，在自己的屋中享受正確和適當的一切，幸福長存。」',
        },

        mythology: {
            zh: '歐斯拉茲與北歐祖先崇拜和土地神靈（Landvættr）相關，也連結到奧丁作為人類共同祖先神的面向。在北歐社會，家族土地代代相傳，是家族認同和精神根基的核心。',
            en: 'Othala connects to ancestor veneration and the landvættr (land spirits). In Norse society, the ancestral estate passed through generations was the center of family identity—a physical and spiritual heritage.',
        },

        aspects: {
            love: { zh: '感情上，歐斯拉茲象徵家庭、根基和世代相傳的愛。正位強調建立家庭、共同創造穩定根基的願望；它也代表家族傳統和價值觀在感情關係中的影響力。', en: 'Upright: building a home and family together, honoring shared roots. Ancestral values and family traditions shape the relationship.' },
            career: { zh: '事業上，歐斯拉茲象徵建立持久遺產的野心——不只是個人成功，而是能傳承給下一代的事業基礎。正位代表家族企業、傳統行業或積累可持續遺產的工作。', en: 'Upright: building lasting legacy in career—work that creates something worth inheriting. Family business or traditional fields where heritage matters.' },
            wealth: { zh: '財富方面，歐斯拉茲象徵繼承的財富和代代相傳的財務遺產。它強調傳遞財富的智慧——不僅累積，更要建立能跨越時間的財富根基。', en: 'Inherited wealth and the building of lasting financial legacy. Creating wealth that can be passed to future generations—the ultimate long-term financial vision.' },
        },

        metaTitle: { zh: '歐斯拉茲（Othala）符石意義｜家園與傳承的盧恩', en: 'Othala Rune Meaning | Home, Heritage & Ancestral Legacy' },
        metaDesc:  { zh: '深入了解歐斯拉茲（Othala）盧恩符石，探索家園與祖先遺產的象徵，以及在感情、事業、財富方面的完整占卜解析。', en: 'Othala rune guide: home, ancestral heritage, and interpretations for love, career, and wealth in Elder Futhark.' },
    },
    {
        slug: 'wyrd',
        aett: 'Beyond the Aetts', aettZh: '阿特之外',
        element: 'Unknown', elementZh: '未知',

        etymology: {
            en: 'Wyrd comes from Old English wyrd, meaning fate or what has come to pass. The blank rune is a modern addition to some rune sets, not one of the historical 24 Elder Futhark characters.',
            zh: 'Wyrd 一詞源自古英語 wyrd，意為命運或已然發生之事。空白符石是部分現代符石系統的增補，並非歷史上的 24 個 Elder Futhark 字符之一。',
        },

        poem: {
            source: 'No historical rune poem',
            en: 'The blank rune is a modern addition and has no historical rune poem.',
            zh: '空白符石是現代增補，沒有對應的古代盧恩詩。',
        },

        mythology: {
            en: 'The idea of wyrd as fate resonates with the Norns—Urðr, Verðandi, and Skuld—who shape what was, what is, and what may come. The blank stone itself, however, is a modern divination convention rather than an ancient rune.',
            zh: 'Wyrd 作為命運的概念與諾倫三女神（Urðr、Verðandi、Skuld）相呼應，她們象徵過去、現在與未來的流轉。然而，空白符石本身是現代占卜慣例，並非古代盧恩符文。',
        },

        aspects: {
            love: {
                en: 'The outcome of a relationship is not fully known. Release the need to force an answer, stay present with one another, and allow the next chapter to unfold.',
                zh: '感情的走向尚未明朗。放下急於得到答案的執著，珍惜當下的相處，讓關係的下一章自然展開。',
            },
            career: {
                en: 'A career path may be opening in an unexpected direction. Accept that not every detail can be planned; stay attentive and make the best choice with the information you have.',
                zh: '職涯可能正朝意想不到的方向開展。接受並非每件事都能預先規劃，保持覺察，並依目前掌握的資訊做出最好的選擇。',
            },
            wealth: {
                en: 'Financial outcomes remain uncertain. Avoid risky decisions based on guesses, protect what you can, and give events time to reveal their direction.',
                zh: '財務結果仍有不確定性。避免依猜測做出高風險決定，妥善守住現有資源，讓局勢逐漸明朗。',
            },
        },

        metaTitle: { zh: 'Wyrd 空白符石意義｜未知、命運與可能性', en: 'Wyrd Blank Rune Meaning | Fate, the Unknown & Possibility' },
        metaDesc: { zh: '了解 Wyrd 空白符石所代表的未知、命運與可能性，並認識它作為現代占卜增補、並非歷史 Elder Futhark 符文的背景。', en: 'Explore the Wyrd blank rune’s themes of fate and possibility, with historical context on its status as a modern addition rather than an Elder Futhark rune.' },
    },
];

if (typeof window !== 'undefined') {
    window.RUNES_EXTENDED = RUNES_EXTENDED;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RUNES_EXTENDED };
}
