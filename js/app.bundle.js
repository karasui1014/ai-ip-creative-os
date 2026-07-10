'use strict';
/* ============================================================
 * core/models.js — エンティティ定義・ファクトリ・シードデータ
 * 依存: なし(最初に読み込まれる)
 * 新しいエンティティは COLLECTIONS / LABELS / factories に
 * 追加するだけで、聖書UI・履歴・バックアップが自動対応する。
 * ============================================================ */
const AIPOS = window.AIPOS = window.AIPOS || {};

AIPOS.APP_VERSION = '1.1.0';
AIPOS.SCHEMA_VERSION = 1;

AIPOS.uid = (prefix = 'e') =>
  prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);

AIPOS.now = () => new Date().toISOString();

AIPOS.COLLECTIONS = [
  'projects', 'series', 'episodes', 'pages',
  'characters', 'locations', 'items', 'lore', 'terms',
  'timeline', 'incidents', 'foreshadows', 'relationships',
  'suggestions', 'versions'
];

AIPOS.LABELS = {
  projects: '作品', series: 'シリーズ', episodes: 'エピソード', pages: 'ページ',
  characters: 'キャラクター', locations: '場所・建物', items: 'アイテム',
  lore: '世界設定', terms: '用語', timeline: '年表', incidents: '事件',
  foreshadows: '伏線', relationships: '人間関係',
  suggestions: 'AI提案', versions: 'バージョン'
};

/* 絵コンテ(storyboard)の14項目 — docs/04 参照 */
AIPOS.STORYBOARD_FIELDS = [
  { key: 'composition', label: '構図' },
  { key: 'layout',      label: '人物配置' },
  { key: 'background',  label: '背景' },
  { key: 'camera',      label: 'カメラ' },
  { key: 'lighting',    label: 'ライティング' },
  { key: 'colorMood',   label: '色味' },
  { key: 'eyeFlow',     label: '視線誘導' },
  { key: 'margin',      label: '余白' },
  { key: 'pageTurn',    label: 'ページ送り' },
  { key: 'emotion',     label: '感情' },
  { key: 'intent',      label: '演出意図' },
  { key: 'imageNote',   label: '画像生成メモ' },
  { key: 'videoNote',   label: '動画演出メモ' }
];

AIPOS.NARRATION_FIELDS = [
  { key: 'emotion',  label: '感情' },
  { key: 'speed',    label: '読む速度' },
  { key: 'pause',    label: '間(ま)' },
  { key: 'accent',   label: 'アクセント' },
  { key: 'se',       label: 'SE(効果音)' },
  { key: 'bgm',      label: 'BGM' },
  { key: 'acting',   label: '演技指示' },
  { key: 'subtitle', label: '字幕' }
];

AIPOS.factories = {
  projects: () => ({ name: '', description: '', status: 'active' }),

  series: () => ({
    projectId: '', name: '', catchcopy: '', theme: '', targetAudience: '',
    artStyle: '', aspect: '16:9', toneRules: '', worldRules: '',
    ngWords: '', notes: '',
    voice: { voiceURI: '', rate: 0.9, pitch: 1 }   // 読み聞かせプレビューの声設定
  }),

  episodes: () => ({
    seriesId: '', number: 1, title: '', status: 'draft',
    scriptRaw: '', pageIds: [],
    youtube: { title: '', description: '', tags: '', chapters: '', thumbnailCopy: '', publishAt: '', playlist: '' },
    audible: { note: '' },   // Phase 5 受け皿
    notes: ''
  }),

  pages: () => ({
    episodeId: '', number: 1, text: '', characterIds: [],
    storyboard: Object.fromEntries(AIPOS.STORYBOARD_FIELDS.map(f => [f.key, ''])),
    prompts: {},
    narration: Object.fromEntries(AIPOS.NARRATION_FIELDS.map(f => [f.key, ''])),
    video: { zoom: '', pan: '', fade: '', se: '', bgm: '', duration: '' }, // Phase 3 受け皿
    imageName: '', imageDataUrl: '',          // imageDataUrlは旧形式(後方互換用)
    imageKey: '', audioKey: '', audioName: '' // 画像・音声の実体はIndexedDB(AssetStore)
  }),

  characters: () => ({
    seriesId: '', name: '', ruby: '', role: '', age: '',
    appearance: '', clothing: '', hair: '', expressions: '',
    speech: '', personality: '', habits: '', belongings: '', colors: '',
    fixedPrompt: '', ngWords: '', growth: '', notes: ''
  }),

  locations: () => ({ seriesId: '', name: '', kind: '場所', description: '', mood: '', fixedPrompt: '' }),
  items:     () => ({ seriesId: '', name: '', owner: '', description: '', fixedPrompt: '' }),
  lore:      () => ({ seriesId: '', category: '世界設定', title: '', body: '' }),
  terms:     () => ({ seriesId: '', term: '', reading: '', meaning: '' }),
  timeline:  () => ({ seriesId: '', when: '', title: '', body: '' }),
  incidents: () => ({ seriesId: '', title: '', body: '', status: '未解決' }),

  foreshadows: () => ({
    seriesId: '', title: '', detail: '', status: '未回収',
    planted: '', resolved: '', related: '', idea: ''
  }),

  relationships: () => ({ seriesId: '', fromId: '', toId: '', label: '', notes: '' }),

  suggestions: () => ({
    seriesId: '', episodeId: '', agentId: '', title: '', body: '',
    payload: null, status: 'pending'
  }),

  versions: () => ({ entityType: '', entityId: '', label: '', source: 'user', snapshot: null })
};

/* 一覧表示用の代表タイトル */
AIPOS.titleOf = (entity) =>
  entity.name || entity.title || entity.term || entity.when || entity.label || '(無題)';

AIPOS.emptyDB = () => ({
  meta: { schemaVersion: AIPOS.SCHEMA_VERSION, appVersion: AIPOS.APP_VERSION, createdAt: AIPOS.now() },
  entities: Object.fromEntries(AIPOS.COLLECTIONS.map(c => [c, {}]))
});

/* 初回起動用サンプル(削除可能・使い方が分かる最小構成) */
AIPOS.seedDB = () => {
  const db = AIPOS.emptyDB();
  const put = (type, data) => {
    const e = { ...AIPOS.factories[type](), ...data, id: AIPOS.uid(type.slice(0, 2)), createdAt: AIPOS.now(), updatedAt: AIPOS.now() };
    db.entities[type][e.id] = e;
    return e;
  };
  const pj = put('projects', { name: 'サンプル絵本', description: '使い方がわかるサンプルです。慣れたら削除してOK!' });
  const sr = put('series', {
    projectId: pj.id, name: 'もりのともだち', catchcopy: 'ちいさな森の、おおきなやさしさ。',
    theme: '友情とおもいやり', targetAudience: '3〜6歳',
    artStyle: 'やわらかい水彩絵本風、パステルカラー、丸みのある可愛いキャラクター、温かい光',
    toneRules: 'ひらがな中心。一文は短く。擬音語を大切に。',
    worldRules: '動物たちは人間の言葉を話せる。森の外の世界は描かない。',
    ngWords: '暴力\n怖すぎる表現'
  });
  put('characters', {
    seriesId: sr.id, name: 'モモ', ruby: 'もも', role: '主人公', age: '5歳(こども)',
    appearance: '小さな茶色のこぐま。まんまるの目。', clothing: '赤いマフラー', hair: 'ふわふわの毛',
    expressions: 'にこにこ笑顔が基本。困ると眉が下がる。', speech: '「〜だよ!」「〜なの?」素直で元気',
    personality: '好奇心旺盛でやさしい', habits: '嬉しいと両手をあげる', belongings: 'どんぐりのポシェット',
    colors: '茶色・赤',
    fixedPrompt: 'a small brown bear cub, round eyes, red scarf, acorn pouch, cute picture book style'
  });
  const ep = put('episodes', { seriesId: sr.id, number: 1, title: 'モモとどんぐりのやくそく', status: 'draft',
    scriptRaw: 'もりのあさ。こぐまのモモは、めをさましました。\n「きょうは、どんぐりをあつめるひ!」\n---\nモモは、あかいマフラーをまいて、もりへでかけます。\nかぜが、そよそよ、ふいています。\n---\nおおきなきのしたに、どんぐりがいっぱい!\n「わあ!たからものみたい!」\nモモは、りょうてをあげてよろこびました。' });
  put('foreshadows', { seriesId: sr.id, title: 'どんぐりのポシェットの秘密', detail: 'おばあちゃんにもらった大切なもの(第3話で明かす予定)', status: '未回収', planted: '第1話', idea: '第3話でおばあちゃん登場時に回収' });
  return db;
};
'use strict';
/* ============================================================
 * core/storage.js — StorageProvider(保存先の抽象化)
 * Phase 2: IndexedDBProvider / Phase 6: CloudProvider を
 * このインターフェースで追加する(Store側は無変更)。
 * ============================================================ */
(function (AIPOS) {

  class StorageProvider {
    load()   { throw new Error('StorageProvider.load not implemented'); }
    save(db) { throw new Error('StorageProvider.save not implemented'); }
  }

  class LocalStorageProvider extends StorageProvider {
    constructor(key = 'aipos_db_v1') { super(); this.key = key; }
    load() {
      try {
        const raw = localStorage.getItem(this.key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        console.error('[AIPOS] 読み込み失敗:', e);
        return null;
      }
    }
    save(db) {
      localStorage.setItem(this.key, JSON.stringify(db)); // 容量超過は上位でcatch
    }
  }

  AIPOS.StorageProvider = StorageProvider;
  AIPOS.LocalStorageProvider = LocalStorageProvider;

  /* ------------------------------------------------------------
   * AssetStore — 画像・音声などの大きなファイル置き場(IndexedDB)
   * localStorageの容量制限(約5MB)を回避する。キーは 'img_<pageId>' 等。
   * ------------------------------------------------------------ */
  const ADB_NAME = 'aipos_assets_v1';
  const ADB_STORE = 'assets';

  AIPOS.assets = {
    _dbp: null,
    _open() {
      if (this._dbp) return this._dbp;
      this._dbp = new Promise((resolve) => {
        if (!window.indexedDB) { resolve(null); return; }
        const req = indexedDB.open(ADB_NAME, 1);
        req.onupgradeneeded = () => { req.result.createObjectStore(ADB_STORE); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => { console.warn('[AIPOS] IndexedDBを開けません'); resolve(null); };
      });
      return this._dbp;
    },
    async put(key, blob) {
      const db = await this._open();
      if (!db) throw new Error('この環境ではファイルを保存できません(プライベートモード?)');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(ADB_STORE, 'readwrite');
        tx.objectStore(ADB_STORE).put(blob, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error || new Error('保存に失敗しました'));
      });
    },
    async get(key) {
      if (!key) return null;
      const db = await this._open();
      if (!db) return null;
      return new Promise((resolve) => {
        const tx = db.transaction(ADB_STORE, 'readonly');
        const req = tx.objectStore(ADB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    },
    async del(key) {
      if (!key) return;
      const db = await this._open();
      if (!db) return;
      return new Promise((resolve) => {
        const tx = db.transaction(ADB_STORE, 'readwrite');
        tx.objectStore(ADB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * core/store.js — CRUD・カスケード削除・バージョン管理・変更イベント
 * すべての書き込みは source('user'|'ai') を持ち、履歴で追跡できる。
 * ============================================================ */
(function (AIPOS) {

  const VERSION_LIMIT = 200; // localStorage保護のための上限

  class Store {
    constructor(provider) {
      this.provider = provider;
      this.listeners = [];
      this._saveTimer = null;
      const loaded = provider.load();
      this.db = loaded || AIPOS.seedDB();
      if (!loaded) this.persist();
    }

    /* ---- イベント ---- */
    on(fn) { this.listeners.push(fn); }
    emit(info = {}) { this.listeners.forEach(fn => { try { fn(info); } catch (e) { console.error(e); } }); }

    /* ---- 永続化(debounce + 容量ガード) ---- */
    persist() {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => {
        try {
          this.provider.save(this.db);
        } catch (e) {
          console.error('[AIPOS] 保存失敗:', e);
          if (window.AIPOS_UI && AIPOS.ui) {
            AIPOS.ui.toast('⚠️ 保存に失敗しました。容量不足の可能性があります。設定からバックアップを書き出してください。', 'error');
          }
        }
      }, 150);
    }

    /* ---- CRUD ---- */
    col(type) {
      if (!this.db.entities[type]) throw new Error('unknown entity type: ' + type);
      return this.db.entities[type];
    }

    list(type, filterFn) {
      let arr = Object.values(this.col(type));
      if (filterFn) arr = arr.filter(filterFn);
      return arr.sort((a, b) =>
        (a.number ?? Infinity) - (b.number ?? Infinity) ||
        String(a.createdAt).localeCompare(String(b.createdAt)));
    }

    get(type, id) { return this.col(type)[id] || null; }

    add(type, data = {}, source = 'user') {
      const e = {
        ...AIPOS.factories[type](), ...data,
        id: AIPOS.uid(type.slice(0, 2)),
        createdAt: AIPOS.now(), updatedAt: AIPOS.now()
      };
      this.col(type)[e.id] = e;
      this.persist();
      this.emit({ op: 'add', type, id: e.id, source });
      return e;
    }

    update(type, id, patch, { source = 'user', version = false, label = '' } = {}) {
      const cur = this.get(type, id);
      if (!cur) return null;
      if (version) this.snapshot(type, id, source, label);
      const merged = { ...cur, ...patch, updatedAt: AIPOS.now() };
      this.col(type)[id] = merged;
      this.persist();
      this.emit({ op: 'update', type, id, source });
      return merged;
    }

    remove(type, id) {
      const e = this.get(type, id);
      if (!e) return;
      /* カスケード削除(docs/04 参照) */
      if (type === 'projects') {
        this.list('series', s => s.projectId === id).forEach(s => this.remove('series', s.id));
      }
      if (type === 'series') {
        ['episodes', 'characters', 'locations', 'items', 'lore', 'terms',
         'timeline', 'incidents', 'foreshadows', 'relationships', 'suggestions']
          .forEach(t => this.list(t, x => x.seriesId === id).forEach(x => this.remove(t, x.id)));
      }
      if (type === 'episodes') {
        this.list('pages', p => p.episodeId === id).forEach(p => {
          this._delPageAssets(p);
          delete this.col('pages')[p.id];
        });
        this.list('suggestions', s => s.episodeId === id).forEach(s => delete this.col('suggestions')[s.id]);
      }
      if (type === 'pages') this._delPageAssets(e);
      delete this.col(type)[id];
      this.persist();
      this.emit({ op: 'remove', type, id });
    }

    /* IndexedDB上の画像・音声を掃除(失敗しても本体削除は続行) */
    _delPageAssets(page) {
      if (!page || !AIPOS.assets) return;
      if (page.imageKey) AIPOS.assets.del(page.imageKey);
      if (page.audioKey) AIPOS.assets.del(page.audioKey);
    }

    /* ---- バージョン管理 ---- */
    snapshot(type, id, source = 'user', label = '') {
      const cur = this.get(type, id);
      if (!cur) return;
      const v = {
        ...AIPOS.factories.versions(),
        entityType: type, entityId: id, source,
        label: label || (AIPOS.LABELS[type] + '「' + AIPOS.titleOf(cur) + '」の変更前'),
        snapshot: JSON.parse(JSON.stringify(cur)),
        id: AIPOS.uid('ve'), createdAt: AIPOS.now(), updatedAt: AIPOS.now()
      };
      this.col('versions')[v.id] = v;
      /* 上限を超えたら古い順に削除 */
      const all = this.list('versions').sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      while (all.length > VERSION_LIMIT) {
        const oldest = all.shift();
        delete this.col('versions')[oldest.id];
      }
      this.persist();
    }

    restore(versionId) {
      const v = this.get('versions', versionId);
      if (!v || !v.snapshot) return false;
      /* 復元前の現在状態も保存(復元のやり直しができる) */
      this.snapshot(v.entityType, v.entityId, 'user', '復元前の状態');
      this.col(v.entityType)[v.entityId] = JSON.parse(JSON.stringify(v.snapshot));
      this.persist();
      this.emit({ op: 'restore', type: v.entityType, id: v.entityId });
      return true;
    }

    /* ---- バックアップ ---- */
    exportJSON() { return JSON.stringify(this.db, null, 2); }

    importJSON(text) {
      const parsed = JSON.parse(text);
      if (!parsed.meta || !parsed.entities) throw new Error('バックアップ形式が正しくありません');
      /* 将来スキーマが上がったらここでマイグレーション */
      AIPOS.COLLECTIONS.forEach(c => { parsed.entities[c] = parsed.entities[c] || {}; });
      this.db = parsed;
      this.persist();
      this.emit({ op: 'import' });
    }
  }

  AIPOS.Store = Store;

})(window.AIPOS);
'use strict';
/* ============================================================
 * ai/providers.js — 画像AIプロンプトProvider(プラグイン)
 * 新しい画像AIへの対応 = この配列に push するだけ。
 * 将来 generate(parts, ctx, apiKey) を追加すればAPI直結になる。
 * ============================================================ */
(function (AIPOS) {

  /* ページ+聖書から共通素材(parts)を組み立てる */
  AIPOS.buildPromptParts = (store, page) => {
    const episode = store.get('episodes', page.episodeId) || {};
    const series = store.get('series', episode.seriesId) || {};
    const chars = (page.characterIds || [])
      .map(id => store.get('characters', id)).filter(Boolean);
    const sb = page.storyboard || {};
    return {
      style: series.artStyle || 'warm picture book illustration',
      aspect: series.aspect || '16:9',
      characters: chars.map(c =>
        c.fixedPrompt ||
        [c.name, c.appearance, c.clothing, c.hair, c.colors].filter(Boolean).join(', ')),
      scene: [sb.background, sb.layout].filter(Boolean).join(' / '),
      camera: sb.camera, lighting: sb.lighting, colorMood: sb.colorMood,
      emotion: sb.emotion, composition: sb.composition,
      notes: sb.imageNote,
      text: page.text || '',
      ctx: { series, episode, page }
    };
  };

  const join = (arr, sep = ', ') => arr.filter(Boolean).join(sep);

  AIPOS.PromptProviders = [
    {
      id: 'chatgpt', label: 'ChatGPT Image', hint: 'ChatGPTに貼り付けて画像生成',
      build(p) {
        return [
          '以下の絵本の1ページのイラストを生成してください。',
          '',
          '【画風】' + p.style,
          '【画像比率】' + p.aspect,
          p.characters.length ? '【登場キャラクター(必ずこの設定を厳守)】\n' + p.characters.map(c => '- ' + c).join('\n') : '',
          p.scene ? '【シーン・背景】' + p.scene : '',
          p.composition ? '【構図】' + p.composition : '',
          p.camera ? '【カメラ】' + p.camera : '',
          p.lighting ? '【光】' + p.lighting : '',
          p.colorMood ? '【色味】' + p.colorMood : '',
          p.emotion ? '【感情・雰囲気】' + p.emotion : '',
          p.notes ? '【補足】' + p.notes : '',
          '',
          '【このページの本文(参考)】\n' + p.text,
          '',
          '※文字はイラストに入れないでください。'
        ].filter(s => s !== '').join('\n');
      }
    },
    {
      id: 'gemini', label: 'Gemini', hint: 'Gemini(Imagen)に貼り付け',
      build(p) {
        return [
          'Create a picture book illustration.',
          'Style: ' + p.style,
          'Aspect ratio: ' + p.aspect,
          p.characters.length ? 'Characters (keep exactly consistent): ' + join(p.characters, ' | ') : '',
          p.scene ? 'Scene: ' + p.scene : '',
          join([p.composition && 'Composition: ' + p.composition,
                p.camera && 'Camera: ' + p.camera,
                p.lighting && 'Lighting: ' + p.lighting,
                p.colorMood && 'Color mood: ' + p.colorMood,
                p.emotion && 'Emotion: ' + p.emotion], '. '),
          p.notes ? 'Notes: ' + p.notes : '',
          'No text or letters in the image.',
          '(シーン参考: ' + p.text.replace(/\n/g, ' ').slice(0, 120) + ')'
        ].filter(Boolean).join('\n');
      }
    },
    {
      id: 'midjourney', label: 'Midjourney', hint: 'Discord / midjourney.com に貼り付け',
      build(p) {
        const ar = (p.aspect || '16:9').replace(/\s/g, '');
        return join([
          join(p.characters, ', '),
          p.scene, p.composition, p.camera, p.lighting, p.colorMood, p.emotion,
          p.style, p.notes,
          'children\'s picture book illustration, no text'
        ]) + ' --ar ' + ar + ' --v 7';
      }
    },
    {
      id: 'flux', label: 'Flux', hint: 'Flux系サービスに貼り付け',
      build(p) {
        return join([
          'A children\'s picture book illustration in the style of ' + p.style + '.',
          p.characters.length ? 'Featuring: ' + join(p.characters, '; ') + '.' : '',
          p.scene ? 'Scene: ' + p.scene + '.' : '',
          join([p.composition, p.camera, p.lighting, p.colorMood, p.emotion], ', ') + '.',
          p.notes ? p.notes + '.' : '',
          'No text in the image.'
        ], ' ');
      }
    },
    {
      id: 'sd', label: 'Stable Diffusion', hint: 'WebUI等のプロンプト欄に貼り付け',
      build(p) {
        const pos = join([
          'masterpiece, best quality, picture book illustration',
          p.style, join(p.characters), p.scene,
          p.composition, p.camera, p.lighting, p.colorMood, p.emotion, p.notes
        ]);
        return pos + '\n\nNegative prompt: text, watermark, signature, lowres, bad anatomy, extra limbs, scary, realistic photo';
      }
    },
    {
      id: 'comfyui', label: 'ComfyUI', hint: 'CLIPTextEncodeノードに貼り付け(JSON)',
      build(p) {
        return JSON.stringify({
          positive: join([
            'picture book illustration', p.style, join(p.characters), p.scene,
            p.composition, p.camera, p.lighting, p.colorMood, p.emotion, p.notes
          ]),
          negative: 'text, watermark, lowres, bad anatomy, extra limbs, scary, photo',
          aspect: p.aspect
        }, null, 2);
      }
    }
  ];

  AIPOS.getProvider = id => AIPOS.PromptProviders.find(pp => pp.id === id) || AIPOS.PromptProviders[0];

})(window.AIPOS);
'use strict';
/* ============================================================
 * ai/agents.js — 19 AI Agent の定義と実装
 * status: ready   = ローカル完結で動く
 *         assist  = AI依頼プロンプト生成+回答取り込み(コピペ連携)
 *         planned = 将来Phase(定義のみ。実装時にrun等を追加)
 * すべてのAgentは制作前にシリーズ聖書を参照する。
 * ============================================================ */
(function (AIPOS) {

  /* ---------- 共通: シリーズ聖書をプロンプト用テキスト化 ---------- */
  AIPOS.bibleContext = (store, seriesId) => {
    const s = store.get('series', seriesId) || {};
    const lines = ['【シリーズ聖書】'];
    lines.push(`シリーズ名: ${s.name || '-'} / テーマ: ${s.theme || '-'} / 読者ターゲット: ${s.targetAudience || '-'}`);
    if (s.artStyle) lines.push('画風: ' + s.artStyle);
    if (s.toneRules) lines.push('口調ルール: ' + s.toneRules);
    if (s.worldRules) lines.push('世界のルール: ' + s.worldRules);
    if (s.ngWords) lines.push('NG設定: ' + s.ngWords.split('\n').filter(Boolean).join('、'));
    const chars = store.list('characters', c => c.seriesId === seriesId);
    if (chars.length) {
      lines.push('◆キャラクター:');
      chars.forEach(c => lines.push(
        `- ${c.name}(${c.role || '役割未設定'}): 外見=${c.appearance || '-'} / 服装=${c.clothing || '-'} / 口調=${c.speech || '-'} / 性格=${c.personality || '-'}`));
    }
    const locs = store.list('locations', l => l.seriesId === seriesId);
    if (locs.length) {
      lines.push('◆場所: ' + locs.map(l => `${l.name}(${l.description || ''})`).join(' / '));
    }
    const fs = store.list('foreshadows', f => f.seriesId === seriesId && f.status === '未回収');
    if (fs.length) lines.push('◆未回収の伏線: ' + fs.map(f => f.title).join('、'));
    return lines.join('\n');
  };

  /* ---------- 共通: AI回答からJSONを取り出す(```json対応) ---------- */
  AIPOS.parseAIJson = (text) => {
    let t = String(text || '').trim();
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) t = fence[1].trim();
    const start = t.search(/[\[{]/);
    if (start > 0) t = t.slice(start);
    return JSON.parse(t);
  };

  /* ---------- Agent Registry ---------- */
  const registry = [];
  AIPOS.AgentRegistry = {
    register(agent) { registry.push(agent); return agent; },
    get(id) { return registry.find(a => a.id === id) || null; },
    all() { return registry.slice(); }
  };
  const reg = a => AIPOS.AgentRegistry.register(a);

  /* ============ 1. Script Analyzer(ready) ============ */
  reg({
    id: 'scriptAnalyzer', label: 'Script Analyzer', jp: '台本解析',
    role: '台本のページ分割・登場キャラ検出・文章量チェック', status: 'ready', phase: 1,
    /* 分割ルール: "---"行 > 「ページn」見出し > 空行2つ */
    splitScript(text) {
      const t = String(text || '').replace(/\r\n/g, '\n').trim();
      if (!t) return [];
      let blocks;
      if (/^-{3,}\s*$/m.test(t)) {
        blocks = t.split(/^-{3,}\s*$/m);
      } else if (/^(?:\[?ページ?\s*\d+\]?|P\d+)[::.\s]/m.test(t)) {
        blocks = t.split(/^(?:\[?ページ?\s*\d+\]?|P\d+)[::.\s]*/m);
      } else {
        blocks = t.split(/\n\s*\n/);
      }
      return blocks.map(b => b.trim()).filter(Boolean);
    },
    run(store, episode) {
      const texts = this.splitScript(episode.scriptRaw);
      if (!texts.length) return { ok: false, message: '台本が空です' };
      /* 既存ページを置き換え(実行前にバージョン保存) */
      store.snapshot('episodes', episode.id, 'user', 'ページ分割の実行前');
      store.list('pages', p => p.episodeId === episode.id)
        .forEach(p => delete store.col('pages')[p.id]);
      const detect = AIPOS.AgentRegistry.get('characterManager');
      const pageIds = texts.map((text, i) => {
        const page = store.add('pages', {
          episodeId: episode.id, number: i + 1, text,
          characterIds: detect.detectCharacters(store, episode.seriesId, text)
        }, 'user');
        return page.id;
      });
      store.update('episodes', episode.id, { pageIds, status: 'making' });
      return { ok: true, message: texts.length + 'ページに分割しました' };
    }
  });

  /* ============ 2. Story Planner(assist) ============ */
  reg({
    id: 'storyPlanner', label: 'Story Planner', jp: '物語構成',
    role: '物語構成・シリーズ展開の提案', status: 'assist', phase: 1,
    buildPrompt(store, episode) {
      return [
        'あなたは絵本の構成作家です。以下のシリーズ聖書と台本を読み、物語構成(起承転結・感情の起伏・緊張と緩和)の改善提案をしてください。',
        '作者の意図を変更せず、提案のみ行ってください。',
        '', AIPOS.bibleContext(store, episode.seriesId), '',
        '【台本】', episode.scriptRaw || '(未入力)'
      ].join('\n');
    }
  });

  /* ============ 3. Series Bible Manager(assist) ============ */
  reg({
    id: 'seriesBibleManager', label: 'Series Bible Manager', jp: '聖書管理',
    role: '聖書照合・新設定候補の提案(ユーザー承認後に登録)', status: 'assist', phase: 1,
    buildPrompt(store, episode) {
      return [
        'あなたはシリーズ設定管理者です。以下の台本から、シリーズ聖書にまだ登録されていない新しい設定(人物・場所・アイテム・用語・伏線)を抽出してください。',
        '', AIPOS.bibleContext(store, episode.seriesId), '',
        '【台本】', episode.scriptRaw || '',
        '',
        '出力形式(JSONのみ・説明文なし):',
        '```json',
        '[{"type":"characters|locations|items|terms|foreshadows","name":"名称","detail":"説明"}]',
        '```'
      ].join('\n');
    },
    importResult(store, episode, text) {
      const arr = AIPOS.parseAIJson(text);
      if (!Array.isArray(arr)) throw new Error('JSON配列ではありません');
      let n = 0;
      arr.forEach(x => {
        store.add('suggestions', {
          seriesId: episode.seriesId, episodeId: episode.id, agentId: this.id,
          title: `新しい${AIPOS.LABELS[x.type] || '設定'}候補: ${x.name}`,
          body: x.detail || '',
          payload: { kind: 'bible-entry', type: x.type, name: x.name, detail: x.detail }
        }, 'ai');
        n++;
      });
      return { ok: true, message: n + '件の設定候補を提案キューに登録しました' };
    }
  });

  /* ============ 4. Character Manager(ready) ============ */
  reg({
    id: 'characterManager', label: 'Character Manager', jp: 'キャラクター管理',
    role: 'キャラ辞書管理・登場キャラ検出・一貫性チェック', status: 'ready', phase: 1,
    detectCharacters(store, seriesId, text) {
      const t = String(text || '');
      return store.list('characters', c => c.seriesId === seriesId)
        .filter(c => c.name && (t.includes(c.name) || (c.ruby && t.includes(c.ruby))))
        .map(c => c.id);
    }
  });

  /* ============ 5〜7. World / Timeline / Relationship ============ */
  reg({ id: 'worldManager', label: 'World Manager', jp: '世界観管理',
    role: '世界観の一貫性維持(場所・季節・天候・文化・歴史)', status: 'planned', phase: 2 });
  reg({ id: 'timelineManager', label: 'Timeline Manager', jp: '年表管理',
    role: '時間軸の整合チェック', status: 'planned', phase: 2 });
  reg({ id: 'relationshipManager', label: 'Relationship Manager', jp: '関係管理',
    role: '人間関係グラフの管理', status: 'ready', phase: 1 });

  /* ============ 8. Storyboard Director(assist)= AIディレクター ============ */
  reg({
    id: 'storyboardDirector', label: 'Storyboard Director', jp: 'AIディレクター(絵コンテ)',
    role: '構図・視線誘導・ページ送り・感情演出の絵コンテ提案', status: 'assist', phase: 1,
    buildPrompt(store, episode) {
      const pages = store.list('pages', p => p.episodeId === episode.id);
      const keys = AIPOS.STORYBOARD_FIELDS.map(f => `"${f.key}":"${f.label}"`).join(',');
      return [
        'あなたは絵本の編集者兼演出家(AIディレクター)です。以下のシリーズ聖書と各ページ本文を読み、絵コンテ案を作ってください。',
        '重視する観点: ページ分割/見開き演出/読者の視線誘導/ページ送り/文章量/感情の起伏/緊張と緩和/イラスト映え/動画映え/読み聞かせやすさ。',
        '改善提案のみ行い、本文(作者の文章)は変更しないでください。',
        '', AIPOS.bibleContext(store, episode.seriesId), '',
        '【ページ本文】',
        ...pages.map(p => `ページ${p.number}: ${p.text}`),
        '',
        '出力形式: 以下のJSON配列のみを出力してください(説明文なし)。各項目は日本語で簡潔に。',
        '```json',
        `[{"page":1,${AIPOS.STORYBOARD_FIELDS.map(f => `"${f.key}":"..."`).join(',')}}]`,
        '```',
        `(キーの意味: {${keys}})`
      ].join('\n');
    },
    importResult(store, episode, text) {
      const arr = AIPOS.parseAIJson(text);
      if (!Array.isArray(arr)) throw new Error('JSON配列ではありません');
      store.add('suggestions', {
        seriesId: episode.seriesId, episodeId: episode.id, agentId: this.id,
        title: `絵コンテ案(${arr.length}ページ分)`,
        body: arr.map(x => `P${x.page}: ${x.composition || x.intent || ''}`).join(' / ').slice(0, 200),
        payload: { kind: 'storyboard', pages: arr }
      }, 'ai');
      return { ok: true, message: '絵コンテ案を提案キューに登録しました。「レビュー」画面で採用してください。' };
    }
  });

  /* ============ 9. Illustration Director(planned) ============ */
  reg({ id: 'illustrationDirector', label: 'Illustration Director', jp: 'イラスト演出',
    role: 'イラスト映え・見開きインパクトの演出提案', status: 'planned', phase: 2 });

  /* ============ 10. Prompt Generator(ready) ============ */
  reg({
    id: 'promptGenerator', label: 'Prompt Generator', jp: 'プロンプト生成',
    role: '画像AI別プロンプト生成(Provider方式・6種対応)', status: 'ready', phase: 1,
    run(store, episode, { providerId } = {}) {
      const pages = store.list('pages', p => p.episodeId === episode.id);
      if (!pages.length) return { ok: false, message: '先にページ分割をしてください' };
      const providers = providerId ? [AIPOS.getProvider(providerId)] : AIPOS.PromptProviders;
      pages.forEach(page => {
        const parts = AIPOS.buildPromptParts(store, page);
        const prompts = { ...page.prompts };
        providers.forEach(pp => { prompts[pp.id] = pp.build(parts); });
        store.update('pages', page.id, { prompts });
      });
      return { ok: true, message: pages.length + 'ページ分のプロンプトを生成しました' };
    }
  });

  /* ============ 11. Image Generator(planned/Phase4 API直結) ============ */
  reg({ id: 'imageGenerator', label: 'Image Generator', jp: '画像生成',
    role: '画像生成APIの直接実行(Phase 4)', status: 'planned', phase: 4 });

  /* ============ 12. Narration Director(ready + assist) ============ */
  reg({
    id: 'narrationDirector', label: 'Narration Director', jp: 'ナレーション演出',
    role: 'DomoAI向け読み聞かせ指示(感情・速度・間・SE・BGM・字幕)', status: 'ready', phase: 1,
    run(store, episode) {
      const pages = store.list('pages', p => p.episodeId === episode.id);
      if (!pages.length) return { ok: false, message: '先にページ分割をしてください' };
      pages.forEach(page => {
        const n = { ...page.narration };
        if (!n.subtitle) n.subtitle = page.text;
        if (!n.speed) n.speed = 'ゆっくり(絵本の読み聞かせ)';
        if (!n.emotion) n.emotion = page.storyboard.emotion || 'やさしく穏やかに';
        store.update('pages', page.id, { narration: n });
      });
      return { ok: true, message: 'ナレーション初期指示を生成しました(各ページで調整できます)' };
    },
    buildPrompt(store, episode) {
      const pages = store.list('pages', p => p.episodeId === episode.id);
      return [
        'あなたは読み聞かせの演出家です。以下の絵本の各ページについて、ナレーション演出(感情・読む速度・間・アクセント・SE・BGM・演技指示)を提案してください。',
        '', AIPOS.bibleContext(store, episode.seriesId), '',
        ...pages.map(p => `ページ${p.number}: ${p.text}`),
        '',
        '出力形式(JSONのみ):',
        '```json',
        `[{"page":1,${AIPOS.NARRATION_FIELDS.map(f => `"${f.key}":"..."`).join(',')}}]`,
        '```'
      ].join('\n');
    },
    importResult(store, episode, text) {
      const arr = AIPOS.parseAIJson(text);
      store.add('suggestions', {
        seriesId: episode.seriesId, episodeId: episode.id, agentId: this.id,
        title: `ナレーション演出案(${arr.length}ページ分)`,
        body: arr.map(x => `P${x.page}: ${x.emotion || ''}`).join(' / ').slice(0, 200),
        payload: { kind: 'narration', pages: arr }
      }, 'ai');
      return { ok: true, message: 'ナレーション案を提案キューに登録しました' };
    }
  });

  /* ============ 13〜15. Music / Video / Thumbnail(planned) ============ */
  reg({ id: 'musicPlanner', label: 'Music Planner', jp: '音楽計画',
    role: 'BGM・SE計画(Suno連携想定)', status: 'planned', phase: 3 });
  reg({ id: 'videoDirector', label: 'Video Director', jp: '動画演出',
    role: 'ページ単位のズーム/パン/フェード/SE/BGM管理', status: 'planned', phase: 3 });
  reg({ id: 'thumbnailDirector', label: 'Thumbnail Director', jp: 'サムネイル演出',
    role: 'サムネイル構図・コピー提案', status: 'planned', phase: 3 });

  /* ============ 16. SEO Manager(ready) ============ */
  reg({
    id: 'seoManager', label: 'SEO Manager', jp: 'SEO管理',
    role: 'YouTubeタイトル・概要欄・タグ・チャプターの生成', status: 'ready', phase: 1,
    run(store, episode) {
      const series = store.get('series', episode.seriesId) || {};
      const pages = store.list('pages', p => p.episodeId === episode.id);
      const chars = store.list('characters', c => c.seriesId === episode.seriesId);
      const yt = { ...episode.youtube };
      if (!yt.title) yt.title = `【絵本 読み聞かせ】${episode.title}|${series.name} 第${episode.number}話`;
      if (!yt.description) yt.description = [
        `${series.catchcopy || ''}`,
        '',
        `「${series.name}」第${episode.number}話「${episode.title}」の読み聞かせ絵本です。`,
        `対象年齢: ${series.targetAudience || 'こども〜おとな'}`,
        '',
        'このチャンネルでは、オリジナル絵本の読み聞かせ動画をお届けしています。',
        'チャンネル登録・高評価で応援していただけると嬉しいです!',
        '',
        `#絵本 #読み聞かせ #${(series.name || '').replace(/\s/g, '')}`
      ].join('\n');
      if (!yt.tags) yt.tags = ['絵本', '読み聞かせ', '寝かしつけ', 'こども',
        series.name, episode.title, ...chars.map(c => c.name)].filter(Boolean).join(', ');
      if (!yt.chapters) yt.chapters = pages.map(p =>
        `0:00 ページ${p.number}`).join('\n') + '\n(動画完成後にタイムスタンプを更新してください)';
      if (!yt.thumbnailCopy) yt.thumbnailCopy = `${episode.title}|${series.catchcopy || series.name}`;
      store.update('episodes', episode.id, { youtube: yt });
      return { ok: true, message: 'YouTube素材を生成しました(⑥公開素材で編集できます)' };
    }
  });

  /* ============ 17. YouTube Producer(planned/API) ============ */
  reg({ id: 'youtubeProducer', label: 'YouTube Producer', jp: 'YouTube公開',
    role: 'YouTube Data APIでの公開予約・再生リスト管理', status: 'planned', phase: 3 });

  /* ============ 18. Quality Reviewer(ready + assist)= AI編集長 ============ */
  reg({
    id: 'qualityReviewer', label: 'Quality Reviewer', jp: 'AI編集長',
    role: '完成前レビュー(誤字・キャラ崩壊・矛盾・安全性など12項目)', status: 'ready', phase: 1,
    /* ローカル検査: 即時・無料でできる範囲 */
    runLocal(store, episode) {
      const series = store.get('series', episode.seriesId) || {};
      const pages = store.list('pages', p => p.episodeId === episode.id);
      const chars = store.list('characters', c => c.seriesId === episode.seriesId);
      const findings = [];
      const ngList = [
        ...(series.ngWords || '').split('\n'),
        ...chars.flatMap(c => (c.ngWords || '').split('\n'))
      ].map(w => w.trim()).filter(Boolean);

      if (!pages.length) findings.push({ level: 'info', where: '全体', msg: 'まだページ分割していません。動画プロンプトを作るときに自動で分割されます。' });

      const isSmallKids = /[0-6]\s*[〜~-]?\s*[0-9]?\s*歳|幼児|未就学/.test(series.targetAudience || '');
      pages.forEach(p => {
        ngList.forEach(w => {
          if (p.text.includes(w)) findings.push({ level: 'error', where: `ページ${p.number}`, msg: `NG設定「${w}」が本文に含まれています` });
        });
        const len = p.text.replace(/\s/g, '').length;
        if (isSmallKids && len > 120) findings.push({ level: 'warn', where: `ページ${p.number}`, msg: `文章量が多め(${len}字)。対象年齢${series.targetAudience}には1ページ100字前後がおすすめ` });
        if (len === 0) findings.push({ level: 'warn', where: `ページ${p.number}`, msg: '本文が空です' });
      });

      store.list('foreshadows', f => f.seriesId === episode.seriesId && f.status === '未回収')
        .forEach(f => findings.push({ level: 'info', where: '伏線', msg: `未回収の伏線「${f.title}」があります(回収候補: ${f.idea || '未定'})` }));

      if (!series.artStyle) findings.push({ level: 'info', where: '設定', msg: '画風(絵のタッチ)が未設定です。設定しておくと画像プロンプトが安定します' });
      return findings;
    },
    buildPrompt(store, episode) {
      const pages = store.list('pages', p => p.episodeId === episode.id);
      return [
        'あなたは絵本のAI編集長です。完成前レビューとして、以下の観点で本文と絵コンテをチェックしてください:',
        '誤字脱字/キャラ崩壊/世界観矛盾/時間軸矛盾/口調崩壊/画像生成困難/動画化困難/テンポ/対象年齢適合/安全性/品質評価/改善提案。',
        '作者の意図は尊重し、指摘と提案のみ行ってください。',
        '', AIPOS.bibleContext(store, episode.seriesId), '',
        '【本文】',
        ...pages.map(p => `ページ${p.number}: ${p.text}`),
        '',
        '出力形式(JSONのみ):',
        '```json',
        '[{"page":1,"type":"誤字脱字|キャラ崩壊|世界観矛盾|時間軸矛盾|口調崩壊|画像生成困難|動画化困難|テンポ|対象年齢|安全性|品質|提案","severity":"高|中|低","message":"指摘内容","suggestion":"改善案"}]',
        '```'
      ].join('\n');
    },
    importResult(store, episode, text) {
      const arr = AIPOS.parseAIJson(text);
      if (!Array.isArray(arr)) throw new Error('JSON配列ではありません');
      arr.forEach(x => {
        store.add('suggestions', {
          seriesId: episode.seriesId, episodeId: episode.id, agentId: this.id,
          title: `[${x.type || 'レビュー'}] ${x.page ? 'ページ' + x.page : '全体'}(重要度: ${x.severity || '-'})`,
          body: (x.message || '') + (x.suggestion ? '\n💡 改善案: ' + x.suggestion : ''),
          payload: null
        }, 'ai');
      });
      return { ok: true, message: arr.length + '件のレビュー指摘を取り込みました' };
    }
  });

  /* ============ 絵本作家・脚本家コーチ(assist)= シンプル画面の改善提案 ============ */
  reg({
    id: 'storyWriterCoach', label: 'Story Writer Coach', jp: '絵本作家・脚本家コーチ',
    role: '絵本作家・脚本家の視点での改善提案(構成・テンポ・感情・読み聞かせやすさ)', status: 'assist', phase: 1,
    /* 台本(scriptRaw)に直接効く。ページ分割前でも依頼できる */
    buildPrompt(store, episode) {
      const series = store.get('series', episode.seriesId) || {};
      const context = [series.name && `シリーズ名: ${series.name}`,
        series.targetAudience && `対象読者: ${series.targetAudience}`,
        series.theme && `テーマ: ${series.theme}`,
        series.toneRules && `口調ルール: ${series.toneRules}`].filter(Boolean).join(' / ');
      return [
        'あなたはベテランの絵本作家であり脚本家です。以下の台本を読み、プロの視点で改善提案をしてください。',
        '重視する観点: 物語の構成(起承転結)/ページ割りのリズム/読者の感情の起伏/緊張と緩和/読み聞かせやすさ/セリフや描写の自然さ/矛盾や違和感/対象読者への適合。',
        '良い点も具体的に挙げてください。直すとよい点は理由と具体的な改善案をセットで書いてください。作者の作風は尊重し、書き換えは提案に留めてください。',
        context ? '【作品情報】' + context : '',
        '',
        '【台本】',
        episode.scriptRaw || '(未入力)',
        '',
        '出力形式(JSONのみ・説明文なし):',
        '```json',
        '[{"type":"良い点|構成|テンポ|感情|読み聞かせ|セリフ|矛盾|対象読者|その他","message":"具体的な指摘","suggestion":"改善案(あれば)"}]',
        '```'
      ].filter(s => s !== '').join('\n');
    },
    importResult(store, episode, text) {
      const arr = AIPOS.parseAIJson(text);
      if (!Array.isArray(arr)) throw new Error('JSON配列ではありません');
      arr.forEach(x => {
        store.add('suggestions', {
          seriesId: episode.seriesId, episodeId: episode.id, agentId: this.id,
          title: `[${x.type || 'アドバイス'}]`,
          body: (x.message || '') + (x.suggestion ? '\n💡 改善案: ' + x.suggestion : ''),
          payload: null
        }, 'ai');
      });
      return { ok: true, message: arr.length + '件のアドバイスを取り込みました' };
    }
  });

  /* ============ 19. Export Manager(ready・features/export.js委譲) ============ */
  reg({ id: 'exportManager', label: 'Export Manager', jp: 'エクスポート',
    role: 'Markdown/HTML/CSV/JSON書き出し(EPUB/PDF/KindleはPhase 2以降)', status: 'ready', phase: 1 });

  /* ---------- AI提案の承認フロー(docs/06) ---------- */
  AIPOS.adoptSuggestion = (store, id) => {
    const sg = store.get('suggestions', id);
    if (!sg) return { ok: false, message: '提案が見つかりません' };
    const pl = sg.payload;
    if (pl && pl.kind === 'storyboard') {
      const pages = store.list('pages', p => p.episodeId === sg.episodeId);
      pl.pages.forEach(x => {
        const page = pages.find(p => p.number === Number(x.page));
        if (!page) return;
        const sb = { ...page.storyboard };
        AIPOS.STORYBOARD_FIELDS.forEach(f => { if (x[f.key]) sb[f.key] = String(x[f.key]); });
        store.update('pages', page.id, { storyboard: sb }, { source: 'ai', version: true, label: 'AI絵コンテ案の採用前' });
      });
    } else if (pl && pl.kind === 'narration') {
      const pages = store.list('pages', p => p.episodeId === sg.episodeId);
      pl.pages.forEach(x => {
        const page = pages.find(p => p.number === Number(x.page));
        if (!page) return;
        const n = { ...page.narration };
        AIPOS.NARRATION_FIELDS.forEach(f => { if (x[f.key]) n[f.key] = String(x[f.key]); });
        store.update('pages', page.id, { narration: n }, { source: 'ai', version: true, label: 'AIナレーション案の採用前' });
      });
    } else if (pl && pl.kind === 'bible-entry') {
      const type = AIPOS.factories[pl.type] ? pl.type : 'lore';
      const data = { seriesId: sg.seriesId };
      if (type === 'terms') { data.term = pl.name; data.meaning = pl.detail; }
      else if (type === 'foreshadows') { data.title = pl.name; data.detail = pl.detail; }
      else if (type === 'lore') { data.title = pl.name; data.body = pl.detail; }
      else { data.name = pl.name; data.description = pl.detail; data.appearance = pl.detail; }
      store.add(type, data, 'ai');
    }
    store.update('suggestions', id, { status: 'adopted' });
    return { ok: true, message: '提案を採用しました' + (pl ? '(作品データに反映済み)' : '') };
  };
  AIPOS.rejectSuggestion = (store, id) => store.update('suggestions', id, { status: 'rejected' });
  AIPOS.holdSuggestion   = (store, id) => store.update('suggestions', id, { status: 'held' });

})(window.AIPOS);
'use strict';
/* ============================================================
 * ai/orchestrator.js — AI制作オーケストレーター
 * 「制作開始」一つで ready 工程を順に実行し、assist 工程は
 * 「あなたの出番」としてマークする。
 * 進捗はデータから動的に導出する(状態の二重管理をしない)。
 * ============================================================ */
(function (AIPOS) {

  /* 制作パイプライン(docs/07 §5) */
  AIPOS.PIPELINE = [
    { id: 'analyze',    label: '台本解析',       agent: 'scriptAnalyzer',     step: 1 },
    { id: 'pages',      label: 'ページ確認',     agent: 'characterManager',   step: 2 },
    { id: 'storyboard', label: '絵コンテ',       agent: 'storyboardDirector', step: 3 },
    { id: 'prompts',    label: '画像プロンプト', agent: 'promptGenerator',    step: 4 },
    { id: 'narration',  label: 'ナレーション',   agent: 'narrationDirector',  step: 5 },
    { id: 'publish',    label: '公開素材',       agent: 'seoManager',         step: 6 },
    { id: 'export',     label: '書き出し',       agent: 'exportManager',      step: 7 }
  ];

  /* 各工程の状態を作品データから導出: 'done' | 'partial' | 'todo' */
  AIPOS.stepStatus = (store, episode, stepId) => {
    const pages = store.list('pages', p => p.episodeId === episode.id);
    const has = pages.length > 0;
    switch (stepId) {
      case 'analyze': return has ? 'done' : (episode.scriptRaw ? 'todo' : 'todo');
      case 'pages':   return has ? 'done' : 'todo';
      case 'storyboard': {
        if (!has) return 'todo';
        const filled = pages.filter(p => AIPOS.STORYBOARD_FIELDS.some(f => p.storyboard[f.key])).length;
        return filled === pages.length ? 'done' : (filled > 0 ? 'partial' : 'todo');
      }
      case 'prompts': {
        if (!has) return 'todo';
        const filled = pages.filter(p => Object.values(p.prompts || {}).some(Boolean)).length;
        return filled === pages.length ? 'done' : (filled > 0 ? 'partial' : 'todo');
      }
      case 'narration': {
        if (!has) return 'todo';
        const filled = pages.filter(p => p.narration.subtitle || p.narration.emotion).length;
        return filled === pages.length ? 'done' : (filled > 0 ? 'partial' : 'todo');
      }
      case 'publish': return (episode.youtube && episode.youtube.title) ? 'done' : 'todo';
      case 'export':  return episode.status === 'done' ? 'done' : 'todo';
      default: return 'todo';
    }
  };

  AIPOS.progress = (store, episode) => {
    const sts = AIPOS.PIPELINE.map(s => AIPOS.stepStatus(store, episode, s.id));
    const score = sts.reduce((acc, st) => acc + (st === 'done' ? 1 : st === 'partial' ? 0.5 : 0), 0);
    return Math.round((score / AIPOS.PIPELINE.length) * 100);
  };

  /* 次にやることを1つ提案(ダッシュボード用) */
  AIPOS.nextAction = (store, episode) => {
    if (!episode.scriptRaw) return { step: 1, label: '台本を書きましょう' };
    for (const s of AIPOS.PIPELINE) {
      const st = AIPOS.stepStatus(store, episode, s.id);
      if (st !== 'done') {
        const hints = {
          analyze: '「🎬 制作開始」でページ分割から一括実行できます',
          pages: 'ページ分割を実行しましょう',
          storyboard: '絵コンテを入力するか、AIディレクターに依頼しましょう',
          prompts: '画像プロンプトを生成しましょう',
          narration: 'ナレーション指示を整えましょう',
          publish: 'YouTube素材を生成しましょう',
          export: 'レビューを確認して書き出しましょう'
        };
        return { step: s.step, label: hints[s.id] || s.label };
      }
    }
    return { step: 7, label: '完成!書き出しできます🎉' };
  };

  /* 「🎬 制作開始」 — ready工程を順に一括実行 */
  AIPOS.startProduction = (store, episode) => {
    const log = [];
    const run = (agentId, opts) => {
      const a = AIPOS.AgentRegistry.get(agentId);
      if (a && typeof a.run === 'function') {
        const r = a.run(store, store.get('episodes', episode.id), opts);
        log.push({ agent: a.jp, ...r });
        return r;
      }
      return { ok: false };
    };
    const r1 = run('scriptAnalyzer');
    if (!r1.ok) return { ok: false, log };
    run('promptGenerator');
    run('narrationDirector');
    run('seoManager');
    log.push({ agent: 'オーケストレーター', ok: true, message: '絵コンテはAIディレクターへの依頼待ちです(③絵コンテ)' });
    return { ok: true, log };
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * features/export.js — Export Manager の実装
 * Phase 1: Markdown / HTML(印刷用絵本) / CSV / JSON
 * Phase 2+: EPUB / PDF / Kindle / Audible原稿 / ZIP
 * ============================================================ */
(function (AIPOS) {

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const csvCell = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';

  const gather = (store, episodeId) => {
    const episode = store.get('episodes', episodeId);
    const series = store.get('series', episode.seriesId) || {};
    const pages = store.list('pages', p => p.episodeId === episodeId);
    return { episode, series, pages };
  };

  AIPOS.exporters = {

    /* 絵本台本+絵コンテのMarkdown */
    episodeMarkdown(store, episodeId) {
      const { episode, series, pages } = gather(store, episodeId);
      const md = [
        `# ${series.name} 第${episode.number}話「${episode.title}」`, '',
        `- テーマ: ${series.theme || '-'}`,
        `- 対象: ${series.targetAudience || '-'}`,
        `- 画風: ${series.artStyle || '-'}`, ''
      ];
      pages.forEach(p => {
        md.push(`## ページ ${p.number}`, '', p.text, '');
        const sb = AIPOS.STORYBOARD_FIELDS
          .filter(f => p.storyboard[f.key])
          .map(f => `| ${f.label} | ${p.storyboard[f.key].replace(/\n/g, ' ')} |`);
        if (sb.length) md.push('| 絵コンテ | 内容 |', '|---|---|', ...sb, '');
      });
      return md.join('\n');
    },

    /* ページ画像をdataURLで取得(IndexedDB優先・旧dataURL互換) */
    async pageImageDataUrl(page) {
      if (page.imageKey && AIPOS.assets) {
        const blob = await AIPOS.assets.get(page.imageKey);
        if (blob) {
          return await new Promise(resolve => {
            const r = new FileReader();
            r.onload = () => resolve(r.result);
            r.onerror = () => resolve('');
            r.readAsDataURL(blob);
          });
        }
      }
      return page.imageDataUrl || '';
    },

    /* 印刷・確認用のHTML絵本(1ページ=1シート) */
    async episodeHTML(store, episodeId) {
      const { episode, series, pages } = gather(store, episodeId);
      const imgs = await Promise.all(pages.map(p => this.pageImageDataUrl(p)));
      const sheets = pages.map((p, i) => `
  <section class="sheet">
    ${imgs[i] ? `<img src="${imgs[i]}" alt="ページ${p.number}">`
              : `<div class="ph">🖼 ページ${p.number}のイラスト${p.imageName ? '(' + esc(p.imageName) + ')' : ''}</div>`}
    <p class="text">${esc(p.text).replace(/\n/g, '<br>')}</p>
    <div class="num">- ${p.number} -</div>
  </section>`).join('\n');
      return `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8">
<title>${esc(series.name)} 第${episode.number}話 ${esc(episode.title)}</title>
<style>
  body{font-family:"Hiragino Maru Gothic ProN",sans-serif;background:#f5f0e6;margin:0;color:#3a3226}
  .sheet{max-width:900px;margin:24px auto;background:#fff;border-radius:12px;padding:32px;
         box-shadow:0 2px 12px rgba(0,0,0,.08);page-break-after:always}
  .cover{text-align:center;padding:80px 32px}
  .cover h1{font-size:2rem;margin:.3em 0}
  img{max-width:100%;border-radius:8px}
  .ph{background:#f0e9da;border:2px dashed #c9bda0;border-radius:8px;padding:80px 20px;
      text-align:center;color:#8a7d63;font-size:1.1rem}
  .text{font-size:1.4rem;line-height:2;margin-top:24px;white-space:pre-wrap}
  .num{text-align:center;color:#a29782;margin-top:16px}
  @media print{body{background:#fff}.sheet{box-shadow:none;margin:0 auto}}
</style></head><body>
  <section class="sheet cover">
    <h1>${esc(episode.title)}</h1>
    <p>${esc(series.name)} 第${episode.number}話</p>
    <p>${esc(series.catchcopy || '')}</p>
  </section>
${sheets}
</body></html>`;
    },

    /* 画像プロンプト一覧CSV */
    promptsCSV(store, episodeId) {
      const { pages } = gather(store, episodeId);
      const providers = AIPOS.PromptProviders;
      const head = ['ページ', '本文', ...providers.map(pp => pp.label)].map(csvCell).join(',');
      const rows = pages.map(p =>
        [p.number, p.text, ...providers.map(pp => p.prompts[pp.id] || '')].map(csvCell).join(','));
      return '﻿' + [head, ...rows].join('\n'); // BOM付き(Excel対応)
    },

    /* DomoAI向けナレーション指示書(テキスト) */
    narrationSheet(store, episodeId) {
      const { episode, series, pages } = gather(store, episodeId);
      const out = [
        `■ ナレーション指示書(DomoAI向け)`,
        `作品: ${series.name} 第${episode.number}話「${episode.title}」`,
        `全体トーン: ${series.toneRules || 'やさしく、ゆっくり'}`, ''
      ];
      pages.forEach(p => {
        out.push(`--- ページ ${p.number} ---`);
        out.push(`本文: ${p.text}`);
        AIPOS.NARRATION_FIELDS.forEach(f => {
          if (p.narration[f.key]) out.push(`${f.label}: ${p.narration[f.key]}`);
        });
        out.push('');
      });
      return out.join('\n');
    },

    /* シリーズ聖書のMarkdown */
    bibleMarkdown(store, seriesId) {
      const s = store.get('series', seriesId) || {};
      const md = [`# シリーズ聖書: ${s.name}`, '',
        `- キャッチコピー: ${s.catchcopy || '-'}`,
        `- テーマ: ${s.theme || '-'} / 対象: ${s.targetAudience || '-'}`,
        `- 画風: ${s.artStyle || '-'}`,
        `- 口調ルール: ${s.toneRules || '-'}`,
        `- 世界のルール: ${s.worldRules || '-'}`,
        `- NG設定: ${(s.ngWords || '').split('\n').filter(Boolean).join('、') || '-'}`, ''];
      const dump = (type, fields) => {
        const list = store.list(type, x => x.seriesId === seriesId);
        if (!list.length) return;
        md.push(`## ${AIPOS.LABELS[type]}`, '');
        list.forEach(e => {
          md.push(`### ${AIPOS.titleOf(e)}`);
          fields.forEach(([k, l]) => { if (e[k]) md.push(`- ${l}: ${e[k]}`); });
          md.push('');
        });
      };
      dump('characters', [['role','役割'],['age','年齢'],['appearance','外見'],['clothing','服装'],['hair','髪型'],['expressions','表情'],['speech','口調'],['personality','性格'],['habits','癖'],['belongings','持ち物'],['colors','色'],['fixedPrompt','AI画像固定設定'],['growth','成長履歴'],['ngWords','禁止設定']]);
      dump('locations', [['kind','種類'],['description','説明'],['mood','雰囲気']]);
      dump('items', [['owner','持ち主'],['description','説明']]);
      dump('lore', [['category','分類'],['body','内容']]);
      dump('terms', [['reading','読み'],['meaning','意味']]);
      dump('timeline', [['title','出来事'],['body','詳細']]);
      dump('incidents', [['status','状態'],['body','内容']]);
      dump('foreshadows', [['status','状態'],['detail','内容'],['planted','張った場所'],['resolved','回収場所'],['idea','回収候補']]);
      return md.join('\n');
    },

    /* ファイルダウンロード共通 */
    download(filename, text, mime = 'text/plain') {
      this.downloadBlob(filename, new Blob([text], { type: mime + ';charset=utf-8' }));
    },

    downloadBlob(filename, blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * features/video.js — 読み聞かせ・動画化(Video Director v1)
 *  - 声選択+朗読プレビュー: Web Speech API(端末内蔵・無料)
 *  - 動画ファイル書き出し: canvas + MediaRecorder(完全ローカル)
 *    ※端末の読み上げ音声はブラウザ仕様上ファイルに録音できないため、
 *      動画の音声はページに添付した音声ファイル(VOICEVOX等)を合成する。
 * ============================================================ */
(function (AIPOS) {

  const video = AIPOS.video = {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ================= 声(Web Speech API) ================= */

  /* 端末の声一覧(非同期読み込みに対応) */
  video.loadVoices = () => new Promise(resolve => {
    if (!('speechSynthesis' in window)) { resolve([]); return; }
    const pick = () => {
      const all = speechSynthesis.getVoices();
      if (all.length) { resolve(all); return true; }
      return false;
    };
    if (pick()) return;
    speechSynthesis.addEventListener('voiceschanged', () => pick(), { once: true });
    setTimeout(() => { if (!pick()) resolve([]); }, 1500);
  });

  /* 日本語の声を優先して返す(無ければ全部) */
  video.japaneseVoices = all => {
    const ja = all.filter(v => String(v.lang || '').toLowerCase().startsWith('ja'));
    return ja.length ? ja : all;
  };

  video.findVoice = (all, voiceURI) => all.find(v => v.voiceURI === voiceURI) || null;

  /* 1回だけ読み上げる(終わったらresolve) */
  video.speak = (text, cfg = {}) => new Promise(resolve => {
    if (!('speechSynthesis' in window) || !String(text || '').trim()) { resolve(); return; }
    const u = new SpeechSynthesisUtterance(String(text));
    if (cfg.voice) u.voice = cfg.voice;
    u.lang = (cfg.voice && cfg.voice.lang) || 'ja-JP';
    u.rate = cfg.rate || 0.9;
    u.pitch = cfg.pitch || 1;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });

  video.stopSpeak = () => { try { speechSynthesis.cancel(); } catch (e) { /* noop */ } };

  /* ================= ページ素材の取得 ================= */

  video.pageImageBitmap = async (page) => {
    try {
      if (page.imageKey && AIPOS.assets) {
        const blob = await AIPOS.assets.get(page.imageKey);
        if (blob) return await createImageBitmap(blob);
      }
      if (page.imageDataUrl) { // 旧形式(localStorage内dataURL)の後方互換
        const blob = await (await fetch(page.imageDataUrl)).blob();
        return await createImageBitmap(blob);
      }
    } catch (e) { console.warn('[AIPOS] 画像読み込み失敗:', e); }
    return null;
  };

  /* 朗読時間の推定(秒): ゆっくり読みで毎秒約5文字 */
  video.estimateDuration = text =>
    Math.max(2.5, String(text || '').replace(/\s/g, '').length / 5 + 1);

  /* ================= 読み聞かせプレビュー ================= */

  let currentAudio = null;
  const stopAudio = () => {
    if (currentAudio) { try { currentAudio.pause(); } catch (e) { /* noop */ } currentAudio = null; }
  };
  const playBlobAudio = (blob) => new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    currentAudio = a;
    a.onended = a.onerror = () => { URL.revokeObjectURL(url); if (currentAudio === a) currentAudio = null; resolve(); };
    a.play().catch(() => resolve());
    const watch = setInterval(() => {
      if (currentAudio !== a) { clearInterval(watch); try { a.pause(); } catch (e) { /* noop */ } resolve(); }
      if (a.ended) clearInterval(watch);
    }, 200);
  });

  video._previewing = false;

  /* 全ページを順に「画像表示+朗読」する。onPage(page)で画面を更新してもらう */
  video.playPreview = async (store, episode, cfg, onPage) => {
    const pages = store.list('pages', p => p.episodeId === episode.id);
    video._previewing = true;
    for (const p of pages) {
      if (!video._previewing) break;
      if (onPage) await onPage(p);
      let spoken = false;
      if (p.audioKey && AIPOS.assets) {           // 添付音声があれば最優先
        const blob = await AIPOS.assets.get(p.audioKey);
        if (blob && video._previewing) { await playBlobAudio(blob); spoken = true; }
      }
      if (!spoken && video._previewing) await video.speak(p.text, cfg);
      if (video._previewing) await sleep(450);
    }
    const wasPlaying = video._previewing;
    video._previewing = false;
    return wasPlaying;
  };

  video.stopPreview = () => { video._previewing = false; video.stopSpeak(); stopAudio(); };

  /* ================= キャンバス描画 ================= */

  const FONT = '"Hiragino Maru Gothic ProN", "Hiragino Kaku Gothic ProN", sans-serif';

  function wrapText(c, text, maxWidth) {
    const out = [];
    for (const raw of String(text || '').split('\n')) {
      let line = '';
      for (const ch of raw) {
        if (c.measureText(line + ch).width > maxWidth && line) { out.push(line); line = ch; }
        else line += ch;
      }
      out.push(line);
    }
    return out.filter((l, i, a) => l !== '' || i < a.length - 1);
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawBG(c, W, H) { c.fillStyle = '#faf6ee'; c.fillRect(0, 0, W, H); }

  function drawSubtitle(c, W, H, text) {
    c.font = '32px ' + FONT;
    const lines = wrapText(c, text, W - 240).slice(0, 3);
    if (!lines.length) return;
    const lh = 46, boxH = lines.length * lh + 26;
    roundRect(c, 60, H - boxH - 26, W - 120, boxH, 16);
    c.fillStyle = 'rgba(44,62,93,.86)';
    c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    let y = H - boxH - 26 + 42;
    lines.forEach(l => { c.fillText(l, W / 2, y); y += lh; });
    c.textAlign = 'left';
  }

  function drawPage(c, W, H, bmp, text, subtitles, pageNo) {
    drawBG(c, W, H);
    const subH = (subtitles && text) ? 160 : 0;
    if (bmp) {
      const areaW = W - 80, areaH = H - subH - 60;
      const s = Math.min(areaW / bmp.width, areaH / bmp.height);
      const w = bmp.width * s, hh = bmp.height * s;
      c.drawImage(bmp, (W - w) / 2, 30 + (areaH - hh) / 2, w, hh);
      if (subtitles && text) drawSubtitle(c, W, H, text);
    } else {
      /* 画像が無いページは本文をカードとして描く(字幕は重複するので無し) */
      c.fillStyle = '#3a3226';
      c.font = '40px ' + FONT;
      const lines = wrapText(c, text, W - 260).slice(0, 8);
      const lh = 64;
      let y = H / 2 - ((lines.length - 1) * lh) / 2;
      c.textAlign = 'center';
      lines.forEach(l => { c.fillText(l, W / 2, y); y += lh; });
      c.textAlign = 'left';
    }
    c.fillStyle = '#8a7d63';
    c.font = '22px ' + FONT;
    c.textAlign = 'right';
    if (pageNo != null) c.fillText('- ' + pageNo + ' -', W - 28, 38);
    c.textAlign = 'left';
  }

  function drawTitleCard(c, W, H, series, episode) {
    drawBG(c, W, H);
    c.textAlign = 'center';
    c.fillStyle = '#8a7d63';
    c.font = '30px ' + FONT;
    c.fillText(`${series.name || ''} 第${episode.number}話`, W / 2, H / 2 - 80);
    c.fillStyle = '#3a3226';
    c.font = 'bold 58px ' + FONT;
    wrapText(c, episode.title || '', W - 200).slice(0, 2)
      .forEach((l, i) => c.fillText(l, W / 2, H / 2 + i * 74));
    if (series.catchcopy) {
      c.fillStyle = '#8a7d63';
      c.font = '26px ' + FONT;
      c.fillText(series.catchcopy, W / 2, H / 2 + 130);
    }
    c.textAlign = 'left';
  }

  function drawEndCard(c, W, H, series) {
    drawBG(c, W, H);
    c.textAlign = 'center';
    c.fillStyle = '#3a3226';
    c.font = 'bold 56px ' + FONT;
    c.fillText('おしまい', W / 2, H / 2 - 10);
    c.fillStyle = '#8a7d63';
    c.font = '26px ' + FONT;
    c.fillText(series.name || '', W / 2, H / 2 + 50);
    c.textAlign = 'left';
  }

  /* ================= 動画ファイル書き出し =================
   * 実時間レコーディング方式: 添付音声を鳴らしながらキャンバスを録画し、
   * 1本のwebm(Chrome)/mp4(Safari)としてダウンロードする。 */
  video.exportEpisode = async (store, episode, opts = {}) => {
    const subtitles = opts.subtitles !== false;
    const onProgress = opts.onProgress || (() => {});
    const isCancelled = opts.isCancelled || (() => false);
    const T = opts.timeScale || 1; // テスト用(1未満で早回し)。音声ページは実時間。

    const pages = store.list('pages', p => p.episodeId === episode.id);
    if (!pages.length) throw new Error('ページがありません。先に台本をページに分けてください');
    const series = store.get('series', episode.seriesId) || {};
    if (!window.MediaRecorder) throw new Error('このブラウザは動画作成に対応していません');

    const W = 1280, H = 720;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');

    const ACtx = window.AudioContext || window.webkitAudioContext;
    const actx = new ACtx();
    await actx.resume().catch(() => {});
    const dest = actx.createMediaStreamDestination();
    /* 何も鳴っていない間も音声トラックを生かす無音ソース */
    if (actx.createConstantSource) {
      const silent = actx.createConstantSource();
      silent.offset.value = 0;
      silent.connect(dest);
      silent.start();
    }

    const stream = canvas.captureStream(30);
    dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

    const mime = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
      .find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(res => { rec.onstop = res; });

    drawTitleCard(c, W, H, series, episode);
    rec.start(250);
    await sleep(2400 * T);

    let i = 0;
    for (const p of pages) {
      if (isCancelled()) break;
      i++;
      onProgress(i, pages.length);
      const bmp = await video.pageImageBitmap(p);
      drawPage(c, W, H, bmp, p.text, subtitles, p.number);
      let audioBuf = null;
      if (p.audioKey && AIPOS.assets) {
        const blob = await AIPOS.assets.get(p.audioKey);
        if (blob) {
          try { audioBuf = await actx.decodeAudioData(await blob.arrayBuffer()); }
          catch (e) { console.warn('[AIPOS] 音声を読めませんでした:', p.audioName, e); }
        }
      }
      if (audioBuf && actx.state === 'running') {
        const src = actx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(dest);
        src.connect(actx.destination); // 作成中の音を聞けるように
        const ended = new Promise(r => { src.onended = r; });
        src.start();
        /* onendedが来ない環境でも音声の長さ+1秒で必ず先へ進む */
        await Promise.race([ended, sleep(audioBuf.duration * 1000 + 1000)]);
      } else if (audioBuf) {
        await sleep(audioBuf.duration * 1000); // 音声が再生できない環境は長さだけ合わせる
      } else {
        await sleep(video.estimateDuration(p.text) * 1000 * T);
      }
      await sleep(500 * T);
    }

    if (!isCancelled()) {
      drawEndCard(c, W, H, series);
      await sleep(2000 * T);
    }
    rec.stop();
    await stopped;
    try { actx.close(); } catch (e) { /* noop */ }

    const type = rec.mimeType || mime || 'video/webm';
    return { blob: new Blob(chunks, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm', cancelled: isCancelled() };
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * ui/components.js — UI共通部品
 * h(DOM生成) / toast / modal / copy / フォーム自動生成
 * ============================================================ */
(function (AIPOS) {

  const ui = AIPOS.ui = {};

  /* ---- DOM生成ヘルパー ---- */
  ui.h = function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'selected') { if (v) el.setAttribute(k, ''); el[k] = !!v; }
      else el.setAttribute(k, v);
    }
    children.flat(Infinity).forEach(c => {
      if (c == null || c === false) return;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  };

  /* ---- トースト ---- */
  ui.toast = (msg, type = 'info') => {
    const root = document.getElementById('toast-root');
    const t = ui.h('div', { class: 'toast toast-' + type }, msg);
    root.append(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3800);
  };

  /* ---- モーダル ---- */
  ui.modal = (title, bodyEl, actions = []) => {
    const root = document.getElementById('modal-root');
    root.innerHTML = '';
    const close = () => { root.innerHTML = ''; };
    const box = ui.h('div', { class: 'modal-box', onclick: e => e.stopPropagation() },
      ui.h('div', { class: 'modal-head' },
        ui.h('h3', {}, title),
        ui.h('button', { class: 'btn-ghost', onclick: close }, '✕')),
      ui.h('div', { class: 'modal-body' }, bodyEl),
      ui.h('div', { class: 'modal-actions' },
        actions.map(a => ui.h('button', {
          class: a.className || 'btn',
          onclick: () => { const r = a.onClick && a.onClick(); if (r !== false) close(); }
        }, a.label))));
    root.append(ui.h('div', { class: 'modal-overlay', onclick: close }, box));
    return { close };
  };

  ui.confirm = (msg) => window.confirm(msg);

  /* ---- クリップボード ---- */
  ui.copyText = async (text, feedback = 'コピーしました📋') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = ui.h('textarea', { style: 'position:fixed;opacity:0' });
      ta.value = text; document.body.append(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    ui.toast(feedback, 'success');
  };

  /* ---- フォーム自動生成 ----
   * spec: [{key,label,type:'text'|'textarea'|'select'|'number',options,ph,rows,hint}]
   * ネストキー('storyboard.camera'等)対応 */
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o || {})[k], obj);

  ui.makeForm = (spec, obj = {}) => {
    const inputs = {};
    const el = ui.h('div', { class: 'form' },
      spec.map(f => {
        const cur = getPath(obj, f.key) ?? '';
        let input;
        if (f.type === 'textarea') {
          input = ui.h('textarea', { rows: f.rows || 3, placeholder: f.ph || '' });
          input.value = cur;
        } else if (f.type === 'select') {
          input = ui.h('select', {},
            (f.options || []).map(o => {
              const [val, lab] = Array.isArray(o) ? o : [o, o];
              return ui.h('option', { value: val, selected: String(cur) === String(val) }, lab);
            }));
        } else {
          input = ui.h('input', { type: f.type || 'text', placeholder: f.ph || '' });
          input.value = cur;
        }
        inputs[f.key] = input;
        return ui.h('label', { class: 'field' },
          ui.h('span', { class: 'field-label' }, f.label),
          input,
          f.hint ? ui.h('span', { class: 'field-hint' }, f.hint) : null);
      }));
    /* ネストキーをオブジェクトに戻して返す */
    const read = () => {
      const out = {};
      for (const [key, input] of Object.entries(inputs)) {
        let v = input.value;
        if (spec.find(f => f.key === key)?.type === 'number') v = Number(v) || 0;
        const parts = key.split('.');
        let o = out;
        parts.slice(0, -1).forEach(p => { o = o[p] = o[p] || {}; });
        o[parts[parts.length - 1]] = v;
      }
      return out;
    };
    return { el, read, inputs };
  };

  /* ネストパッチを既存オブジェクトへ深くマージ(storyboard等を壊さない) */
  ui.deepPatch = (base, patch) => {
    const out = { ...base };
    for (const [k, v] of Object.entries(patch)) {
      out[k] = (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object')
        ? ui.deepPatch(base[k], v) : v;
    }
    return out;
  };

  /* ---- 小物 ---- */
  ui.badge = (text, cls = '') => ui.h('span', { class: 'badge ' + cls }, text);
  ui.empty = (msg) => ui.h('div', { class: 'empty' }, msg);
  ui.section = (title, ...children) =>
    ui.h('section', { class: 'card' }, ui.h('h2', {}, title), ...children);

  /* コピペAI連携カード(docs/03 §6) */
  ui.aiAssistCard = (title, buildPromptFn, importFn) => {
    const ta = ui.h('textarea', { rows: 4, placeholder: 'ここにAIの回答(JSON)を貼り付けてください' });
    return ui.h('div', { class: 'ai-card' },
      ui.h('div', { class: 'ai-card-title' }, '🤖 ' + title),
      ui.h('ol', { class: 'ai-steps' },
        ui.h('li', {},
          ui.h('button', { class: 'btn', onclick: () => ui.copyText(buildPromptFn(), '依頼プロンプトをコピーしました!AIに貼り付けてください📋') },
            '📋 依頼プロンプトをコピー')),
        ui.h('li', {}, 'ChatGPT / Claude / Gemini などに貼り付けて実行'),
        ui.h('li', {}, 'AIの回答を下に貼り付けて取り込む')),
      ta,
      ui.h('button', {
        class: 'btn btn-accent', onclick: () => {
          try {
            const r = importFn(ta.value);
            ui.toast('✅ ' + (r.message || '取り込みました'), 'success');
            ta.value = '';
          } catch (e) {
            ui.toast('⚠️ 取り込めませんでした: ' + e.message + '(JSON部分だけ貼り付けてみてください)', 'error');
          }
        }
      }, '⬇ 回答を取り込む'));
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * ui/views_dashboard.js — マイ作品(シリーズ一覧・次にやること)
 * 「作品(Project)」はUIに出さず、シリーズ作成時に裏で1:1生成する。
 * ============================================================ */
(function (AIPOS) {
  const { h, toast, modal, makeForm, badge, empty } = AIPOS.ui;

  const EP_STATUS = { draft: ['下書き', ''], making: ['執筆中', 'badge-blue'], review: ['見直し中', 'badge-orange'], done: ['確定', 'badge-green'] };

  AIPOS.views = AIPOS.views || {};

  /* 次にやること(シンプル3ステップ基準: 台本 → 動画プロンプト → 確定) */
  AIPOS.simpleNextAction = (store, ep) => {
    if (!ep.scriptRaw || !ep.scriptRaw.trim()) return { tab: 'script', label: '台本を書きましょう' };
    const pages = store.list('pages', p => p.episodeId === ep.id);
    if (!pages.length) return { tab: 'video', label: '動画プロンプトを作りましょう(台本から自動でページ分けします)' };
    const promptDone = pages.every(p => Object.values(p.prompts || {}).some(Boolean));
    if (!promptDone) return { tab: 'video', label: '動画プロンプトを作りましょう' };
    if (ep.status !== 'done') return { tab: 'script', label: '読み返して、良ければ「確定する」を押しましょう' };
    return { tab: 'script', label: '確定済みです。読み返したり、いつでも書き足せます' };
  };

  AIPOS.views.dashboard = (main, store) => {
    const allSeries = store.list('series').sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

    /* --- 次にやること(最近更新したエピソード基準) --- */
    const episodes = store.list('episodes')
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    let nextCard = null;
    if (episodes.length) {
      const ep = episodes[0];
      const na = AIPOS.simpleNextAction(store, ep);
      nextCard = h('div', { class: 'card next-card' },
        h('div', { class: 'next-label' }, '💡 次にやること'),
        h('div', { class: 'next-title' }, `「${ep.title || '無題'}」— ${na.label}`),
        h('button', {
          class: 'btn btn-accent',
          onclick: () => location.hash = `#/episode/${ep.id}/${na.tab}`
        }, '続きから書く →'));
    }

    /* --- シリーズカード --- */
    const seriesCards = allSeries.map(sr => {
      const eps = store.list('episodes', e => e.seriesId === sr.id)
        .sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
      return h('div', { class: 'card project-card' },
        h('div', { class: 'card-head' },
          h('h2', {}, '📚 ' + sr.name),
          h('div', { class: 'row-gap' },
            h('button', { class: 'btn-sm', onclick: () => { AIPOS.state.seriesId = sr.id; AIPOS.saveState(); location.hash = '#/bible'; } }, '詳細設定'),
            h('button', { class: 'btn-ghost', onclick: () => editSeriesQuick(store, sr) }, '✏️'),
            h('button', {
              class: 'btn-ghost', onclick: () => {
                if (AIPOS.ui.confirm(`シリーズ「${sr.name}」とその中の話をすべて削除します。よろしいですか?`)) {
                  store.remove('projects', sr.projectId); toast('削除しました');
                }
              }
            }, '🗑'))),
        sr.catchcopy ? h('p', { class: 'muted' }, sr.catchcopy) : null,
        h('div', { class: 'series-head' },
          h('h3', {}, `話一覧(${eps.length})`),
          h('button', { class: 'btn-sm btn-accent', onclick: () => newEpisode(store, sr) }, '+ 新しい話')),
        eps.length ? eps.map(ep => {
          const [stLabel, stCls] = EP_STATUS[ep.status] || EP_STATUS.draft;
          return h('div', { class: 'ep-row', onclick: () => location.hash = `#/episode/${ep.id}/script` },
            h('span', { class: 'ep-num' }, `第${ep.number}話`),
            h('span', { class: 'ep-title' }, ep.title || '(無題)'),
            badge(stLabel, stCls),
            h('span', { class: 'spacer' }),
            h('span', { class: 'muted' }, new Date(ep.updatedAt).toLocaleDateString('ja-JP')));
        }) : empty('まだ話がありません。「+ 新しい話」から始めましょう!'));
    });

    const children = [
      h('div', { class: 'page-head' },
        h('h1', {}, '🏠 マイ作品'),
        h('button', { class: 'btn btn-accent', onclick: () => newSeries(store) }, '+ 新しいシリーズを作る')),
      nextCard,
      ...(allSeries.length ? seriesCards : [empty('まだシリーズがありません。「+ 新しいシリーズを作る」から始めましょう!')])
    ];
    main.append(...children.filter(Boolean));
  };

  /* --- 新しいシリーズを作る(名前をつけるだけでOK。作品の入れ物は裏で自動生成) --- */
  function newSeries(store) {
    const form = makeForm([
      { key: 'name', label: 'シリーズ名', ph: '例: ローファイ探偵' },
      { key: 'targetAudience', label: '対象読者(任意)', ph: '例: 3〜6歳' },
      { key: 'artStyle', label: '画風・絵のタッチ(任意)', type: 'textarea', rows: 2, ph: '例: やわらかい水彩絵本風、パステルカラー(動画プロンプトに毎回自動で入ります)' }
    ]);
    modal('新しいシリーズを作る', form.el, [
      { label: 'キャンセル', className: 'btn-ghost' },
      {
        label: '作成', className: 'btn btn-accent', onClick: () => {
          const v = form.read();
          if (!v.name) { toast('シリーズ名を入れてください', 'error'); return false; }
          const pj = store.add('projects', { name: v.name });
          const sr = store.add('series', {
            projectId: pj.id, name: v.name,
            targetAudience: v.targetAudience, artStyle: v.artStyle
          });
          toast('✅ シリーズを作成しました!「+ 新しい話」から台本を書きましょう', 'success');
        }
      }]);
  }

  function editSeriesQuick(store, sr) {
    const form = makeForm([
      { key: 'name', label: 'シリーズ名' },
      { key: 'targetAudience', label: '対象読者(任意)' },
      { key: 'artStyle', label: '画風・絵のタッチ(任意)', type: 'textarea', rows: 2 }
    ], sr);
    modal('シリーズ設定', form.el, [
      { label: 'キャンセル', className: 'btn-ghost' },
      {
        label: '保存', className: 'btn btn-accent', onClick: () => {
          const v = form.read();
          store.update('series', sr.id, v, { version: true });
          const pj = store.get('projects', sr.projectId);
          if (pj && v.name) store.update('projects', pj.id, { name: v.name });
          toast('✅ 保存しました', 'success');
        }
      }]);
  }

  function newEpisode(store, series) {
    const nextNum = store.list('episodes', e => e.seriesId === series.id).length + 1;
    const form = makeForm([
      { key: 'title', label: 'タイトル', ph: '例: モモとどんぐりのやくそく' },
      { key: 'number', label: '話数', type: 'number' }
    ], { number: nextNum });
    modal(`「${series.name}」の新しい話`, form.el, [
      { label: 'キャンセル', className: 'btn-ghost' },
      {
        label: '作成して台本を書く', className: 'btn btn-accent', onClick: () => {
          const v = form.read();
          const ep = store.add('episodes', { seriesId: series.id, title: v.title || '無題', number: v.number || nextNum });
          location.hash = `#/episode/${ep.id}/script`;
        }
      }]);
  }

})(window.AIPOS);
'use strict';
/* ============================================================
 * ui/views_bible.js — シリーズ聖書(Series Bible)
 * エンティティ追加はBIBLE_TABSにスペックを足すだけで画面が増える。
 * ============================================================ */
(function (AIPOS) {
  const { h, toast, modal, makeForm, badge, empty } = AIPOS.ui;

  /* 各タブのフォーム定義(docs/04のエンティティに対応) */
  const BIBLE_TABS = [
    {
      type: 'characters', icon: '🧸',
      sub: c => [c.role, c.age].filter(Boolean).join(' / '),
      spec: [
        { key: 'name', label: '名前' }, { key: 'ruby', label: '読み(ひらがな)' },
        { key: 'role', label: '役割', ph: '主人公 / 相棒 / …' }, { key: 'age', label: '年齢' },
        { key: 'appearance', label: '外見', type: 'textarea', rows: 2 },
        { key: 'clothing', label: '服装' }, { key: 'hair', label: '髪型' },
        { key: 'expressions', label: '表情' }, { key: 'speech', label: '口調', ph: '「〜だよ!」元気で素直' },
        { key: 'personality', label: '性格' }, { key: 'habits', label: '癖' },
        { key: 'belongings', label: '持ち物' }, { key: 'colors', label: '色(イメージカラー)' },
        { key: 'fixedPrompt', label: 'AI画像固定設定(英語推奨)', type: 'textarea', rows: 2, hint: '画像プロンプトに毎回そのまま入ります。姿を固定する呪文です' },
        { key: 'growth', label: '成長履歴', type: 'textarea', rows: 2 },
        { key: 'ngWords', label: '禁止設定(改行区切り)', type: 'textarea', rows: 2 }
      ]
    },
    {
      type: 'locations', icon: '🏠',
      sub: l => l.kind,
      spec: [
        { key: 'name', label: '名前' },
        { key: 'kind', label: '種類', type: 'select', options: ['場所', '建物', '町', '学校', '自然'] },
        { key: 'description', label: '説明', type: 'textarea' },
        { key: 'mood', label: '雰囲気' },
        { key: 'fixedPrompt', label: 'AI画像固定設定', type: 'textarea', rows: 2 }
      ]
    },
    {
      type: 'items', icon: '🎒',
      sub: i => i.owner ? '持ち主: ' + i.owner : '',
      spec: [
        { key: 'name', label: '名前' }, { key: 'owner', label: '持ち主' },
        { key: 'description', label: '説明', type: 'textarea' },
        { key: 'fixedPrompt', label: 'AI画像固定設定', type: 'textarea', rows: 2 }
      ]
    },
    {
      type: 'lore', icon: '🌍',
      sub: l => l.category,
      spec: [
        { key: 'category', label: '分類', type: 'select', options: ['世界設定', '文化', 'ルール', '歴史', '季節', '天候', '色彩', '町', '学校', '自然'] },
        { key: 'title', label: 'タイトル' },
        { key: 'body', label: '内容', type: 'textarea', rows: 4 }
      ]
    },
    {
      type: 'terms', icon: '📔',
      sub: t => t.reading,
      spec: [
        { key: 'term', label: '用語' }, { key: 'reading', label: '読み' },
        { key: 'meaning', label: '意味', type: 'textarea' }
      ]
    },
    {
      type: 'timeline', icon: '🕰',
      sub: t => t.title,
      spec: [
        { key: 'when', label: 'いつ', ph: '例: 物語の1年前 / 第1話の朝' },
        { key: 'title', label: '出来事' },
        { key: 'body', label: '詳細', type: 'textarea' }
      ]
    },
    {
      type: 'incidents', icon: '🔎',
      sub: i => i.status,
      spec: [
        { key: 'title', label: '事件名' },
        { key: 'status', label: '状態', type: 'select', options: ['未解決', '解決済み'] },
        { key: 'body', label: '内容', type: 'textarea', rows: 4 }
      ]
    },
    {
      type: 'foreshadows', icon: '🧵',
      sub: f => f.status + (f.planted ? ' / 張った場所: ' + f.planted : ''),
      spec: [
        { key: 'title', label: '伏線' },
        { key: 'status', label: '状態', type: 'select', options: ['未回収', '回収済み'] },
        { key: 'detail', label: '内容', type: 'textarea' },
        { key: 'planted', label: '張ったページ・話数' },
        { key: 'resolved', label: '回収したページ・話数' },
        { key: 'related', label: '関連人物・アイテム' },
        { key: 'idea', label: '回収候補アイデア', type: 'textarea' }
      ]
    },
    { type: 'relationships', icon: '💞', sub: () => '', spec: null /* 特殊フォーム */ }
  ];

  const SERIES_SPEC = [
    { key: 'name', label: 'シリーズ名' },
    { key: 'catchcopy', label: 'キャッチコピー' },
    { key: 'theme', label: 'テーマ' },
    { key: 'targetAudience', label: '読者ターゲット', ph: '例: 3〜6歳' },
    { key: 'artStyle', label: '画風(全画像プロンプトに同梱)', type: 'textarea', rows: 2 },
    { key: 'aspect', label: '画像比率', type: 'select', options: ['16:9', '4:3', '3:2', '1:1', '9:16'] },
    { key: 'toneRules', label: '口調ルール', type: 'textarea', rows: 2 },
    { key: 'worldRules', label: '世界のルール', type: 'textarea', rows: 2 },
    { key: 'ngWords', label: 'NG設定(改行区切り)', type: 'textarea', rows: 3, hint: 'AI編集長がこの言葉を本文から自動チェックします' }
  ];

  AIPOS.views.bible = (main, store) => {
    const allSeries = store.list('series');
    if (!allSeries.length) {
      main.append(h('div', { class: 'page-head' }, h('h1', {}, '📖 詳細設定')),
        empty('まずマイ作品からシリーズを作ってください'));
      return;
    }
    if (!store.get('series', AIPOS.state.seriesId)) AIPOS.state.seriesId = allSeries[0].id;
    const series = store.get('series', AIPOS.state.seriesId);
    if (!AIPOS.state.bibleTab) AIPOS.state.bibleTab = 'characters';

    /* --- ヘッダー: シリーズ選択+設定編集+書き出し --- */
    const selector = h('select', {
      class: 'series-select',
      onchange: e => { AIPOS.state.seriesId = e.target.value; AIPOS.saveState(); AIPOS.rerender(); }
    }, allSeries.map(s => h('option', { value: s.id, selected: s.id === series.id }, s.name)));

    main.append(h('div', { class: 'page-head' },
      h('div', {},
        h('a', { href: '#/dashboard', class: 'muted' }, '← マイ作品'),
        h('h1', {}, '📖 詳細設定'),
        h('p', { class: 'muted' }, 'キャラクターや世界観など、こだわりたい人向けの任意設定です。設定しなくても台本は書けます。')),
      h('div', { class: 'row-gap' },
        selector,
        h('button', { class: 'btn', onclick: () => editSeries(store, series) }, '⚙️ シリーズ基本設定'),
        h('button', {
          class: 'btn', onclick: () =>
            AIPOS.exporters.download(`設定_${series.name}.md`, AIPOS.exporters.bibleMarkdown(store, series.id), 'text/markdown')
        }, '📤 書き出し'))));

    /* --- 聖書サマリー --- */
    main.append(h('div', { class: 'card bible-summary' },
      h('div', {}, badge('テーマ'), ' ', series.theme || '未設定', '  ', badge('対象'), ' ', series.targetAudience || '未設定'),
      h('div', {}, badge('画風'), ' ', series.artStyle || '⚠️ 未設定(画像の一貫性のため設定推奨)')));

    /* --- タブ --- */
    main.append(h('div', { class: 'tabs' },
      BIBLE_TABS.map(t => h('button', {
        class: 'tab' + (AIPOS.state.bibleTab === t.type ? ' active' : ''),
        onclick: () => { AIPOS.state.bibleTab = t.type; AIPOS.saveState(); AIPOS.rerender(); }
      }, `${t.icon} ${AIPOS.LABELS[t.type]}(${store.list(t.type, x => x.seriesId === series.id).length})`))));

    const tab = BIBLE_TABS.find(t => t.type === AIPOS.state.bibleTab);
    if (tab.type === 'relationships') renderRelationships(main, store, series);
    else renderEntityTab(main, store, series, tab);
  };

  function renderEntityTab(main, store, series, tab) {
    const list = store.list(tab.type, x => x.seriesId === series.id);
    const openForm = (entity) => {
      const isNew = !entity;
      const form = makeForm(tab.spec, entity || {});
      modal((isNew ? '追加: ' : '編集: ') + AIPOS.LABELS[tab.type], form.el, [
        { label: 'キャンセル', className: 'btn-ghost' },
        {
          label: isNew ? '追加' : '保存', className: 'btn btn-accent', onClick: () => {
            const v = form.read();
            if (isNew) store.add(tab.type, { ...v, seriesId: series.id });
            else store.update(tab.type, entity.id, v, { version: true });
            toast('✅ 保存しました', 'success');
          }
        }]);
    };

    main.append(h('div', { class: 'card' },
      h('div', { class: 'card-head' },
        h('h2', {}, `${tab.icon} ${AIPOS.LABELS[tab.type]}`),
        h('button', { class: 'btn btn-accent', onclick: () => openForm(null) }, '+ 追加')),
      list.length ? h('div', { class: 'entity-grid' },
        list.map(e => h('div', { class: 'entity-card' },
          h('div', { class: 'entity-name' }, AIPOS.titleOf(e)),
          h('div', { class: 'entity-sub muted' }, tab.sub(e) || ''),
          h('div', { class: 'entity-detail muted' },
            (e.appearance || e.description || e.body || e.meaning || e.detail || '').slice(0, 60)),
          h('div', { class: 'entity-actions' },
            h('button', { class: 'btn-sm', onclick: () => openForm(e) }, '✏️ 編集'),
            h('button', {
              class: 'btn-sm', onclick: () => {
                if (AIPOS.ui.confirm(`「${AIPOS.titleOf(e)}」を削除しますか?`)) { store.remove(tab.type, e.id); toast('削除しました'); }
              }
            }, '🗑'))))) :
        empty(`まだ${AIPOS.LABELS[tab.type]}がありません。「+ 追加」から登録しましょう`)));
  }

  /* 人間関係タブ(キャラ選択式の特殊フォーム) */
  function renderRelationships(main, store, series) {
    const chars = store.list('characters', c => c.seriesId === series.id);
    const rels = store.list('relationships', r => r.seriesId === series.id);
    const charName = id => (store.get('characters', id) || { name: '?' }).name;

    const openForm = (rel) => {
      if (chars.length < 2) { toast('先にキャラクターを2人以上登録してください', 'error'); return; }
      const opts = chars.map(c => [c.id, c.name]);
      const form = makeForm([
        { key: 'fromId', label: 'だれが', type: 'select', options: opts },
        { key: 'toId', label: 'だれに', type: 'select', options: opts },
        { key: 'label', label: '関係', ph: '例: 親友 / 兄妹 / ライバル' },
        { key: 'notes', label: 'メモ', type: 'textarea' }
      ], rel || {});
      modal(rel ? '関係を編集' : '関係を追加', form.el, [
        { label: 'キャンセル', className: 'btn-ghost' },
        {
          label: '保存', className: 'btn btn-accent', onClick: () => {
            const v = form.read();
            if (rel) store.update('relationships', rel.id, v);
            else store.add('relationships', { ...v, seriesId: series.id });
            toast('✅ 保存しました', 'success');
          }
        }]);
    };

    main.append(h('div', { class: 'card' },
      h('div', { class: 'card-head' },
        h('h2', {}, '💞 人間関係'),
        h('button', { class: 'btn btn-accent', onclick: () => openForm(null) }, '+ 追加')),
      rels.length ? rels.map(r => h('div', { class: 'rel-row' },
        h('span', {}, `${charName(r.fromId)} → ${charName(r.toId)}`),
        badge(r.label || '関係', 'badge-blue'),
        h('span', { class: 'muted' }, r.notes || ''),
        h('span', { class: 'spacer' }),
        h('button', { class: 'btn-sm', onclick: () => openForm(r) }, '✏️'),
        h('button', {
          class: 'btn-sm', onclick: () => {
            if (AIPOS.ui.confirm('この関係を削除しますか?')) { store.remove('relationships', r.id); }
          }
        }, '🗑'))) :
        empty('まだ関係がありません')));
  }

  function editSeries(store, series) {
    const form = makeForm(SERIES_SPEC, series);
    modal('シリーズ設定(聖書の核)', form.el, [
      { label: 'キャンセル', className: 'btn-ghost' },
      {
        label: '保存', className: 'btn btn-accent', onClick: () => {
          store.update('series', series.id, form.read(), { version: true });
          toast('✅ シリーズ設定を保存しました', 'success');
        }
      }]);
  }

})(window.AIPOS);
'use strict';
/* ============================================================
 * ui/views_episode.js — 制作スタジオ(シンプル4ステップ)
 * ✍️ 台本 → 🎬 動画プロンプト → 📹 動画にする → 📝 改善提案
 * ============================================================ */
(function (AIPOS) {
  const { h, toast, modal, makeForm, badge, empty, copyText, aiAssistCard } = AIPOS.ui;

  const TABS = [
    { id: 'script',   icon: '✍️', label: '台本' },
    { id: 'video',    icon: '🎬', label: '動画プロンプト' },
    { id: 'movie',    icon: '📹', label: '動画にする' },
    { id: 'feedback', icon: '📝', label: '改善提案' }
  ];
  const EP_STATUS = { draft: ['下書き', ''], making: ['執筆中', 'badge-blue'], review: ['見直し中', 'badge-orange'], done: ['確定', 'badge-green'] };

  AIPOS.views.episode = (main, store, episodeId, tab) => {
    const episode = store.get('episodes', episodeId);
    if (!episode) { main.append(empty('話が見つかりません')); return; }
    const series = store.get('series', episode.seriesId) || {};
    if (!TABS.some(t => t.id === tab)) tab = 'script';
    const [stLabel, stCls] = EP_STATUS[episode.status] || EP_STATUS.draft;

    /* --- ヘッダー --- */
    main.append(h('div', { class: 'page-head' },
      h('div', {},
        h('a', { href: '#/dashboard', class: 'muted' }, '← マイ作品'),
        h('h1', {}, `${series.name} 第${episode.number}話「${episode.title || '無題'}」`, ' ', badge(stLabel, stCls)),
      ),
      h('div', { class: 'row-gap' },
        h('button', { class: 'btn', onclick: () => renameEpisode(store, episode) }, '✏️ タイトル'),
        h('button', { class: 'btn', onclick: () => openReadThrough(store, episode, series) }, '📖 通し読み'),
        h('button', { class: 'btn', onclick: () => openExportMenu(store, episode, series) }, '📤 書き出し'))));

    /* --- タブ --- */
    main.append(h('div', { class: 'wizard-nav' },
      TABS.map(t => h('button', {
        class: 'wstep' + (t.id === tab ? ' active' : ''),
        onclick: () => location.hash = `#/episode/${episode.id}/${t.id}`
      }, `${t.icon} ${t.label}`))));

    const body = h('div', { class: 'wizard-body' });
    main.append(body);
    if (tab === 'script') tabScript(body, store, episode, series);
    else if (tab === 'video') tabVideo(body, store, episode, series);
    else if (tab === 'movie') tabMovie(body, store, episode, series);
    else tabFeedback(body, store, episode, series);
  };

  function renameEpisode(store, ep) {
    const form = makeForm([{ key: 'title', label: 'タイトル' }, { key: 'number', label: '話数', type: 'number' }], ep);
    modal('話の情報', form.el, [
      { label: 'キャンセル', className: 'btn-ghost' },
      { label: '保存', className: 'btn btn-accent', onClick: () => { store.update('episodes', ep.id, form.read()); } }]);
  }

  /* 通し読み(確定済みの話をいつでもまとめて読める) */
  function openReadThrough(store, episode, series) {
    const pages = store.list('pages', p => p.episodeId === episode.id);
    const body = pages.length
      ? h('div', { class: 'read-through' }, pages.map(p =>
          h('div', { class: 'read-page' }, h('div', { class: 'muted' }, `ページ${p.number}`), h('p', {}, p.text))))
      : h('div', { class: 'read-through' }, h('p', {}, (episode.scriptRaw || '(まだ台本がありません)')));
    modal(`📖 ${series.name} 第${episode.number}話「${episode.title}」`, body, [{ label: '閉じる', className: 'btn-accent' }]);
  }

  function openExportMenu(store, episode, series) {
    const dl = AIPOS.exporters;
    const name = `${series.name}_第${episode.number}話`;
    const body = h('div', { class: 'export-grid' },
      h('button', { class: 'btn export-btn', onclick: () => dl.download(name + '.md', dl.episodeMarkdown(store, episode.id), 'text/markdown') }, '📕 絵本Markdown'),
      h('button', {
        class: 'btn export-btn', onclick: async () =>
          dl.download(name + '.html', await dl.episodeHTML(store, episode.id), 'text/html')
      }, '🖨 印刷用HTML絵本'),
      h('button', { class: 'btn export-btn', onclick: () => dl.download(name + '_プロンプト.csv', dl.promptsCSV(store, episode.id), 'text/csv') }, '📊 プロンプトCSV'));
    modal('書き出し', body, [{ label: '閉じる', className: 'btn-ghost' }]);
  }

  /* ============ ✍️ 台本 ============ */
  function tabScript(body, store, ep, series) {
    const ta = h('textarea', { rows: 16, class: 'script-area', placeholder: 'ここに台本を書きます。区切らなくてもOK(動画プロンプトを作るときに自動でページ分けします)。\n\n例:\nもりのあさ。モモはめをさましました。\n\nモモはもりへでかけます。' });
    ta.value = ep.scriptRaw || '';
    const save = (silent) => {
      store.update('episodes', ep.id, { scriptRaw: ta.value });
      if (!silent) toast('💾 保存しました', 'success');
    };

    body.append(AIPOS.ui.section('✍️ 台本を書く',
      h('p', { class: 'muted' }, '物語の魂はあなたが書きます。AIはこのあと、動画プロンプト作りとアドバイスのお手伝いをします。'),
      ta,
      h('div', { class: 'row-gap', style: 'margin-top:12px' },
        h('button', { class: 'btn', onclick: () => save(false) }, '💾 保存'),
        ep.status === 'done'
          ? h('button', { class: 'btn', onclick: () => { save(true); store.update('episodes', ep.id, { status: 'draft' }); toast('下書きに戻しました'); } }, '下書きに戻す')
          : h('button', {
              class: 'btn btn-accent btn-big', onclick: () => {
                save(true);
                store.update('episodes', ep.id, { status: 'done' }, { version: true, label: '確定前の台本' });
                toast('🎉 確定しました!いつでも「通し読み」で見返せます', 'success');
                AIPOS.rerender();
              }
            }, '✅ この話を確定する'))));

    const pages = store.list('pages', p => p.episodeId === ep.id);
    if (pages.length) {
      body.append(AIPOS.ui.section('ページ分け(動画プロンプト用)',
        h('p', { class: 'muted' }, `現在 ${pages.length} ページに分かれています。台本を大きく書き直したときは、下のボタンで作り直せます。`),
        h('button', {
          class: 'btn-sm', onclick: () => {
            if (!AIPOS.ui.confirm('台本から作り直します。ページごとの動画プロンプトや添付素材は失われます(直前の状態は履歴から戻せます)。よろしいですか?')) return;
            save(true);
            const r = AIPOS.AgentRegistry.get('scriptAnalyzer').run(store, store.get('episodes', ep.id));
            toast((r.ok ? '✅ ' : '⚠️ ') + r.message, r.ok ? 'success' : 'error');
          }
        }, '🔁 台本からページを作り直す')));
    }
  }

  /* ============ 🎬 動画プロンプト ============ */
  function tabVideo(body, store, ep, series) {
    const pages = store.list('pages', p => p.episodeId === ep.id);

    if (!pages.length) {
      body.append(AIPOS.ui.section('🎬 動画プロンプト',
        h('p', { class: 'muted' }, '先に台本をページに分けます(自動で分かれます。「---」の行や空行で区切ってもOK)。'),
        h('button', {
          class: 'btn btn-accent btn-big', onclick: () => {
            if (!ep.scriptRaw || !ep.scriptRaw.trim()) { toast('先に①台本を書いてください', 'error'); return; }
            const r1 = AIPOS.AgentRegistry.get('scriptAnalyzer').run(store, ep);
            if (!r1.ok) { toast('⚠️ ' + r1.message, 'error'); return; }
            AIPOS.AgentRegistry.get('promptGenerator').run(store, store.get('episodes', ep.id), {});
            toast('✅ ページ分けとプロンプト作成が終わりました', 'success');
            AIPOS.rerender();
          }
        }, '✂️ 台本をページに分けてプロンプトを作る')));
      return;
    }

    if (!AIPOS.state.providerId) AIPOS.state.providerId = 'chatgpt';
    const provider = AIPOS.getProvider(AIPOS.state.providerId);
    const gen = AIPOS.AgentRegistry.get('promptGenerator');

    body.append(AIPOS.ui.section('🎬 動画にするプロンプト',
      h('div', { class: 'row-gap' },
        h('span', { class: 'muted' }, '画像AI: '),
        h('select', {
          onchange: e => { AIPOS.state.providerId = e.target.value; AIPOS.saveState(); AIPOS.rerender(); }
        }, AIPOS.PromptProviders.map(pp =>
          h('option', { value: pp.id, selected: pp.id === provider.id }, pp.label))),
        h('button', {
          class: 'btn btn-accent', onclick: () => {
            const r = gen.run(store, ep, { providerId: provider.id });
            toast((r.ok ? '✅ ' : '⚠️ ') + r.message, r.ok ? 'success' : 'error');
          }
        }, `⚡ 全ページ生成`),
        h('span', { class: 'spacer' }),
        h('span', { class: 'muted' }, '画風: ' + (series.artStyle ? series.artStyle.slice(0, 30) + '…' : '未設定')),
        h('a', { href: '#', class: 'muted', onclick: (e) => { e.preventDefault(); AIPOS.state.seriesId = series.id; AIPOS.saveState(); location.hash = '#/bible'; } }, '編集')),
      h('p', { class: 'muted' }, `💡 ${provider.hint}。できた画像は「📹 動画にする」タブで各ページに添付してください。`),
      pages.map(p => {
        const ta = h('textarea', { rows: 4 });
        ta.value = p.prompts[provider.id] || '(未生成 — 上の⚡ボタンで生成)';
        return h('div', { class: 'page-card' },
          h('div', { class: 'page-card-head' },
            h('strong', {}, `ページ ${p.number}`),
            h('span', { class: 'muted' }, p.text.slice(0, 24)),
            h('span', { class: 'spacer' }),
            h('button', { class: 'btn-sm btn-accent', onclick: () => copyText(ta.value) }, '📋 コピー'),
            h('button', {
              class: 'btn-sm', onclick: () => {
                store.update('pages', p.id, { prompts: { ...p.prompts, [provider.id]: ta.value } });
                toast('💾 保存しました', 'success');
              }
            }, '💾')),
          ta);
      })));
  }

  /* ============ 📹 動画にする ============ */
  function tabMovie(body, store, ep, series) {
    const pages = store.list('pages', p => p.episodeId === ep.id);

    if (!pages.length) {
      body.append(AIPOS.ui.section('📹 動画にする',
        h('p', { class: 'muted' }, '先に「🎬 動画プロンプト」タブで台本をページに分けてください。'),
        h('button', { class: 'btn btn-accent', onclick: () => location.hash = `#/episode/${ep.id}/video` }, '🎬 動画プロンプトへ →')));
      return;
    }

    /* --- ① 素材(画像・音声) --- */
    const withImage = pages.filter(p => p.imageKey || p.imageDataUrl).length;
    const withAudio = pages.filter(p => p.audioKey).length;

    body.append(AIPOS.ui.section('① 各ページの素材をそろえる',
      h('div', { class: 'row-gap' },
        badge(`🖼 画像 ${withImage}/${pages.length}`, withImage === pages.length ? 'badge-green' : ''),
        badge(`🔊 朗読音声 ${withAudio}/${pages.length}`, withAudio === pages.length ? 'badge-green' : ''),
        h('span', { class: 'muted' }, '画像が無いページは本文カード、音声が無いページは無音(自動の長さ)になります')),
      h('details', { class: 'accordion' },
        h('summary', {}, '🎙 朗読音声(女性の声など)の作り方 — 無料ツール'),
        h('div', { style: 'padding-bottom:12px' },
          h('p', { class: 'muted' }, '各ページの「📋 本文コピー」→ 下のようなツールに貼り付けて音声ファイル(mp3/wav)を保存 → そのページに添付してください。声のバリエーションはツール側でたくさん選べます。'),
          h('ul', { class: 'log-list muted' },
            h('li', {}, 'VOICEVOX(PCアプリ・無料)— ずんだもん、四国めたん、春日部つむぎ など多数の声'),
            h('li', {}, '音読さん(Webサイト・無料枠あり)— 自然な女性の声が選べる'),
            h('li', {}, 'CoeFont / にじボイス など — キャラクター性のある声'),
            h('li', {}, 'DomoAI — 「📤 書き出し」のナレーション指示書と一緒に使うと演技指示まで反映できます')))),
      pages.map(p => pageMaterialCard(store, p))));

    /* --- ② 声を選んでプレビュー --- */
    const voiceCfg = { ...(series.voice || { voiceURI: '', rate: 0.9, pitch: 1 }) };
    const voiceSelect = h('select', { style: 'max-width:260px' }, h('option', { value: '' }, '(読み込み中…)'));
    const voiceNote = h('p', { class: 'muted' }, '');
    AIPOS.video.loadVoices().then(all => {
      const voices = AIPOS.video.japaneseVoices(all);
      voiceSelect.innerHTML = '';
      if (!voices.length) {
        voiceSelect.append(h('option', { value: '' }, '(この端末に声が見つかりません)'));
        voiceNote.textContent = '⚠️ この端末では読み上げ音声が使えないようです。プレビューは音声なしで動きます。';
        return;
      }
      voiceSelect.append(...voices.map(v =>
        h('option', { value: v.voiceURI, selected: v.voiceURI === voiceCfg.voiceURI }, `${v.name}(${v.lang})`)));
      voiceNote.textContent = `この端末で使える声: ${voices.length}種類。日本語の女性の声(Kyokoなど)がおすすめです。`;
    });
    const rateInput = h('input', { type: 'range', min: '0.5', max: '1.4', step: '0.05', value: String(voiceCfg.rate || 0.9) });
    const pitchInput = h('input', { type: 'range', min: '0.6', max: '1.5', step: '0.05', value: String(voiceCfg.pitch || 1) });
    const saveVoice = () => {
      store.update('series', series.id, {
        voice: { voiceURI: voiceSelect.value, rate: +rateInput.value, pitch: +pitchInput.value }
      });
    };
    voiceSelect.addEventListener('change', saveVoice);
    rateInput.addEventListener('change', saveVoice);
    pitchInput.addEventListener('change', saveVoice);

    const currentCfg = async () => {
      const all = await AIPOS.video.loadVoices();
      return {
        voice: AIPOS.video.findVoice(all, voiceSelect.value),
        rate: +rateInput.value, pitch: +pitchInput.value
      };
    };

    body.append(AIPOS.ui.section('② 朗読の声を選ぶ(プレビュー用)',
      h('div', { class: 'row-gap' },
        h('span', {}, '声: '), voiceSelect,
        h('span', { class: 'slider-row' }, h('span', { class: 'muted' }, '速さ'), rateInput),
        h('span', { class: 'slider-row' }, h('span', { class: 'muted' }, '高さ'), pitchInput),
        h('button', {
          class: 'btn', onclick: async () => {
            AIPOS.video.stopPreview();
            const cfg = await currentCfg();
            AIPOS.video.speak((pages[0] && pages[0].text.slice(0, 40)) || 'こんにちは。この声で読み聞かせをします。', cfg);
          }
        }, '🔈 試聴'),
        h('button', { class: 'btn btn-accent', onclick: async () => startPreview(store, ep, series, await currentCfg()) }, '▶️ 通しで読み聞かせ')),
      voiceNote,
      h('p', { class: 'muted' }, '※ここで選んだ声は「その場での読み聞かせ再生」に使われます。ブラウザの仕様で端末の声は動画ファイルに録音できないため、動画に声を入れたいときは①で朗読音声ファイルを添付してください。')));

    /* --- ③ 動画ファイルを作る --- */
    const subCheck = h('input', { type: 'checkbox', checked: true });
    const progressEl = h('span', { class: 'muted' }, '');
    let cancelFlag = { on: false };
    const makeBtn = h('button', {
      class: 'btn btn-accent btn-big', onclick: async () => {
        makeBtn.disabled = true;
        cancelBtn.style.display = '';
        cancelFlag = { on: false };
        progressEl.textContent = '準備中…(作成中はこのタブを開いたままにしてください)';
        try {
          const { blob, ext, cancelled } = await AIPOS.video.exportEpisode(store, ep, {
            subtitles: subCheck.checked,
            onProgress: (i, n) => { progressEl.textContent = `録画中… ページ ${i}/${n}(実際の再生時間ぶんかかります)`; },
            isCancelled: () => cancelFlag.on
          });
          if (cancelled) { toast('中止しました'); }
          else {
            AIPOS.exporters.downloadBlob(`${series.name}_第${ep.number}話.${ext}`, blob);
            toast('🎉 動画ファイルができました!ダウンロードを確認してください', 'success');
          }
        } catch (e) {
          console.error(e);
          toast('⚠️ 動画を作れませんでした: ' + e.message, 'error');
        }
        progressEl.textContent = '';
        makeBtn.disabled = false;
        cancelBtn.style.display = 'none';
      }
    }, '📹 動画ファイルを作る(1本にまとめる)');
    const cancelBtn = h('button', { class: 'btn', style: 'display:none', onclick: () => { cancelFlag.on = true; } }, '⏹ 中止');

    body.append(AIPOS.ui.section('③ 動画ファイルを作る',
      h('p', { class: 'muted' }, 'タイトル画面 → 各ページ(画像+朗読音声+字幕) → 「おしまい」の1本の動画(mp4/webm)を作ってダウンロードします。YouTubeにそのままアップできます。'),
      h('label', { class: 'row-gap', style: 'margin-bottom:10px' }, subCheck, ' 本文を字幕として画面に入れる'),
      h('div', { class: 'row-gap' }, makeBtn, cancelBtn, progressEl)));
  }

  /* ページごとの素材カード(画像+音声) */
  function pageMaterialCard(store, p) {
    /* 画像サムネイル(IndexedDBから非同期で読む) */
    const thumb = h('img', { class: 'thumb', style: 'display:none' });
    AIPOS.video.pageImageBitmap(p).then(bmp => {
      if (!bmp) return;
      const cv = document.createElement('canvas');
      const s = 72 / bmp.height;
      cv.width = bmp.width * s; cv.height = 72;
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      thumb.src = cv.toDataURL();
      thumb.style.display = '';
    });

    const imgInput = h('input', {
      type: 'file', accept: 'image/*', onchange: async e => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 15 * 1024 * 1024) { toast('⚠️ 画像が大きすぎます(15MBまで)', 'error'); return; }
        try {
          const key = 'img_' + p.id;
          await AIPOS.assets.put(key, file);
          store.update('pages', p.id, { imageKey: key, imageName: file.name, imageDataUrl: '' });
          toast('🖼 画像を添付しました', 'success');
        } catch (err) { toast('⚠️ ' + err.message, 'error'); }
      }
    });

    const audInput = h('input', {
      type: 'file', accept: 'audio/*', onchange: async e => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 30 * 1024 * 1024) { toast('⚠️ 音声が大きすぎます(30MBまで)', 'error'); return; }
        try {
          const key = 'aud_' + p.id;
          await AIPOS.assets.put(key, file);
          store.update('pages', p.id, { audioKey: key, audioName: file.name });
          toast('🔊 朗読音声を添付しました', 'success');
        } catch (err) { toast('⚠️ ' + err.message, 'error'); }
      }
    });

    return h('div', { class: 'page-card' },
      h('div', { class: 'page-card-head' },
        h('strong', {}, `ページ ${p.number}`),
        h('span', { class: 'muted' }, p.text.slice(0, 26)),
        h('span', { class: 'spacer' }),
        h('button', { class: 'btn-sm', onclick: () => copyText(p.text, '本文をコピーしました(音声ツールに貼り付けてください)📋') }, '📋 本文コピー')),
      h('div', { class: 'material-row' },
        h('div', { class: 'material-box' },
          thumb,
          h('span', { class: 'muted' }, p.imageKey || p.imageDataUrl ? '🖼 ' + (p.imageName || '画像あり') : '🖼 画像:'),
          imgInput,
          (p.imageKey || p.imageDataUrl) ? h('button', {
            class: 'btn-sm', onclick: () => {
              if (p.imageKey) AIPOS.assets.del(p.imageKey);
              store.update('pages', p.id, { imageKey: '', imageName: '', imageDataUrl: '' });
            }
          }, '外す') : null),
        h('div', { class: 'material-box' },
          h('span', { class: 'muted' }, p.audioKey ? '🔊 ' + (p.audioName || '音声あり') : '🔊 朗読音声:'),
          audInput,
          p.audioKey ? h('button', {
            class: 'btn-sm', onclick: async () => {
              const blob = await AIPOS.assets.get(p.audioKey);
              if (!blob) { toast('音声が見つかりません', 'error'); return; }
              const a = new Audio(URL.createObjectURL(blob));
              a.play();
            }
          }, '▶ 試聴') : null,
          p.audioKey ? h('button', {
            class: 'btn-sm', onclick: () => {
              AIPOS.assets.del(p.audioKey);
              store.update('pages', p.id, { audioKey: '', audioName: '' });
            }
          }, '外す') : null)));
  }

  /* 読み聞かせプレビューのオーバーレイ */
  async function startPreview(store, ep, series, cfg) {
    AIPOS.video.stopPreview();
    const img = h('img', { class: 'preview-img', style: 'display:none' });
    const txt = h('div', { class: 'preview-text' }, '');
    const label = h('div', { class: 'muted', style: 'text-align:center' }, '');
    const close = () => { AIPOS.video.stopPreview(); overlay.remove(); };
    const overlay = h('div', { class: 'modal-overlay', onclick: close },
      h('div', { class: 'modal-box', style: 'width:min(860px,96vw)', onclick: e => e.stopPropagation() },
        h('div', { class: 'modal-head' },
          h('h3', {}, `📖 読み聞かせ — ${ep.title || ''}`),
          h('button', { class: 'btn-ghost', onclick: close }, '✕')),
        h('div', { class: 'modal-body' }, label, img, txt),
        h('div', { class: 'modal-actions' },
          h('button', { class: 'btn', onclick: close }, '⏹ 停止して閉じる'))));
    document.body.append(overlay);

    const finished = await AIPOS.video.playPreview(store, ep, cfg, async (p) => {
      label.textContent = `ページ ${p.number}`;
      txt.textContent = p.text;
      const bmp = await AIPOS.video.pageImageBitmap(p);
      if (bmp) {
        const cv = document.createElement('canvas');
        cv.width = bmp.width; cv.height = bmp.height;
        cv.getContext('2d').drawImage(bmp, 0, 0);
        img.src = cv.toDataURL();
        img.style.display = '';
      } else {
        img.style.display = 'none';
      }
    });
    if (finished && document.body.contains(overlay)) {
      label.textContent = 'おしまい';
      txt.textContent = '🎉 読み聞かせが終わりました';
    }
  }

  /* ============ 📝 改善提案(絵本作家・脚本家目線) ============ */
  function tabFeedback(body, store, ep, series) {
    const reviewer = AIPOS.AgentRegistry.get('qualityReviewer');
    const coach = AIPOS.AgentRegistry.get('storyWriterCoach');

    const findings = reviewer.runLocal(store, ep);
    const LV = { error: ['NG', 'badge-red'], warn: ['注意', 'badge-orange'], info: ['参考', 'badge-blue'] };
    body.append(AIPOS.ui.section('🔎 かんたんチェック',
      findings.length ? h('div', {}, findings.map(f => {
        const [label, cls] = LV[f.level] || LV.info;
        return h('div', { class: 'finding-row' }, badge(label, cls), h('strong', {}, f.where), h('span', {}, f.msg));
      })) : h('p', {}, '🎉 特に気になる点はありません!')));

    body.append(AIPOS.ui.section('🖋 絵本作家・脚本家としてのアドバイス',
      h('p', { class: 'muted' }, '物語の構成・テンポ・感情の起伏・読み聞かせやすさなどを、プロの視点でチェックしてもらえます。台本さえ書けていればいつでも依頼できます。'),
      ep.scriptRaw && ep.scriptRaw.trim()
        ? aiAssistCard('アドバイスをもらう', () => coach.buildPrompt(store, ep), text => coach.importResult(store, ep, text))
        : empty('先に①台本を書いてください')));

    const suggestions = store.list('suggestions', s => s.episodeId === ep.id)
      .sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) ||
                      String(b.createdAt).localeCompare(String(a.createdAt)));
    const ST = { pending: ['未読', 'badge-orange'], adopted: ['採用', 'badge-green'], rejected: ['却下', 'badge-red'], held: ['保留', ''] };

    body.append(AIPOS.ui.section(`💬 もらったアドバイス(${suggestions.filter(s => s.status === 'pending').length}件が未読)`,
      suggestions.length ? suggestions.map(sg => {
        const [label, cls] = ST[sg.status] || ST.pending;
        return h('div', { class: 'suggestion-card' },
          h('div', { class: 'suggestion-head' }, h('strong', {}, sg.title), h('span', { class: 'spacer' }), badge(label, cls)),
          h('p', { class: 'suggestion-body' }, sg.body || ''),
          sg.status === 'pending' || sg.status === 'held' ? h('div', { class: 'row-gap' },
            h('button', { class: 'btn-sm btn-accent', onclick: () => { AIPOS.adoptSuggestion(store, sg.id); toast('✅ 確認済みにしました', 'success'); } }, '✓ 確認した'),
            h('button', { class: 'btn-sm', onclick: () => { AIPOS.rejectSuggestion(store, sg.id); toast('却下しました'); } }, '✗ 却下'),
            sg.status !== 'held' ? h('button', { class: 'btn-sm', onclick: () => { AIPOS.holdSuggestion(store, sg.id); toast('保留にしました'); } }, '⏸ 保留') : null
          ) : null);
      }) : empty('まだアドバイスはありません。上の「アドバイスをもらう」から依頼できます')));
  }

})(window.AIPOS);
'use strict';
/* ============================================================
 * ui/views_misc.js — レビュー / 履歴 / 設定
 * ============================================================ */
(function (AIPOS) {
  const { h, toast, badge, empty, aiAssistCard, makeForm, modal } = AIPOS.ui;

  /* ============ レビュー(AI編集長+AI提案の採用/却下/保留) ============ */
  AIPOS.views.review = (main, store, episodeId) => {
    const episodes = store.list('episodes');
    if (!episodes.length) {
      main.append(h('div', { class: 'page-head' }, h('h1', {}, '✅ レビュー')), empty('エピソードがありません'));
      return;
    }
    const ep = store.get('episodes', episodeId) || episodes[0];
    const reviewer = AIPOS.AgentRegistry.get('qualityReviewer');

    main.append(h('div', { class: 'page-head' },
      h('h1', {}, '✅ レビュー(AI編集長)'),
      h('select', {
        onchange: e => location.hash = '#/review/' + e.target.value
      }, episodes.map(e2 => h('option', { value: e2.id, selected: e2.id === ep.id }, `第${e2.number}話 ${e2.title}`)))));

    /* --- ローカル検査(即時) --- */
    const findings = reviewer.runLocal(store, ep);
    const LV = { error: ['NG', 'badge-red'], warn: ['注意', 'badge-orange'], info: ['参考', 'badge-blue'] };
    main.append(AIPOS.ui.section('🔎 かんたん検査(この場で実行済み)',
      h('p', { class: 'muted' }, 'NG設定・文章量・絵コンテ未記入・未回収伏線などを自動チェックしています。'),
      findings.length ? h('div', {}, findings.map(f => {
        const [label, cls] = LV[f.level] || LV.info;
        return h('div', { class: 'finding-row' }, badge(label, cls), h('strong', {}, f.where), h('span', {}, f.msg));
      })) : h('p', {}, '🎉 指摘はありません!')));

    /* --- AI編集長フルレビュー(コピペ連携) --- */
    main.append(AIPOS.ui.section('🤖 AI編集長フルレビュー(12項目)',
      h('p', { class: 'muted' }, '誤字脱字・キャラ崩壊・世界観矛盾・時間軸矛盾・口調崩壊・画像生成困難・動画化困難・テンポ・対象年齢・安全性・品質評価・改善提案'),
      aiAssistCard('AI編集長にレビューを依頼',
        () => reviewer.buildPrompt(store, ep),
        text => reviewer.importResult(store, ep, text))));

    /* --- AI提案キュー --- */
    const suggestions = store.list('suggestions', s => s.episodeId === ep.id)
      .sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) ||
                      String(b.createdAt).localeCompare(String(a.createdAt)));
    const ST = { pending: ['未処理', 'badge-orange'], adopted: ['採用済み', 'badge-green'], rejected: ['却下', 'badge-red'], held: ['保留', ''] };
    const agentName = id => { const a = AIPOS.AgentRegistry.get(id); return a ? a.jp : id; };

    main.append(AIPOS.ui.section(`💬 AI提案(${suggestions.filter(s => s.status === 'pending').length}件が未処理)`,
      suggestions.length ? suggestions.map(sg => {
        const [label, cls] = ST[sg.status] || ST.pending;
        return h('div', { class: 'suggestion-card' },
          h('div', { class: 'suggestion-head' },
            badge('🤖 ' + agentName(sg.agentId), 'badge-blue'), ' ',
            h('strong', {}, sg.title), h('span', { class: 'spacer' }), badge(label, cls)),
          h('p', { class: 'suggestion-body' }, sg.body || ''),
          sg.status === 'pending' || sg.status === 'held' ? h('div', { class: 'row-gap' },
            h('button', {
              class: 'btn-sm btn-accent', onclick: () => {
                const r = AIPOS.adoptSuggestion(store, sg.id);
                toast((r.ok ? '✅ ' : '⚠️ ') + r.message, r.ok ? 'success' : 'error');
              }
            }, '✓ 採用'),
            h('button', { class: 'btn-sm', onclick: () => { AIPOS.rejectSuggestion(store, sg.id); toast('却下しました'); } }, '✗ 却下'),
            sg.status !== 'held' ? h('button', { class: 'btn-sm', onclick: () => { AIPOS.holdSuggestion(store, sg.id); toast('保留にしました'); } }, '⏸ 保留') : null
          ) : null);
      }) : empty('AI提案はまだありません。絵コンテやレビューをAIに依頼すると、ここに提案が届きます')));
  };

  /* ============ 履歴(バージョン管理) ============ */
  AIPOS.views.history = (main, store) => {
    const versions = store.list('versions')
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    main.append(h('div', { class: 'page-head' }, h('h1', {}, '🕘 履歴(バージョン管理)')));
    main.append(AIPOS.ui.section('編集履歴 — いつでも前の状態に戻せます',
      h('p', { class: 'muted' }, 'AIによる変更は🤖、あなたの変更は👤で記録されています。復元しても「復元前の状態」が自動保存されるので安心です。'),
      versions.length ? h('div', {}, versions.slice(0, 100).map(v => {
        const cur = store.get(v.entityType, v.entityId);
        return h('div', { class: 'version-row' },
          h('span', { class: 'muted mono' }, new Date(v.createdAt).toLocaleString('ja-JP')),
          badge(v.source === 'ai' ? '🤖 AI' : '👤 あなた', v.source === 'ai' ? 'badge-blue' : ''),
          h('span', {}, v.label),
          h('span', { class: 'spacer' }),
          cur ? h('button', {
            class: 'btn-sm', onclick: () => {
              if (AIPOS.ui.confirm('この時点の状態に戻しますか?')) {
                store.restore(v.id); toast('⏪ 復元しました', 'success');
              }
            }
          }, '⏪ この状態に戻す') : h('span', { class: 'muted' }, '(削除済み)'));
      })) : empty('まだ履歴がありません')));
  };

  /* ============ 設定(バックアップ・AIエージェント・データ管理) ============ */
  AIPOS.views.settings = (main, store) => {
    main.append(h('div', { class: 'page-head' }, h('h1', {}, '⚙️ 設定')));

    /* --- バックアップ --- */
    const fileInput = h('input', {
      type: 'file', accept: '.json', onchange: e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (!AIPOS.ui.confirm('現在のデータをバックアップの内容で置き換えます。よろしいですか?')) return;
          try { store.importJSON(reader.result); toast('✅ 読み込みました', 'success'); }
          catch (err) { toast('⚠️ 読み込めませんでした: ' + err.message, 'error'); }
        };
        reader.readAsText(file);
      }
    });
    main.append(AIPOS.ui.section('💾 バックアップ',
      h('p', { class: 'muted' }, 'データはこのブラウザの中だけに保存されています。定期的にバックアップを書き出しておくと安心です。'),
      h('div', { class: 'row-gap' },
        h('button', {
          class: 'btn btn-accent', onclick: () =>
            AIPOS.exporters.download(`AIPOS_バックアップ_${new Date().toISOString().slice(0, 10)}.json`, store.exportJSON(), 'application/json')
        }, '📤 全データを書き出す'),
        h('label', { class: 'btn' }, '📥 バックアップを読み込む', fileInput))));

    /* --- AIエージェント一覧 --- */
    const STCLS = { ready: ['稼働中', 'badge-green'], assist: ['コピペ連携', 'badge-blue'], planned: ['計画中', ''] };
    main.append(AIPOS.ui.section('🤖 AIエージェント(19)',
      h('p', { class: 'muted' }, '本システムはAI制作オーケストレーターが19のエージェントに仕事を依頼して動きます。「計画中」は将来Phaseで実装されます(構造は組み込み済み)。'),
      h('div', { class: 'agent-grid' },
        AIPOS.AgentRegistry.all().map(a => {
          const [label, cls] = STCLS[a.status] || STCLS.planned;
          return h('div', { class: 'agent-card' },
            h('div', { class: 'agent-name' }, a.jp, ' ', h('span', { class: 'muted mono' }, a.label)),
            h('div', { class: 'muted' }, a.role),
            h('div', {}, badge(label, cls), ' ', badge('Phase ' + a.phase)));
        }))));

    /* --- データ管理 --- */
    main.append(AIPOS.ui.section('🧹 データ管理',
      h('div', { class: 'row-gap' },
        h('button', {
          class: 'btn', onclick: () => {
            if (!AIPOS.ui.confirm('すべてのデータを消して初期状態(サンプル)に戻します。本当によろしいですか?')) return;
            if (!AIPOS.ui.confirm('この操作は取り消せません。バックアップは書き出しましたか?')) return;
            store.db = AIPOS.seedDB(); store.persist(); store.emit({ op: 'reset' });
            toast('初期状態に戻しました');
          }
        }, '⚠️ 全データを初期化')),
      h('p', { class: 'muted mono' }, `AI IPクリエイティブOS v${AIPOS.APP_VERSION} / スキーマ v${AIPOS.SCHEMA_VERSION} / 保存先: このブラウザ(localStorage)`)));
  };

  /* ============ 制作スタジオ入口(エピソード選択) ============ */
  AIPOS.views.studio = (main, store) => {
    const episodes = store.list('episodes')
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    main.append(h('div', { class: 'page-head' }, h('h1', {}, '✍️ 制作スタジオ')));
    if (!episodes.length) {
      main.append(empty('エピソードがありません。ダッシュボードから「+ 新しい話」を作ってください'));
      return;
    }
    main.append(AIPOS.ui.section('どのエピソードを制作しますか?',
      episodes.map(ep => {
        const series = store.get('series', ep.seriesId) || {};
        const pct = AIPOS.progress(store, ep);
        return h('div', { class: 'ep-row', onclick: () => location.hash = `#/episode/${ep.id}/1` },
          h('span', { class: 'ep-num' }, series.name),
          h('span', { class: 'ep-title' }, `第${ep.number}話 ${ep.title}`),
          h('div', { class: 'progress' }, h('div', { class: 'progress-bar', style: `width:${pct}%` })),
          h('span', { class: 'ep-pct' }, pct + '%'));
      })));
  };

})(window.AIPOS);
'use strict';
/* ============================================================
 * app.js — 初期化・ルーター・ナビゲーション・PWA登録
 * ============================================================ */
(function (AIPOS) {
  const { h } = AIPOS.ui;

  /* ---- UI状態(選択中シリーズ等)の永続化 ---- */
  const UI_KEY = 'aipos_ui_v1';
  AIPOS.state = (() => {
    try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (e) { return {}; }
  })();
  AIPOS.saveState = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(AIPOS.state)); } catch (e) { /* noop */ } };

  /* ---- ストア初期化 ---- */
  const store = new AIPOS.Store(new AIPOS.LocalStorageProvider());
  AIPOS.store = store;

  /* ---- ナビゲーション(シンプル構成。詳細設定はシリーズカードからのリンクのみ) ---- */
  const NAV = [
    { hash: '#/dashboard', icon: '🏠', label: 'マイ作品' },
    { hash: '#/history',   icon: '🕘', label: '履歴' },
    { hash: '#/settings',  icon: '⚙️', label: '設定' }
  ];

  function renderNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = '';
    const cur = location.hash || '#/dashboard';
    NAV.forEach(n => {
      const active = cur.startsWith(n.hash) ||
        (n.hash === '#/dashboard' && (cur.startsWith('#/episode') || cur.startsWith('#/bible')));
      nav.append(h('a', { href: n.hash, class: 'nav-item' + (active ? ' active' : '') },
        h('span', { class: 'nav-icon' }, n.icon), n.label));
    });
  }

  /* ---- ルーター ---- */
  function route() {
    const main = document.getElementById('main');
    main.innerHTML = '';
    renderNav();
    const parts = (location.hash || '#/dashboard').replace(/^#\//, '').split('/');
    const [view, a, b] = parts;
    try {
      switch (view) {
        case 'bible':    AIPOS.views.bible(main, store); break;
        case 'episode':  AIPOS.views.episode(main, store, a, b); break;
        case 'history':  AIPOS.views.history(main, store); break;
        case 'settings': AIPOS.views.settings(main, store); break;
        default:         AIPOS.views.dashboard(main, store);
      }
    } catch (e) {
      console.error('[AIPOS] 描画エラー:', e);
      main.append(h('div', { class: 'card' },
        h('h2', {}, '⚠️ 画面の表示でエラーが起きました'),
        h('p', { class: 'mono muted' }, String(e.stack || e)),
        h('a', { href: '#/dashboard' }, 'ダッシュボードに戻る')));
    }
    window.scrollTo(0, 0);
  }
  AIPOS.rerender = route;

  window.addEventListener('hashchange', route);

  /* データ変更 → 画面自動更新(モーダル表示中はスキップして入力を守る) */
  store.on(() => {
    const modalOpen = document.querySelector('#modal-root .modal-overlay');
    if (!modalOpen) route();
  });

  /* ---- PWA ---- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('[AIPOS] SW登録スキップ:', e.message));
  }

  route();

})(window.AIPOS);
