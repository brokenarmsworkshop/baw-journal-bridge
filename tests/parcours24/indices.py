"""Contrôles hors corpus des suggestions, sans choix implicite."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html=Path('docs/24/Rencontre.html').read_text()
cases=[
    ('Évaluer un LLM','domain','IA locale',False),
    ('Évaluer un LLM en local','domain','IA locale',True),
    ('Comparer des données publiques','domain','Ingénierie des données',False),
    ('Maquette de bâtiment','domain','Modélisme naval',False),
    ('Des robots agricoles','domain','Robotique éducative',False),
    ('Ouvrir un salon de thé','domain','Aménagement intérieur',False),
    ('Ouvrir un salon de thé','domain','Services de proximité',True),
    ('Mon salon est à réaménager','domain','Salons et foires',False),
    ('Un club de lecture','domain','Pratiques sportives',False),
    ('Créer un atelier dans l’Hérault','domain','Autisme et inclusion',False),
    ('Je travaille sans robots ni simulateur','what','Simulateur',False),
    ('Je travaille 🚫 robots ni simulateur + un podcast','what','Podcast',True),
    ('Une application de randonnée hors ligne','what','Application de randonnée hors ligne',True),
    ('Assistant de recherche sans réseau','what','Assistant de recherche sans réseau',True),
    ('Application interne sans code','what','Application interne sans code',True),
    ('Sans robotique, simuler un trajet','what','Simulateur',True),
    ('Je prépare une étude sans robots et sans simulateur','domain','Robotique',False),
    ('Une étude sans robotique', 'domain', 'Robotique', False),
    ('Une étude 🚫 robotique + cartographie', 'domain', 'Robotique', False),
    ('Une enquête sans carte interactive', 'what', 'Carte interactive', False),
    ('Je souhaite un atelier, pas de simulateur', 'what', 'Simulateur', False),
    ('Un podcasting hebdomadaire', 'what', 'Podcast', False),
    ('Un nouveau projet de ROBOTIQUE.', 'domain', 'Robotique', True),
    ('Cartographier les fontaines de la ville', 'what', 'Carte interactive', True),
    ('Je veux ouvrir un salon de the', 'what', 'Salon de thé', True),
    ('Je prépare une galerie virtuelle', 'what', 'Galerie virtuelle', True),
    ('Le club souhaite organiser une soirée de poésie', 'what', 'Événement', True),
    ('Je cherche à réunir les habitants du quartier', 'what', 'Événement', True),
]
with sync_playwright() as pw:
    for engine in ('chromium','firefox'):
        browser=pw.firefox.launch() if engine=='firefox' else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page()
        page.route('https://bridge.test/**',lambda route:route.fulfill(body=html,content_type='text/html'))
        page.goto('https://bridge.test/')
        page.click('#directIdea')
        for text,field,label,expected in cases:
            result=page.evaluate('([key,text])=>readingSuggestions(key,text)',[field,text])
            assert len(result)<=3 and (label in result)==expected,(text,result)
        page.fill('#ideaText','Cartographier les fontaines de la ville')
        assert page.evaluate("""() => {
            const q=prompts.find(q=>q[0]==='what');
            return optionsFor(q).includes('Carte interactive')&&!listFor('what').includes('Carte interactive');
        }""")
        assert page.evaluate("JSON.stringify(auditTree()).includes('Grille d’évaluation')")
        print(engine,'PASS',flush=True)
        browser.close()
