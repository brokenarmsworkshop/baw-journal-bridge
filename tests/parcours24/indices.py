"""Contrôles hors corpus des suggestions, sans choix implicite."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html=Path('docs/24/Rencontre.html').read_text()
cases=[
    ('Échanger entre aidants','domain','Proches aidants',True),
    ('Lutter contre les discriminations au logement','domain','Lutte contre les discriminations',True),
    ('Prévenir la transphobie dans les associations','domain','Lutte contre les discriminations',True),
    ('Créer une équipe de jeunes','domain','Égalité femmes-hommes',False),
    ('Discuter de mes vacances','domain','Handicap et inclusion',False),
    ('Réhabiliter une tourbière','domain','Zones humides',True),
    ('Planter des haies avec les habitants','what','Chantier participatif',True),
    ('Soutenir des retraités et des étudiants','domain','Lien intergénérationnel',True),
    ('Découverte des corridors écologiques','domain','Continuités écologiques',True),
    ('Comparer des trajets en bus à batteries','what','Guide pratique',False),
    ('Comparer plusieurs batteries','what','Guide pratique',True),
    ('Comparer les escales de navires à batteries','what','Simulateur',True),
    ('Témoignages du siècle dernier','domain','Histoire sociale',True),
    ('Envoyer des récits depuis mon téléphone','domain','Histoire locale',False),
    ('Des histoires pour sensibiliser à la nature','domain','Éducation à l’environnement',True),
    ('Prévoir les pics de particules fines','domain','Sciences de l’atmosphère',True),
    ('Ma condition physique','domain','Physique',False),
    ('Illustrer un phénomène en cours de physique','domain','Physique',True),
    ('Inventorier la flore de la vallée','what','Atlas',True),
    ('Classer les archives sans atlas','what','Atlas',False),
    ('Comparer des fournisseurs sans guide pratique','what','Guide pratique',False),
    ('Étudier les cycles du café','domain','Agroforesterie',False),
    ('Créer une affiche sur le café. Étudier les cultures','domain','Agroforesterie',False),
    ('Suivre les niveaux des lacs','domain','Eau et milieux aquatiques',True),
    ('Observer chaque semaine les oiseaux du port','what','Carnet de suivi',True),
    ('Suivre mon activité sans tableau de bord','what','Tableau de bord',False),
    ('Comparer sans simulateur','what','Simulateur',False),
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
        for expression,first in [
            ('Planifier mes rendez-vous','Agenda'),
            ('Planifier les jalons','Feuille de route'),
            ('Planifier les dépendances','Diagramme de Gantt'),
            ('Planifier qui fait quoi','Plan d’action'),
            ('Planifier les permanences','Planning de ressources'),
            ('Planifier le suivi des tâches','Tableau Kanban'),
            ('Une roadmap','Feuille de route')]:
            page.evaluate("loadIdea(null)")
            page.fill('#ideaText',expression)
            page.evaluate("goQuestion('what')")
            assert page.locator('#options button').first.text_content()==first,expression
            assert not page.evaluate("listFor('what').length")
            assert first in page.inner_text('#clue')
            page.locator('#options button').first.click()
            assert page.evaluate("listFor('what')")==[first]
        assert page.evaluate("planningChoices('Planifier').map(x=>x[0])")==['Agenda','Feuille de route','Diagramme de Gantt','Plan d’action']
        assert page.evaluate("planningChoices('Planifier sans Gantt').every(x=>x[0]!=='Diagramme de Gantt')")
        assert page.evaluate("planningChoices('Je ne veux pas de planning').length===0")
        page.evaluate("loadIdea(null)")
        assert page.evaluate("""topics.every(t=>t[3].every(title=>
          readingSuggestions('domain',title).includes(t[1])&&readingSuggestions('what',title).includes(title)))""")
        page.fill('#ideaText','Cartographier les fontaines de la ville')
        assert page.evaluate("""() => {
            const q=prompts.find(q=>q[0]==='what');
            return optionsFor(q).includes('Carte interactive')&&!listFor('what').includes('Carte interactive');
        }""")
        assert page.evaluate("JSON.stringify(auditTree()).includes('Grille d’évaluation')")
        print(engine,'PASS',flush=True)
        browser.close()
