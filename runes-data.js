// 盧恩符石數據 - Elder Futhark（老弗薩克）25個符石
// 包含24個符文 + 1個空白符石（Wyrd/命運）
const RUNES_DATA = [
    {
        id: 1,
        symbol: 'ᚠ',
        name: 'Fehu',
        chineseName: '財富',
        meaning: '財富、繁榮、豐饒、流動的能量',
        keywords: ['財富', '成功', '豐盛', '能量', '物質'],
        upright: {
            short: '財富增長，新的機會到來',
            detailed: '代表物質和精神的豐盛。象徵流動的財富與繁榮，預示著新的開始和能量的流動。這是付出努力後收獲成果的時刻，也提醒我們要善用資源，讓財富持續流動。'
        },
        reversed: {
            short: '財務損失，需謹慎理財',
            detailed: '可能面臨財務困難或損失。需要更謹慎地管理資源，避免浪費。這也可能暗示著對物質的過度執著，需要重新思考價值觀和優先順序。'
        }
    },
    {
        id: 2,
        symbol: 'ᚢ',
        name: 'Uruz',
        chineseName: '野牛',
        meaning: '力量、健康、原始能量、韌性',
        keywords: ['力量', '健康', '韌性', '原始能量', '生命力'],
        upright: {
            short: '充滿力量和活力，健康狀況良好',
            detailed: '象徵野牛般的原始生命力和內在力量。這個符石帶來健康、耐力和堅韌。它鼓勵你展現勇氣，面對挑戰，並相信自己的能力。是身心強健的徵兆。'
        },
        reversed: {
            short: '能量耗竭，需要休息恢復',
            detailed: '可能感到疲憊或虛弱，能量被消耗。需要注意健康，補充能量。也可能暗示著濫用力量或失去控制，需要重新平衡身心。'
        }
    },
    {
        id: 3,
        symbol: 'ᚦ',
        name: 'Thurisaz',
        chineseName: '巨人',
        meaning: '保護、防禦、突破障礙',
        keywords: ['保護', '防禦', '突破', '轉變', '力量'],
        upright: {
            short: '保護力量，突破困境',
            detailed: '代表雷神索爾的力量和保護。這個符石幫助你克服障礙，在困難中找到出路。它也提醒你要謹慎行事，三思而後行，用智慧而非蠻力解決問題。'
        },
        reversed: {
            short: '面臨阻礙，需要耐心等待',
            detailed: '可能遇到意外的障礙或衝突。需要更多的耐心和智慧來應對。避免魯莽行事，思考周全再行動。有時撤退和等待也是智慧的選擇。'
        }
    },
    {
        id: 4,
        symbol: 'ᚨ',
        name: 'Ansuz',
        chineseName: '神諭',
        meaning: '溝通、智慧、神聖知識、啟示',
        keywords: ['溝通', '智慧', '靈感', '真理', '啟示'],
        upright: {
            short: '智慧降臨，溝通順暢，獲得啟示',
            detailed: '象徵奧丁的智慧和神聖的溝通。這個符石帶來清晰的思維和有效的溝通。傾聽內在的聲音，真理將會顯現。適合學習、教導和分享知識。'
        },
        reversed: {
            short: '溝通不良，誤解產生',
            detailed: '可能面臨溝通障礙或誤解。需要更清晰地表達，或更仔細地傾聽。避免被謊言或欺騙所迷惑，保持警覺和批判思考。'
        }
    },
    {
        id: 5,
        symbol: 'ᚱ',
        name: 'Raidho',
        chineseName: '旅程',
        meaning: '旅行、移動、正確的道路',
        keywords: ['旅程', '節奏', '進展', '和諧', '移動'],
        upright: {
            short: '旅程順利，走在正確的道路上',
            detailed: '代表旅程、移動和進展。這個符石帶來正面的改變和前進的動力。保持生活的節奏，相信過程，你正走在正確的道路上。適合旅行和開啟新計劃。'
        },
        reversed: {
            short: '旅程受阻，需調整方向',
            detailed: '可能遇到旅行延誤或計劃改變。需要重新評估方向，可能走錯了路。保持彈性，準備調整。有時放慢腳步反而能看清前路。'
        }
    },
    {
        id: 6,
        symbol: 'ᚲ',
        name: 'Kenaz',
        chineseName: '火炬',
        meaning: '知識、啟蒙、創造力、光明',
        keywords: ['知識', '創造', '啟蒙', '光明', '靈感'],
        upright: {
            short: '創造力爆發，新知識來臨，內在光明',
            detailed: '象徵內在的火焰和創造力。這個符石帶來靈感、知識和技能的提升。現在是學習和創造的好時機，讓你的光芒照耀。火焰驅散黑暗，帶來溫暖和希望。'
        },
        reversed: {
            short: '創意受阻，知識匱乏',
            detailed: '可能感到創造力枯竭或學習困難。需要尋找新的靈感來源，或暫時休息以恢復能量。避免強求，讓創意自然流動。'
        }
    },
    {
        id: 7,
        symbol: 'ᚷ',
        name: 'Gebo',
        reversible: false,
        chineseName: '禮物',
        meaning: '禮物、交換、夥伴關係',
        keywords: ['禮物', '夥伴', '平衡', '交換', '和諧'],
        upright: {
            short: '給予與接受的平衡，夥伴關係和諧',
            detailed: '代表禮物、慷慨和互惠關係。這個符石強調給予和接受的平衡，以及夥伴關係的重要性。真誠的交流帶來祝福，合作創造雙贏。**此符石無逆位。**'
        },
        reversed: {
            short: '此符石無逆位',
            detailed: '此符石在傳統上沒有逆位含義，因為禮物的交換本質上是平衡的象徵。'
        }
    },
    {
        id: 8,
        symbol: 'ᚹ',
        name: 'Wunjo',
        chineseName: '喜悅',
        meaning: '喜悅、和諧、幸福、成功',
        keywords: ['喜悅', '幸福', '和諧', '成功', '滿足'],
        upright: {
            short: '喜悅降臨，幸福時刻到來',
            detailed: '象徵快樂、滿足和和諧。這個符石預示美好的時光、成功和內心的平靜。享受這段快樂的時光，感激所擁有的一切。家庭和諧，事業順利。'
        },
        reversed: {
            short: '快樂延遲，需要耐心等待',
            detailed: '可能暫時感到不滿足或失望。幸福可能需要更多時間才能到來，保持希望和耐心。檢視是否期望過高，學習欣賞當下。'
        }
    },
    {
        id: 9,
        symbol: 'ᚺ',
        name: 'Hagalaz',
        reversible: false,
        chineseName: '冰雹',
        meaning: '破壞、改變、自然力量',
        keywords: ['破壞', '改變', '挑戰', '自然力量', '轉化'],
        upright: {
            short: '突然的變化，危機即轉機',
            detailed: '代表突如其來的改變和破壞性的力量。雖然可能帶來挑戰，但這是必要的轉變。就像冰雹清理舊物，為新生創造空間。接受改變，從中成長。'
        },
        reversed: {
            short: '此符石無逆位（破壞之力無分正逆）',
            detailed: '破壞性的影響同樣強烈。需要冷靜應對，尋找穩定的基礎。這是考驗韌性的時刻，也是重生的機會。'
        }
    },
    {
        id: 10,
        symbol: 'ᚾ',
        name: 'Nauthiz',
        reversible: false,
        chineseName: '需求',
        meaning: '需求、限制、韌性、必要性',
        keywords: ['需求', '限制', '耐心', '韌性', '成長'],
        upright: {
            short: '面對限制，培養耐心與韌性',
            detailed: '象徵限制、需求和必要性。這個符石教導我們在困難中成長，培養耐心和韌性。限制往往帶來智慧，匱乏教會我們珍惜。堅持下去，黎明即將到來。'
        },
        reversed: {
            short: '此符石無逆位（需求之力無分正逆）',
            detailed: '此符石在傳統上沒有逆位含義，需求與限制本身即是轉化的力量。'
        }
    },
    {
        id: 11,
        symbol: 'ᛁ',
        name: 'Isa',
        reversible: false,
        chineseName: '冰',
        meaning: '靜止、暫停、專注、等待',
        keywords: ['靜止', '冷靜', '等待', '專注', '休息'],
        upright: {
            short: '暫停腳步，靜待時機',
            detailed: '代表靜止、冷靜和等待。這是一個暫停和反思的時期。不要強求前進，專注於當下，時機自會到來。就像冬天的休眠，是為了春天的爆發。'
        },
        reversed: {
            short: '此符石無逆位（冰的本質不變）',
            detailed: '停滯狀態持續。需要耐心等待，或主動打破僵局。找到內在的熱情，融化冰層，重新啟動前進的動力。'
        }
    },
    {
        id: 12,
        symbol: 'ᛃ',
        name: 'Jera',
        reversible: false,
        chineseName: '收穫',
        meaning: '收穫、循環、努力的回報',
        keywords: ['收穫', '回報', '循環', '耐心', '豐收'],
        upright: {
            short: '收穫時刻，努力有回報',
            detailed: '象徵收穫、循環和自然的節奏。你的努力即將得到回報。相信過程，好事需要時間，但終會到來。順應自然的韻律，春種秋收。'
        },
        reversed: {
            short: '此符石無逆位（循環必然發生）',
            detailed: '回報可能比預期晚到。需要更多的耐心和持續的努力。不要放棄，豐收終會來臨。檢視是否種下了正確的種子。'
        }
    },
    {
        id: 13,
        symbol: 'ᛇ',
        name: 'Eihwaz',
        reversible: false,
        chineseName: '紫杉',
        meaning: '防禦、韌性、連結、轉變',
        keywords: ['防禦', '韌性', '轉變', '連結', '長壽'],
        upright: {
            short: '強大的防禦，連結不同世界',
            detailed: '代表紫杉樹的韌性和連結。這個符石帶來保護和穿越困難的力量。象徵生與死的循環，連結不同的世界。相信你的韌性，你比自己想像的更強大。'
        },
        reversed: {
            short: '此符石無逆位（韌性永恆）',
            detailed: '可能感到脆弱或缺乏保護。需要加強自我防禦，或尋求支持和幫助。紮根於內在的力量，就像紫杉深深紮根於大地。'
        }
    },
    {
        id: 14,
        symbol: 'ᛈ',
        name: 'Perthro',
        chineseName: '命運',
        meaning: '命運、秘密、未知的可能',
        keywords: ['命運', '秘密', '機會', '神秘', '未知'],
        upright: {
            short: '命運之輪轉動，驚喜即將到來',
            detailed: '象徵命運、機會和未知的可能性。這個符石帶來驚喜和秘密的揭示。保持開放的心態，接受未知。命運之杯中盛滿可能性，準備迎接意外的禮物。'
        },
        reversed: {
            short: '秘密暴露，意外發生',
            detailed: '可能面臨意外的揭露或命運的突然轉變。需要適應不確定性，做好準備。有些秘密應該保守，有些則該揭開。'
        }
    },
    {
        id: 15,
        symbol: 'ᛉ',
        name: 'Algiz',
        chineseName: '麋鹿',
        meaning: '保護、直覺、連結神聖',
        keywords: ['保護', '直覺', '守護', '神聖', '覺知'],
        upright: {
            short: '受到保護，直覺敏銳',
            detailed: '代表麋鹿的角，象徵強大的保護和靈性連結。你受到守護，直覺敏銳。相信你的第六感，它會引導你遠離危險。這是連結高我和神聖智慧的時刻。'
        },
        reversed: {
            short: '保護減弱，需要警覺',
            detailed: '可能面臨脆弱的時刻，保護力量減弱。需要更加警覺，傾聽警告的訊號。不要忽視直覺，強化你的能量場。'
        }
    },
    {
        id: 16,
        symbol: 'ᛋ',
        name: 'Sowilo',
        reversible: false,
        chineseName: '太陽',
        meaning: '成功、能量、勝利、光明',
        keywords: ['成功', '能量', '勝利', '光明', '生命力'],
        upright: {
            short: '勝利在望，成功降臨',
            detailed: '象徵太陽的力量、成功和勝利。這是一個非常正面的符石，預示著目標的達成和光明的未來。充滿信心前進，你的光芒將照亮道路。生命力旺盛，一切順利。'
        },
        reversed: {
            short: '此符石無逆位（太陽永遠閃耀）',
            detailed: '成功可能暫時被遮蔽，但陽光終會突破烏雲。保持信念，繼續努力。即使在陰天，太陽仍在雲層之上。'
        }
    },
    {
        id: 17,
        symbol: 'ᛏ',
        name: 'Tiwaz',
        chineseName: '戰神',
        meaning: '勇氣、正義、領導力、榮譽',
        keywords: ['勇氣', '正義', '領導', '榮譽', '犧牲'],
        upright: {
            short: '勇敢前進，正義站在你這邊',
            detailed: '代表戰神提爾的勇氣、榮譽和正義。這個符石鼓勵你展現領導力，為正義而戰。你有力量和決心去實現目標。正直行事，榮譽屬於勇者。'
        },
        reversed: {
            short: '信心動搖，需要重振',
            detailed: '可能失去信心或面臨不公正。需要重新找回勇氣，堅持你的原則和信念。有時戰略性的撤退也是智慧。評估你的動機是否純正。'
        }
    },
    {
        id: 18,
        symbol: 'ᛒ',
        name: 'Berkano',
        chineseName: '樺樹',
        meaning: '成長、新生、滋養、母性',
        keywords: ['成長', '新生', '滋養', '療癒', '母性'],
        upright: {
            short: '新的開始，成長茁壯',
            detailed: '象徵樺樹的新生、成長和滋養的能量。這個符石帶來新的開始、療癒和照顧。像樺樹一樣，穩定成長。適合開始新計劃，培育新生事物。母性能量環繞。'
        },
        reversed: {
            short: '成長受阻，需要照顧',
            detailed: '可能面臨成長的困難或缺乏滋養。需要更多的自我照顧和耐心，讓成長自然發生。檢視是否給予了足夠的關注和資源。'
        }
    },
    {
        id: 19,
        symbol: 'ᛖ',
        name: 'Ehwaz',
        chineseName: '馬',
        meaning: '夥伴關係、移動、信任、進展',
        keywords: ['夥伴', '信任', '移動', '和諧', '合作'],
        upright: {
            short: '夥伴關係和諧，共同前進',
            detailed: '代表馬匹，象徵夥伴關係、信任和共同前進。這個符石強調合作的重要性。與他人和諧共處，共同達成目標。信任你的夥伴，如同騎士信任坐騎。'
        },
        reversed: {
            short: '夥伴不和，需要溝通',
            detailed: '可能在夥伴關係中遇到困難或信任問題。需要更多的溝通和理解，重建和諧。檢視是否雙方步調一致，或需要調整期望。'
        }
    },
    {
        id: 20,
        symbol: 'ᛗ',
        name: 'Mannaz',
        chineseName: '人類',
        meaning: '自我、社群、人性、智慧',
        keywords: ['自我', '社群', '智慧', '人性', '合作'],
        upright: {
            short: '認識自我，與人和諧相處',
            detailed: '象徵人性、自我認知和社會關係。這個符石鼓勵你了解自己，同時與他人建立有意義的連結。我們既是個體也是集體的一部分。平衡自我與他人。'
        },
        reversed: {
            short: '自我迷失，孤立無援',
            detailed: '可能感到與自己或他人疏離。需要重新連結內在的自我，並尋求社群的支持。檢視你在社會中的角色和貢獻。'
        }
    },
    {
        id: 21,
        symbol: 'ᛚ',
        name: 'Laguz',
        chineseName: '水',
        meaning: '流動、直覺、情感、潛意識',
        keywords: ['流動', '直覺', '情感', '夢境', '潛意識'],
        upright: {
            short: '隨波逐流，相信直覺',
            detailed: '代表水的流動、直覺和情感的深度。這個符石鼓勵你跟隨內心的流動，相信你的直覺和感受。如水般適應環境，順勢而為。聆聽夢境和潛意識的訊息。'
        },
        reversed: {
            short: '情感混亂，需要澄清',
            detailed: '可能感到情感的混亂或直覺失準。需要冷靜下來，澄清內心的感受和想法。避免被情緒淹沒，找回內在的平靜。'
        }
    },
    {
        id: 22,
        symbol: 'ᛜ',
        name: 'Ingwaz',
        reversible: false,
        chineseName: '豐饒',
        meaning: '完成、豐饒、內在力量、潛能',
        keywords: ['完成', '豐饒', '種子', '潛能', '圓滿'],
        upright: {
            short: '圓滿完成，新的循環開始',
            detailed: '象徵豐饒之神英格的完成、豐饒和內在的潛能。一個循環結束，新的開始即將來臨。種子已經種下，等待豐收。內在力量正在成長，準備顯化。'
        },
        reversed: {
            short: '此符石無逆位（豐饒必然到來）',
            detailed: '可能還未完成某個階段，需要更多的努力。種子還需要時間和照顧才能發芽。耐心等待，給予足夠的滋養。'
        }
    },
    {
        id: 23,
        symbol: 'ᛞ',
        name: 'Dagaz',
        reversible: false,
        chineseName: '黎明',
        meaning: '突破、覺醒、轉化、新開始',
        keywords: ['突破', '覺醒', '轉化', '光明', '啟蒙'],
        upright: {
            short: '黎明到來，突破性進展',
            detailed: '代表黎明、覺醒和重大突破。這是一個轉化的時刻，新的理解和可能性出現。擁抱改變，迎接光明。黑夜已過，新的一天開始。意識的飛躍即將發生。'
        },
        reversed: {
            short: '此符石無逆位（黎明必然到來）',
            detailed: '突破可能比預期晚到，但一定會來臨。保持希望和信念，黎明就在不遠處。即使看不見，太陽仍在地平線下升起。'
        }
    },
    {
        id: 24,
        symbol: 'ᛟ',
        name: 'Othala',
        chineseName: '家園',
        meaning: '傳承、家族、根源、遺產',
        keywords: ['傳承', '家族', '根源', '遺產', '祖先'],
        upright: {
            short: '回歸根源，傳承智慧',
            detailed: '象徵家族、傳承和精神的家園。這個符石連結你與祖先的智慧，提醒你珍惜根源和傳統。財產和遺產的象徵，也代表精神上的繼承。建立穩固的基礎。'
        },
        reversed: {
            short: '離開家園，尋找新路',
            detailed: '可能需要離開熟悉的環境，或與過去切割。這是一個尋找新道路的時刻，雖然艱難但必要。有時必須離開才能成長。放下不再服務你的傳統。'
        }
    },
    {
        id: 25,
        symbol: '◯',
        name: 'Wyrd',
        reversible: false,
        chineseName: '空白',
        meaning: '未知、命運、全然的可能性',
        keywords: ['未知', '命運', '可能性', '信任', '宇宙意志'],
        upright: {
            short: '全然的可能性，命運之手',
            detailed: '空白符石代表命運（Wyrd）、未知和無限的可能性。這是北歐命運女神的象徵，提醒我們有些事超越我們的理解和控制。接受未知，信任宇宙的安排。這可能是最重要的訊息，也可能沒有訊息。放下執著，順應天命。**此符石無逆位。**'
        },
        reversed: {
            short: '此符石無逆位（命運本身無正逆）',
            detailed: '空白符石不分正逆，它代表的是超越二元對立的存在。接受生命的神秘，信任更高的力量。有時最好的答案就是沒有答案。'
        }
    }
];

// 占卜類型配置
const DIVINATION_TYPES = {
    'three-runes': {
        name: '三石陣占卜',
        runeCount: 3,
        positions: ['過去', '現在', '未來'],
        positionKeys: ['past', 'present', 'future'],
        description: '透過三塊符石了解事件的過去、現在和未來'
    },
    'single-rune': {
        name: '單石占卜',
        runeCount: 1,
        positions: ['指引'],
        positionKeys: ['guidance'],
        description: '單一符石的指引與建議'
    },
    'four-runes': {
        name: '四石陣占卜',
        runeCount: 4,
        positions: ['總體建議', '過去影響', '當下狀況', '未來趋勢'],
        positionKeys: ['overall', 'past', 'present', 'future'],
        description: '透過四塊符石，綜觀總體建議與過去、現在、未來'
    }
};

// 占卜類別
const CATEGORIES = {
    love: { name: '感情', icon: '💕', color: '#ff6b9d' },
    career: { name: '事業', icon: '💼', color: '#4a90e2' },
    wealth: { name: '財富', icon: '💰', color: '#f5a623' },
    life: { name: '人生', icon: '🌟', color: '#7ed321' },
    general: { name: '綜合', icon: '🔮', color: '#9b59b6' }
};

// 導出數據
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RUNES_DATA, DIVINATION_TYPES, CATEGORIES };
}
