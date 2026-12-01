
-- QANUN AI деректер базасы

-- 1. Құқықтық бағыттарды сақтау
CREATE TABLE IF NOT EXISTS legal_categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(150) NOT NULL UNIQUE,
    description TEXT
);

-- 2. Қазақстан Республикасының заңдары мен кодекстерін сақтау
CREATE TABLE IF NOT EXISTS legal_documents (
    document_id SERIAL PRIMARY KEY,
    category_id INT REFERENCES legal_categories(category_id),
    title VARCHAR(300) NOT NULL,
    source_url TEXT NOT NULL,
    updated_at DATE
);

-- 3. Заң баптарын және олардың түсіндірмелерін сақтау
CREATE TABLE IF NOT EXISTS legal_articles (
    article_id SERIAL PRIMARY KEY,
    document_id INT NOT NULL
        REFERENCES legal_documents(document_id),
    article_number VARCHAR(30) NOT NULL,
    article_title VARCHAR(300),
    article_text TEXT NOT NULL,
    explanation TEXT,

    -- Бір құжатта бір бап қайталанбауы керек
    UNIQUE (document_id, article_number)
);

-- 4. Күнделікті өмірдегі құқықтық жағдайларды сақтау
CREATE TABLE IF NOT EXISTS legal_cases (
    case_id SERIAL PRIMARY KEY,
    article_id INT REFERENCES legal_articles(article_id),
    situation TEXT NOT NULL,
    recommended_action TEXT,
    responsibility TEXT
);
