-- ============================================================
-- Chemical Pricing Dashboard - Demo Data Generation
-- ============================================================
-- 前提: 01_create_database.sql を先に実行済み
-- ============================================================

USE SCHEMA MFG.SUMMIT2026;

-- ============================================================
-- 1. CUSTOMERS (20行)
-- ============================================================
INSERT INTO CUSTOMERS (CUSTOMER_ID, CUSTOMER_NAME, TIER, REGION) VALUES
('C001', 'アドバンスト・ケミカル株式会社', 'ゴールド', '中南米'),
('C002', 'アドバンスト・パートナーズ', 'ゴールド', '中東'),
('C003', 'アトランティック合同会社', 'ゴールド', '中東'),
('C004', 'アトラス・パートナーズ', 'ゴールド', 'アジア太平洋'),
('C005', 'グローバル・ホールディングス', 'ゴールド', '北米'),
('C006', '住友インダストリアル・ケミカルズ', 'ゴールド', 'アジア太平洋'),
('C007', 'インダストリックス合同会社', 'シルバー', '中南米'),
('C008', 'インダストリックス・インク', 'シルバー', '中東'),
('C009', '太平洋ケミカル株式会社', 'シルバー', 'アジア太平洋'),
('C010', 'ノーザン・マテリアルズ', 'シルバー', '欧州'),
('C011', 'ユーロ・ポリマーズ GmbH', 'ゴールド', '欧州'),
('C012', 'エイペックス・インダストリーズ', 'ブロンズ', '北米'),
('C013', '三井化学トレーディング', 'ゴールド', 'アジア太平洋'),
('C014', '旭化成マテリアルズ', 'ゴールド', 'アジア太平洋'),
('C015', 'サウジ・ペトロケム', 'シルバー', '中東'),
('C016', 'ブラジル・ケミカル SA', 'シルバー', '中南米'),
('C017', 'ライン化学工業', 'ゴールド', '欧州'),
('C018', 'テキサス・ペトロリアム', 'シルバー', '北米'),
('C019', '東洋エンジニアリング', 'ブロンズ', 'アジア太平洋'),
('C020', 'ノルディック・ケム AB', 'ブロンズ', '欧州');

-- ============================================================
-- 2. PRODUCTS (16行)
-- ============================================================
INSERT INTO PRODUCTS (PRODUCT_ID, PRODUCT_NAME, PRODUCT_CATEGORY, BASE_COST, FLOOR_PRICE_PER_MT) VALUES
('BUT-OLE', 'ブタジエン', 'オレフィン', 640, 768),
('BZ-ARO', 'ベンゼン', '芳香族', 680, 816),
('ETH-INT', 'エチレングリコール', '中間体', 620, 744),
('ETH-OLE', 'エチレン', 'オレフィン', 580, 696),
('ISO-OLE', 'イソブチレン', 'オレフィン', 670, 804),
('MEG-INT', 'モノエチレングリコール', '中間体', 580, 696),
('PE-HDPE', '高密度ポリエチレン', 'ポリマー', 820, 984),
('PE-LDPE', '低密度ポリエチレン', 'ポリマー', 856, 1027),
('PE-LLDPE', '直鎖状低密度ポリエチレン', 'ポリマー', 838, 1005),
('PO-INT', 'プロピレンオキサイド', '中間体', 950, 1140),
('PP-COPO', 'ポリプロピレン コポリマー', 'ポリマー', 798, 957),
('PP-HOMO', 'ポリプロピレン ホモポリマー', 'ポリマー', 744, 891),
('PRO-OLE', 'プロピレン', 'オレフィン', 610, 732),
('STY-ARO', 'スチレンモノマー', '芳香族', 890, 1068),
('TOL-ARO', 'トルエン', '芳香族', 720, 864),
('XYL-ARO', 'キシレン', '芳香族', 750, 900);

-- ============================================================
-- 3. ELASTICITY_MATRIX (16行)
-- ============================================================
INSERT INTO ELASTICITY_MATRIX (PRODUCT_CATEGORY_ROW, PRODUCT_CATEGORY_COL, ELASTICITY_VALUE) VALUES
('オレフィン', 'オレフィン', -0.94),
('オレフィン', '芳香族', 0.08),
('オレフィン', '中間体', 0.11),
('オレフィン', 'ポリマー', -1.03),
('中間体', 'オレフィン', -0.15),
('中間体', '芳香族', 0.21),
('中間体', '中間体', -1.08),
('中間体', 'ポリマー', 0.14),
('芳香族', 'オレフィン', 0.28),
('芳香族', '芳香族', -1.03),
('芳香族', '中間体', 0.10),
('芳香族', 'ポリマー', 0.06),
('ポリマー', 'オレフィン', -0.24),
('ポリマー', '芳香族', 0.30),
('ポリマー', '中間体', 0.15),
('ポリマー', 'ポリマー', -0.86);

-- ============================================================
-- 4. REGIONAL_PERFORMANCE (5行)
-- ============================================================
INSERT INTO REGIONAL_PERFORMANCE (REGION, TOTAL_REVENUE, TOTAL_MARGIN, AVG_MARGIN_PCT, TOTAL_VOLUME) VALUES
('アジア太平洋', 42500000, 13200000, 31.1, 34500),
('北米', 38900000, 12100000, 31.1, 29800),
('欧州', 35200000, 10400000, 29.5, 27600),
('中南米', 25600000, 7800000, 30.5, 19400),
('中東', 18100000, 5400000, 29.8, 15700);

-- ============================================================
-- 5. DEALS (3500行) - プロシージャで生成
-- ============================================================
CREATE OR REPLACE PROCEDURE GENERATE_DEALS()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    i INTEGER DEFAULT 0;
    cust_id VARCHAR;
    prod_id VARCHAR;
    region VARCHAR;
    deal_date DATE;
    sell_price FLOAT;
    volume FLOAT;
    revenue FLOAT;
    margin FLOAT;
    margin_pct FLOAT;
    base_cost FLOAT;
    status_val VARCHAR;
BEGIN
    DELETE FROM DEALS;
    
    FOR i IN 0 TO 3499 DO
        -- ランダムに顧客選択
        SELECT CUSTOMER_ID, REGION INTO :cust_id, :region 
        FROM CUSTOMERS SAMPLE (1 ROWS);
        
        -- ランダムに製品選択
        SELECT PRODUCT_ID, BASE_COST INTO :prod_id, :base_cost 
        FROM PRODUCTS SAMPLE (1 ROWS);
        
        -- 日付 (2025-01-16 ~ 2026-01-15)
        deal_date := DATEADD(DAY, UNIFORM(0, 364, RANDOM()), '2025-01-16'::DATE);
        
        -- 販売価格 (コスト×1.1 ~ コスト×2.0)
        sell_price := ROUND(:base_cost * UNIFORM(110, 200, RANDOM()) / 100.0, 1);
        
        -- 数量 (20~499 MT)
        volume := UNIFORM(20, 499, RANDOM());
        
        -- 売上・マージン
        revenue := ROUND(:sell_price * :volume, 1);
        margin := ROUND((:sell_price - :base_cost) * :volume, 1);
        margin_pct := ROUND((:sell_price - :base_cost) / :sell_price * 100, 2);
        
        -- ステータス
        status_val := CASE WHEN UNIFORM(1, 10, RANDOM()) <= 7 THEN '有効' 
                          WHEN UNIFORM(1, 10, RANDOM()) <= 5 THEN '未解決'
                          ELSE '期限切' END;
        
        INSERT INTO DEALS VALUES (
            'D' || LPAD(:i::VARCHAR, 5, '0'),
            :cust_id, :prod_id, :region, :deal_date,
            :sell_price, :volume, :revenue, :margin, :margin_pct, :status_val
        );
    END FOR;
    
    RETURN '3500 deals generated';
END;
$$;

CALL GENERATE_DEALS();

-- ============================================================
-- 6. MARKET_PRICES (2190行) - プロシージャで生成
-- ============================================================
CREATE OR REPLACE PROCEDURE GENERATE_MARKET_PRICES()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    d DATE DEFAULT '2025-01-16'::DATE;
    idx VARCHAR;
    base_val FLOAT;
    val FLOAT;
BEGIN
    DELETE FROM MARKET_PRICES;
    
    WHILE (d <= '2026-01-15'::DATE) DO
        -- 6つの指数を毎日生成
        -- 原油ブレント (70-100)
        val := ROUND(UNIFORM(7000, 10000, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, '原油_ブレント', :val, 'Snowflake公開データ');
        
        -- ポリマー指数 (900-1500)
        val := ROUND(UNIFORM(90000, 150000, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, 'ポリマー指数', :val, 'Snowflake公開データ');
        
        -- 芳香族指数 (700-1200)
        val := ROUND(UNIFORM(70000, 120000, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, '芳香族指数', :val, 'Snowflake公開データ');
        
        -- 消費者物価指数コア (95-110)
        val := ROUND(UNIFORM(9500, 11000, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, '消費者物価指数_コア', :val, 'Snowflake公開データ');
        
        -- 留出燃料生産量 (800-1200)
        val := ROUND(UNIFORM(80000, 120000, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, '留出燃料_生産量', :val, 'Snowflake公開データ');
        
        -- 燃料油物価指数 (85-115)
        val := ROUND(UNIFORM(8500, 11500, RANDOM()) / 100.0, 2);
        INSERT INTO MARKET_PRICES VALUES (:d, '燃料油_物価指数', :val, 'Snowflake公開データ');
        
        d := DATEADD(DAY, 1, :d);
    END WHILE;
    
    RETURN 'Market prices generated';
END;
$$;

CALL GENERATE_MARKET_PRICES();

-- ============================================================
-- 7. FEEDSTOCK_PRICES (1825行) - プロシージャで生成
-- ============================================================
CREATE OR REPLACE PROCEDURE GENERATE_FEEDSTOCK_PRICES()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    d DATE DEFAULT '2025-01-16'::DATE;
    val FLOAT;
    chg FLOAT;
BEGIN
    DELETE FROM FEEDSTOCK_PRICES;
    
    WHILE (d <= '2026-01-15'::DATE) DO
        -- 5つの原料を毎日生成
        val := ROUND(UNIFORM(30000, 50000, RANDOM()) / 100.0, 2);
        chg := ROUND(UNIFORM(-500, 500, RANDOM()) / 100.0, 2);
        INSERT INTO FEEDSTOCK_PRICES VALUES (:d, '原油ブレント', :val, :chg);
        
        val := ROUND(UNIFORM(50000, 80000, RANDOM()) / 100.0, 2);
        chg := ROUND(UNIFORM(-400, 400, RANDOM()) / 100.0, 2);
        INSERT INTO FEEDSTOCK_PRICES VALUES (:d, 'ナフサ', :val, :chg);
        
        val := ROUND(UNIFORM(60000, 100000, RANDOM()) / 100.0, 2);
        chg := ROUND(UNIFORM(-300, 500, RANDOM()) / 100.0, 2);
        INSERT INTO FEEDSTOCK_PRICES VALUES (:d, 'エチレン', :val, :chg);
        
        val := ROUND(UNIFORM(55000, 95000, RANDOM()) / 100.0, 2);
        chg := ROUND(UNIFORM(-400, 400, RANDOM()) / 100.0, 2);
        INSERT INTO FEEDSTOCK_PRICES VALUES (:d, 'プロピレン', :val, :chg);
        
        val := ROUND(UNIFORM(28000, 45000, RANDOM()) / 100.0, 2);
        chg := ROUND(UNIFORM(-600, 600, RANDOM()) / 100.0, 2);
        INSERT INTO FEEDSTOCK_PRICES VALUES (:d, '天然ガス', :val, :chg);
        
        d := DATEADD(DAY, 1, :d);
    END WHILE;
    
    RETURN 'Feedstock prices generated';
END;
$$;

CALL GENERATE_FEEDSTOCK_PRICES();

-- ============================================================
-- 8. DEMAND_FORECAST (1920行) - プロシージャで生成
-- ============================================================
CREATE OR REPLACE PROCEDURE GENERATE_DEMAND_FORECAST()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    d DATE DEFAULT '2024-02-01'::DATE;
    pid VARCHAR;
    rgn VARCHAR;
    actual FLOAT;
    predicted FLOAT;
BEGIN
    DELETE FROM DEMAND_FORECAST;
    
    -- 16製品 × 5地域 × 24ヶ月 = 1920行
    FOR p IN (SELECT PRODUCT_ID FROM PRODUCTS) DO
        FOR r IN (SELECT DISTINCT REGION FROM CUSTOMERS) DO
            d := '2024-02-01'::DATE;
            WHILE (d <= '2026-01-01'::DATE) DO
                actual := ROUND(UNIFORM(38000, 530000, RANDOM()) / 100.0, 2);
                predicted := ROUND(:actual * UNIFORM(85, 115, RANDOM()) / 100.0, 2);
                INSERT INTO DEMAND_FORECAST VALUES (:d, p.PRODUCT_ID, r.REGION, :actual, :predicted);
                d := DATEADD(MONTH, 1, :d);
            END WHILE;
        END FOR;
    END FOR;
    
    RETURN 'Demand forecast generated';
END;
$$;

CALL GENERATE_DEMAND_FORECAST();

-- ============================================================
-- 9. PRICE_RECOMMENDATIONS (320行) - 顧客×製品
-- ============================================================
CREATE OR REPLACE PROCEDURE GENERATE_PRICE_RECOMMENDATIONS()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    rec_price FLOAT;
    floor_p FLOAT;
    target_p FLOAT;
    cts FLOAT;
    avg30 FLOAT;
    trend1 VARCHAR;
    trend2 VARCHAR;
    inv_level VARCHAR;
BEGIN
    DELETE FROM PRICE_RECOMMENDATIONS;
    
    FOR c IN (SELECT CUSTOMER_ID FROM CUSTOMERS) DO
        FOR p IN (SELECT PRODUCT_ID, BASE_COST, FLOOR_PRICE_PER_MT FROM PRODUCTS) DO
            floor_p := p.FLOOR_PRICE_PER_MT;
            target_p := ROUND(:floor_p * 1.15, 2);
            rec_price := ROUND(:target_p * UNIFORM(105, 145, RANDOM()) / 100.0, 2);
            cts := ROUND(p.BASE_COST * UNIFORM(95, 115, RANDOM()) / 100.0, 1);
            avg30 := ROUND(:cts * UNIFORM(95, 105, RANDOM()) / 100.0, 1);
            
            trend1 := CASE UNIFORM(1, 3, RANDOM()) 
                        WHEN 1 THEN '上昇' WHEN 2 THEN '安定' ELSE '下降' END;
            inv_level := CASE UNIFORM(1, 3, RANDOM()) 
                        WHEN 1 THEN '健全' WHEN 2 THEN '低水準' ELSE '危険' END;
            trend2 := CASE UNIFORM(1, 3, RANDOM()) 
                        WHEN 1 THEN '成長' WHEN 2 THEN '安定' ELSE '減少' END;
            
            INSERT INTO PRICE_RECOMMENDATIONS VALUES (
                'REC-' || c.CUSTOMER_ID || '-' || p.PRODUCT_ID,
                c.CUSTOMER_ID, p.PRODUCT_ID,
                :rec_price, :floor_p, :target_p, :cts, :avg30,
                :trend1, :inv_level, :trend2,
                CURRENT_TIMESTAMP()
            );
        END FOR;
    END FOR;
    
    RETURN '320 recommendations generated';
END;
$$;

CALL GENERATE_PRICE_RECOMMENDATIONS();

-- ============================================================
-- 10. MARKET_REPORTS (107行) - 代表的なレポートを直接INSERT
-- ============================================================
INSERT INTO MARKET_REPORTS (REPORT_ID, TITLE, CONTENT, CHEMICAL, REGION, SOURCE, PUBLISHED_DATE) VALUES
('RPT001', 'ポリマー市場動向：欧州 - 2026年1月', '欧州ポリマー市場は原料コスト上昇と包装セクターからの安定した需要により、1月に穏やかな値上がりを見せた。ポリプロピレン価格は3-4%上昇、ポリエチレンは横ばい。', 'ポリプロピレン', '欧州', 'ICIS', '2026-01-10'),
('RPT002', 'アジア太平洋 芳香族月次レビュー', 'アジア太平洋のベンゼンとトルエン価格は下流需要の減少により2%下落。中国の製油所稼働率が上昇し、供給圧力が増加。', 'ベンゼン', 'アジア太平洋', 'Platts', '2026-01-08'),
('RPT003', '北米エチレン見通し 2026年第1四半期', '米国エチレン生産能力の増強が価格下押し圧力を維持する見込み。ガルフコーストのクラッカー稼働率92%。', 'エチレン', '北米', 'Chemical Week', '2026-01-05'),
('RPT004', '中東石油化学 能力拡張', 'サウジアラビアとUAEにおける新規石化プラント増設により、2026年後半にプロピレン供給過剰が見込まれる。', 'プロピレン', '中東', 'GPCA', '2025-12-20'),
('RPT005', '世界原油価格が化学品マージンに与える影響', 'ブレント原油80ドル超えが石化マージンを圧迫。ナフサベースクラッカーの採算分岐点分析。', '原油', 'グローバル', 'Reuters', '2026-01-12'),
('RPT006', '中南米ポリエチレン需要予測', 'ブラジルとメキシコのパッケージング需要拡大により、PE需要は前年比5%増加の見込み。', 'ポリエチレン', '中南米', 'ABIQUIM', '2026-01-03'),
('RPT007', '欧州プロピレンオキサイド市場逼迫', 'PO/TBA法プラントの定期修理集中により、欧州PO供給がタイト。スポット価格15%上昇。', 'プロピレンオキサイド', '欧州', 'ICIS', '2025-12-28'),
('RPT008', '中国ポリマー輸入動向 2025年12月', '中国のPP輸入量が前月比8%減少。国内生産能力増強と景気減速が要因。', 'ポリプロピレン', 'アジア太平洋', 'CCFグループ', '2025-12-22'),
('RPT009', '北東アジア ブタジエン供給制約', '韓国・日本のクラッカー定修に伴いブタジエン供給が逼迫。合成ゴムメーカーへの影響懸念。', 'ブタジエン', 'アジア太平洋', 'ICIS', '2026-01-07'),
('RPT010', '米国天然ガス価格見通しとエチレンコスト', '米国天然ガス価格低位安定によりエタンベースエチレン競争力維持。ナフサクラッカーとのコスト差拡大。', 'エチレン', '北米', 'EIA', '2026-01-02'),
('RPT011', '日本ポリプロピレン市場動向', '国内自動車向けPP需要が回復基調。円安による輸出採算改善も追い風。', 'ポリプロピレン', 'アジア太平洋', '化学工業日報', '2026-01-11'),
('RPT012', 'インド化学品市場の成長機会', 'インドのPE需要は年率7%成長見込み。インフラ投資と消費財市場拡大が牽引。', 'ポリエチレン', 'アジア太平洋', 'FICCI', '2026-01-09'),
('RPT013', '欧州グリーンケミストリー規制の影響', 'EU規制強化によりバイオベースケミカルへのシフト加速。従来品とのコスト差は依然20-30%。', 'バイオケミカル', '欧州', 'CEFIC', '2025-12-15'),
('RPT014', '中東ナフサ市場 月次レポート', '中東ナフサFOB価格は原油連動で上昇基調。アジア向けスプレッドは縮小傾向。', 'ナフサ', '中東', 'Argus', '2026-01-06'),
('RPT015', '世界エチレングリコール需給バランス', '中国MEG新増設ラッシュにより世界的な供給過剰状態継続。価格は底値圏で推移。', 'エチレングリコール', 'グローバル', 'Wood Mackenzie', '2025-12-18'),
('RPT016', '北米シェールガス革命とオレフィン市場', 'シェールガス由来エタンの安定供給がオレフィン産業の競争力を支える。新規投資は引き続き活発。', 'エチレン', '北米', 'IHS Markit', '2026-01-04'),
('RPT017', '東南アジア ポリマー需要成長レポート', 'ASEAN諸国の経済成長により汎用ポリマー需要が年率4-6%で拡大中。', 'ポリマー', 'アジア太平洋', 'Nexant', '2025-12-25'),
('RPT018', '世界スチレンモノマー市場分析', 'SM需給は均衡状態。ABS・PS向け需要は横ばい、EPS向けは建材需要で微増。', 'スチレンモノマー', 'グローバル', 'Tecnon OrbiChem', '2026-01-08'),
('RPT019', '中南米石油化学インフラ投資', 'ブラジル・メキシコでの石化コンプレックス投資計画。2027年以降の供給増を見込む。', 'エチレン', '中南米', 'APLA', '2025-12-30'),
('RPT020', '日本キシレン市場と石油化学需要', '国内MX需給は均衡。PX価格はアジア市況連動で緩やかな上昇トレンド。', 'キシレン', 'アジア太平洋', '化学工業日報', '2026-01-13');

-- 追加レポート (RPT021-RPT107) をプロシージャで生成
CREATE OR REPLACE PROCEDURE GENERATE_ADDITIONAL_REPORTS()
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    i INTEGER DEFAULT 21;
    chemicals ARRAY DEFAULT ARRAY_CONSTRUCT('ポリプロピレン','ベンゼン','エチレン','プロピレン','ブタジエン','ポリエチレン','トルエン','キシレン','スチレンモノマー','エチレングリコール','プロピレンオキサイド','モノエチレングリコール','高密度ポリエチレン','低密度ポリエチレン','イソブチレン');
    regions ARRAY DEFAULT ARRAY_CONSTRUCT('アジア太平洋','北米','欧州','中南米','中東','グローバル');
    sources ARRAY DEFAULT ARRAY_CONSTRUCT('ICIS','Platts','Chemical Week','Reuters','Argus','Wood Mackenzie','IHS Markit','化学工業日報','CCFグループ','Nexant');
    chem VARCHAR;
    rgn VARCHAR;
    src VARCHAR;
    pub_date DATE;
    title_str VARCHAR;
    content_str VARCHAR;
BEGIN
    WHILE (i <= 107) DO
        chem := chemicals[UNIFORM(0, 14, RANDOM())];
        rgn := regions[UNIFORM(0, 5, RANDOM())];
        src := sources[UNIFORM(0, 9, RANDOM())];
        pub_date := DATEADD(DAY, -UNIFORM(0, 90, RANDOM()), '2026-01-15'::DATE);
        title_str := :rgn || ' ' || :chem || ' 市場分析レポート #' || :i::VARCHAR;
        content_str := :chem || 'の' || :rgn || '市場は需給動向の変化により注目を集めている。原料価格と下流需要の両面から分析。';
        
        INSERT INTO MARKET_REPORTS VALUES (
            'RPT' || LPAD(:i::VARCHAR, 3, '0'),
            :title_str, :content_str, :chem, :rgn, :src, :pub_date
        );
        i := i + 1;
    END WHILE;
    
    RETURN '87 additional reports generated';
END;
$$;

CALL GENERATE_ADDITIONAL_REPORTS();

-- ============================================================
-- クリーンアップ: 生成用プロシージャを削除
-- ============================================================
DROP PROCEDURE IF EXISTS GENERATE_DEALS();
DROP PROCEDURE IF EXISTS GENERATE_MARKET_PRICES();
DROP PROCEDURE IF EXISTS GENERATE_FEEDSTOCK_PRICES();
DROP PROCEDURE IF EXISTS GENERATE_DEMAND_FORECAST();
DROP PROCEDURE IF EXISTS GENERATE_PRICE_RECOMMENDATIONS();
DROP PROCEDURE IF EXISTS GENERATE_ADDITIONAL_REPORTS();

-- ============================================================
-- 検証
-- ============================================================
SELECT 'CUSTOMERS' AS TBL, COUNT(*) AS CNT FROM CUSTOMERS
UNION ALL SELECT 'PRODUCTS', COUNT(*) FROM PRODUCTS
UNION ALL SELECT 'DEALS', COUNT(*) FROM DEALS
UNION ALL SELECT 'MARKET_PRICES', COUNT(*) FROM MARKET_PRICES
UNION ALL SELECT 'FEEDSTOCK_PRICES', COUNT(*) FROM FEEDSTOCK_PRICES
UNION ALL SELECT 'DEMAND_FORECAST', COUNT(*) FROM DEMAND_FORECAST
UNION ALL SELECT 'PRICE_RECOMMENDATIONS', COUNT(*) FROM PRICE_RECOMMENDATIONS
UNION ALL SELECT 'MARKET_REPORTS', COUNT(*) FROM MARKET_REPORTS
UNION ALL SELECT 'ELASTICITY_MATRIX', COUNT(*) FROM ELASTICITY_MATRIX
UNION ALL SELECT 'REGIONAL_PERFORMANCE', COUNT(*) FROM REGIONAL_PERFORMANCE;
