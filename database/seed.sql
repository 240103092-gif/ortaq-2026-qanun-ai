
-- 1. Бастапқы құқықтық бағыттарды енгізу
INSERT INTO legal_categories (category_name, description)
VALUES
    ('Еңбек құқығы', 'Еңбек қатынастары'),
    ('Азаматтық құқық', 'Азаматтық және мүліктік қатынастар'),
    ('Қылмыстық құқық', 'Қылмыстық құқық бұзушылықтар'),
    ('Әкімшілік құқық', 'Әкімшілік құқықтық қатынастар'),
    ('Тұтынушылардың құқықтары', 'Тұтынушыларды қорғау'),
    ('Студенттердің құқықтары', 'Білім алушылардың құқықтары')

-- Қайталанатын бағыттарды енгізбеу
ON CONFLICT (category_name) DO NOTHING;

-- 2. Еңбек кодексін деректер базасына енгізу
INSERT INTO legal_documents (
    category_id,
    title,
    source_url
)
SELECT
    category_id,
    'Қазақстан Республикасының Еңбек кодексі',
    'https://adilet.zan.kz/kaz/docs/K1500000414'
FROM legal_categories
WHERE category_name = 'Еңбек құқығы'

-- Құжаттың бұрын енгізілгенін тексеру
AND NOT EXISTS (
    SELECT 1
    FROM legal_documents
    WHERE source_url = 'https://adilet.zan.kz/kaz/docs/K1500000414'
);
