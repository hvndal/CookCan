#!/usr/bin/env python3
"""App Store text for every storefront language. Edit here, then run: python3 store/metadata.py
Checks Apple's limits and wasted keywords, then writes ../store.config.json for `eas metadata:push`."""
import json, os, re, sys

SITE = os.environ.get('COOKCAN_SITE', 'https://REPLACE-WITH-YOUR-SITE')
EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
L = {}

def add(code, title, sub, keywords, promo, hook, how, points, plans, news):
    L[code] = dict(title=title, subtitle=sub, keywords=keywords, promo=promo, news=news,
                   description='\n\n'.join([hook, how, '\n'.join('• ' + p for p in points), plans + '\n' + EULA]))

# ---------- English: four storefronts, four different sets ----------
add('en-US', 'CookCan: Fridge Recipe Scanner', 'Cook meals with what you have',
    'ingredients,ai,generator,pantry,leftovers,dinner,ideas,food,photo,chef,healthy,easy,keto,snap',
    'Take one photo of your fridge. CookCan names the food, then shows the dinners you can cook tonight with what is already there. Your first 3 scans are free.',
    'Take a photo of your fridge and see the dinners already inside it.',
    'CookCan names the food in your photo. You tap what you want to use, pick a cuisine and a time, and get dishes you can cook now, each with exact amounts and clear steps. If a dish is one ingredient short, it says which one.',
    ['One photo instead of typing a list. Typing works too, and never uses a scan.',
     'Dishes you can make right now come first. No long shopping list.',
     '13 diets, including keto, carnivore, vegetarian, vegan, pescatarian, gluten-free, halal and kosher.',
     'Leave out nuts, eggs, fish, shellfish, soy, sesame, pork or alcohol.',
     '11 cuisines, from Italian and Mexican to Thai and Korean.',
     'Step-by-step cooking in large type, with timers built into the steps.',
     'Change the servings and every amount changes with them.',
     'Save the dishes you love. Add what is missing to your grocery list.',
     'No ads.'],
    'Your first 3 scans are free. After that, choose a plan by how often you cook: monthly, 6 months or yearly. Plans renew until you cancel in Settings. Recipes are written by AI, so always check labels if you have an allergy.\nTerms:',
    'The first version of CookCan. Scan your fridge and cook what you find.')

add('en-CA', 'CookCan: Fridge to Supper', 'Scan food, get recipe ideas',
    'ingredient,pantry,leftover,grocery,generator,ai,dinner,meal,maker,photo,quick,healthy,family,keto',
    'Supper is already in your fridge. Take one photo, pick what to use, and cook it step by step. No extra trip to the grocery store. Your first 3 scans are free.',
    'Supper is already in your fridge. One photo shows you what it could be.',
    'CookCan names the food in your photo. Tap what you want to use up, choose a cuisine and a time, and get dishes you can cook now, with cups or grams, whichever your phone uses.',
    ['One photo instead of typing a list. Typing works too, and never uses a scan.',
     'Use up what you bought before it goes to waste.',
     'Dishes you can make right now come first. If one thing is missing, you see which.',
     '13 diets, including keto, carnivore, vegetarian, gluten-free, dairy-free and halal.',
     'Leave out nuts, eggs, fish, shellfish, soy, sesame, pork or alcohol.',
     '11 cuisines for every craving.',
     'Large, clear steps with timers built in.',
     'Your favourites, saved. Your grocery list, one tap away.',
     'In English and Canadian French. No ads.'],
    'Your first 3 scans are free. After that, choose a plan by how often you cook: monthly, 6 months or yearly. Plans renew until you cancel in Settings. Recipes are written by AI, so always check labels if you have an allergy.\nTerms:',
    'The first version of CookCan. Scan your fridge and cook what you find.')

add('en-GB', 'CookCan: What Can I Cook?', 'Fridge scan to recipe, by AI',
    'ingredients,leftovers,dinner,tea,ideas,meals,cupboard,food,waste,generator,easy,quick,vegan,cooking',
    'What’s for tea? Take one photo of your fridge and find out. CookCan turns what you’ve got in into proper dinners, step by step. Your first 3 scans are free.',
    'What’s for tea? Take one photo of your fridge and find out.',
    'CookCan names the food it sees. Tick what you want to use, choose a cuisine and a time, and get dishes you can cook now, in grams and Celsius, with clear steps. If a dish is one ingredient short, it tells you which.',
    ['One photo instead of typing a list. Typing works too, and never uses a scan.',
     'Use up what’s in the fridge before it ends up in the bin.',
     'Dishes you can make right now come first. No special trip to the shops.',
     '13 diets, including vegetarian, vegan, pescatarian, gluten-free, high-protein and halal.',
     'Leave out nuts, eggs, fish, shellfish, soya, sesame, pork or alcohol.',
     '11 cuisines, so midweek never tastes the same twice.',
     'Large, clear steps with timers built in.',
     'Change the servings and every amount follows.',
     'Save your favourites and keep a shopping list. No ads.'],
    'Your first 3 scans are free. After that, choose a plan by how often you cook: monthly, 6 months or yearly. Plans renew until you cancel in Settings. Recipes are written by AI, so always check labels if you have an allergy.\nTerms:',
    'The first version of CookCan. Scan your fridge and cook what you find.')

# Australia also reads the en-GB keywords, so this set covers different words.
add('en-AU', 'CookCan: Recipes From Fridge', 'Snap, pick and cook tonight',
    'recipe,meal,maker,ingredient,scanner,pantry,leftover,planner,healthy,family,vegetarian,protein',
    'Dinner’s sorted. Take one photo of your fridge, pick what to use and cook it step by step, with no extra trip to the shops. Your first 3 scans are free.',
    'Dinner’s sorted. Take one photo of your fridge and cook what’s in it.',
    'CookCan names the food in your photo. Tap what you want to use, choose a cuisine and a time, and get dishes you can cook now, in grams and Celsius. If a dish is one ingredient short, it tells you which.',
    ['One photo instead of typing a list. Typing works too, and never uses a scan.',
     'Dishes you can make right now come first. No extra trip to the shops.',
     '13 diets, including high-protein, carnivore, low-carb, vegetarian, gluten-free and halal.',
     'Leave out nuts, eggs, fish, shellfish, soy, sesame, pork or alcohol.',
     '11 cuisines, from Greek and Thai to Mexican and Korean.',
     'Large, clear steps with timers built in.',
     'Change the servings and every amount follows.',
     'Save your favourites and keep a shopping list. No ads.'],
    'Your first 3 scans are free. After that, choose a plan by how often you cook: monthly, 6 months or yearly. Plans renew until you cancel in Settings. Recipes are written by AI, so always check labels if you have an allergy.\nTerms:',
    'The first version of CookCan. Scan your fridge and cook what you find.')

# ---------- French ----------
add('fr-FR', 'CookCan : recettes du frigo', 'Une photo et le dîner est prêt',
    'recette,ingrédients,cuisine,ia,restes,repas,idée,menu,scanner,placard,gaspi,facile,rapide,régime',
    'Une photo de ton frigo suffit. CookCan reconnaît les aliments et propose les plats à cuisiner ce soir avec ce que tu as. Tes 3 premiers scans sont offerts.',
    'Photographie ton frigo et découvre les dîners qui s’y cachent.',
    'CookCan reconnaît les aliments sur la photo. Tu touches ceux à utiliser, tu choisis une cuisine et un temps, et tu obtiens des plats réalisables tout de suite, avec les quantités exactes et des étapes claires. S’il manque un ingrédient, il te dit lequel.',
    ['Une photo au lieu d’une liste à taper. Tu peux aussi écrire, sans utiliser de scan.',
     'D’abord les plats que tu peux faire maintenant, sans passer au magasin.',
     'Tes restes finissent dans l’assiette, pas à la poubelle.',
     '13 régimes, dont végétarien, végan, pescétarien, sans gluten, keto, carnivore, halal et casher.',
     'Écarte noix, œufs, poisson, crustacés, soja, sésame, porc ou alcool.',
     '11 cuisines du monde.',
     'Des étapes en grand, avec minuteurs intégrés.',
     'Change le nombre de personnes, les quantités suivent.',
     'Favoris et liste de courses. Sans publicité.'],
    'Tes 3 premiers scans sont offerts. Ensuite, choisis une formule selon ton rythme : 1 mois, 6 mois ou 1 an. L’abonnement se renouvelle jusqu’à son annulation dans Réglages. Les recettes sont rédigées par une IA : en cas d’allergie, vérifie toujours les étiquettes.\nConditions :',
    'Première version de CookCan. Scanne ton frigo et cuisine ce qu’il contient.')

add('fr-CA', 'CookCan : souper du frigo', 'Recettes avec ce que tu as',
    'recette,ingrédients,ia,restants,repas,idées,garde-manger,épicerie,photo,scan,facile,rapide,lunch',
    'Le souper est déjà dans ton frigo. Prends une photo, choisis quoi utiliser et cuisine étape par étape, sans détour à l’épicerie. Tes 3 premiers scans sont gratuits.',
    'Le souper est déjà dans ton frigo. Une photo te montre quoi en faire.',
    'CookCan reconnaît les aliments sur la photo. Tu touches ceux à passer, tu choisis une cuisine et un temps, et tu obtiens des plats faisables tout de suite. S’il manque un ingrédient, il te dit lequel.',
    ['Une photo au lieu d’une liste à taper. Tu peux aussi écrire, sans utiliser de scan.',
     'Passe tes restants avant qu’ils se perdent.',
     'D’abord les plats que tu peux faire maintenant, sans détour à l’épicerie.',
     '13 régimes, dont végétarien, carnivore, sans gluten, sans produits laitiers, keto et halal.',
     'Écarte noix, œufs, poisson, fruits de mer, soya, sésame, porc ou alcool.',
     '11 cuisines du monde.',
     'Des étapes en gros caractères, avec minuteries intégrées.',
     'Tes favoris et ta liste d’épicerie au même endroit.',
     'En français d’ici et en anglais. Sans publicité.'],
    'Tes 3 premiers scans sont gratuits. Ensuite, choisis un forfait selon ton rythme : 1 mois, 6 mois ou 1 an. L’abonnement se renouvelle jusqu’à son annulation dans Réglages. Les recettes sont rédigées par une IA : en cas d’allergie, vérifie toujours les étiquettes.\nConditions :',
    'Première version de CookCan. Scanne ton frigo et cuisine ce qu’il contient.')

# ---------- German ----------
add('de-DE', 'CookCan: Kühlschrank Rezepte', 'Foto machen, Gericht kochen',
    'ki,zutaten,essen,reste,scanner,resteverwertung,abendessen,ideen,schnell,einfach,gesund,vegan',
    'Ein Foto vom Kühlschrank genügt. CookCan erkennt die Zutaten und zeigt, was du heute Abend daraus kochen kannst. Die ersten 3 Scans sind gratis.',
    'Fotografiere deinen Kühlschrank und sieh, welche Gerichte schon drinstecken.',
    'CookCan erkennt die Lebensmittel auf dem Foto. Du tippst an, was weg soll, wählst Länderküche und Zeit und bekommst Gerichte, die du sofort kochen kannst, mit genauen Mengen und klaren Schritten. Fehlt eine Zutat, siehst du welche.',
    ['Ein Foto statt langer Eingabe. Tippen geht auch und verbraucht keinen Scan.',
     'Zuerst kommen Gerichte, die du jetzt kochen kannst, ohne extra Einkauf.',
     'Reste landen auf dem Teller statt im Müll.',
     '13 Ernährungsweisen, darunter vegetarisch, vegan, pescetarisch, glutenfrei, Keto, Carnivore, halal und koscher.',
     'Lass Nüsse, Eier, Fisch, Meeresfrüchte, Soja, Sesam, Schwein oder Alkohol weg.',
     '11 Länderküchen.',
     'Große, klare Schritte mit eingebauten Timern.',
     'Personenzahl ändern, alle Mengen passen sich an.',
     'Favoriten und Einkaufsliste. Keine Werbung.'],
    'Die ersten 3 Scans sind gratis. Danach wählst du ein Abo, das zu dir passt: 1 Monat, 6 Monate oder 1 Jahr. Es verlängert sich, bis du es in den Einstellungen kündigst. Die Rezepte schreibt eine KI. Prüfe bei Allergien immer die Etiketten.\nNutzungsbedingungen:',
    'Die erste Version von CookCan. Scanne deinen Kühlschrank und koch, was drin ist.')

# ---------- Spanish ----------
add('es-ES', 'CookCan: recetas de tu nevera', 'Una foto y la cena resuelta',
    'cocina,ingredientes,ia,sobras,cocinar,ideas,comida,menu,escaner,despensa,facil,rapida,sana,vegana',
    'Haz una foto a tu nevera. CookCan reconoce los alimentos y te enseña qué puedes cocinar esta noche con lo que ya tienes. Los 3 primeros escaneos son gratis.',
    'Haz una foto a tu nevera y descubre las cenas que ya tienes dentro.',
    'CookCan reconoce los alimentos de la foto. Tocas lo que quieres usar, eliges cocina y tiempo, y recibes platos que puedes preparar ya, con cantidades exactas y pasos claros. Si falta un ingrediente, te dice cuál.',
    ['Una foto en vez de escribir una lista. También puedes escribir, sin gastar escaneos.',
     'Primero, los platos que puedes hacer ahora mismo, sin bajar al súper.',
     'Las sobras acaban en el plato, no en la basura.',
     '13 dietas, como vegetariana, vegana, pescetariana, sin gluten, keto, carnívora, halal y kosher.',
     'Quita frutos secos, huevo, pescado, marisco, soja, sésamo, cerdo o alcohol.',
     '11 cocinas del mundo.',
     'Pasos en letra grande, con temporizadores.',
     'Cambia los comensales y se ajustan las cantidades.',
     'Favoritos y lista de la compra. Sin anuncios.'],
    'Los 3 primeros escaneos son gratis. Después, elige un plan según lo que cocines: 1 mes, 6 meses o 1 año. Se renueva hasta que lo canceles en Ajustes. Las recetas las escribe una IA: si tienes alergias, revisa siempre las etiquetas.\nCondiciones:',
    'La primera versión de CookCan. Escanea tu nevera y cocina lo que hay.')

add('es-MX', 'CookCan: recetas con tu refri', 'Una foto y sabes qué cocinar',
    'ingredientes,ia,inteligencia,artificial,cocina,cena,comida,ideas,sobras,escaner,facil,saludable,keto',
    'Tómale una foto a tu refri. CookCan reconoce la comida y te dice qué puedes cocinar hoy con lo que ya tienes. Tus primeros 3 escaneos son gratis.',
    'Tómale una foto a tu refri y descubre qué puedes cocinar hoy.',
    'CookCan reconoce la comida de la foto. Tocas lo que quieres usar, eliges cocina y tiempo, y recibes platillos que puedes preparar ya, con cantidades exactas y pasos claros. Si falta un ingrediente, te dice cuál.',
    ['Una foto en lugar de escribir una lista. También puedes escribir, sin gastar escaneos.',
     'Primero, los platillos que puedes hacer ahora, sin ir al súper.',
     'Aprovecha las sobras antes de que se echen a perder.',
     '13 dietas, como keto, carnívora, alta en proteína, vegetariana, vegana, sin gluten, halal y kosher.',
     'Quita nueces, huevo, pescado, mariscos, soya, ajonjolí, cerdo o alcohol.',
     '11 cocinas del mundo.',
     'Pasos en letra grande, con temporizadores.',
     'Cambia las porciones y se ajustan las cantidades.',
     'Favoritos y lista del súper. Sin anuncios.'],
    'Tus primeros 3 escaneos son gratis. Después, elige un plan según cuánto cocines: 1 mes, 6 meses o 1 año. Se renueva hasta que lo canceles en Configuración. Las recetas las escribe una IA: si tienes alergias, revisa siempre las etiquetas.\nTérminos:',
    'La primera versión de CookCan. Escanea tu refri y cocina lo que hay.')

# ---------- Portuguese ----------
add('pt-BR', 'CookCan: receitas da geladeira', 'Tire a foto e veja o que fazer',
    'ingredientes,ia,cozinha,cozinhar,jantar,comida,ideias,sobras,scanner,facil,rapida,saudavel,fitness',
    'Tire uma foto da geladeira. O CookCan reconhece os alimentos e mostra o que dá para cozinhar hoje com o que você já tem. Os 3 primeiros scans são grátis.',
    'Tire uma foto da geladeira e veja os jantares que já estão lá dentro.',
    'O CookCan reconhece os alimentos da foto. Você toca no que quer usar, escolhe a culinária e o tempo, e recebe pratos para fazer agora, com medidas exatas e passos claros. Se faltar um ingrediente, ele diz qual.',
    ['Uma foto em vez de digitar uma lista. Digitar também funciona e não gasta scan.',
     'Primeiro, os pratos que dá para fazer agora, sem ir ao mercado.',
     'Aproveite as sobras antes que estraguem.',
     '13 dietas, como low carb, keto, carnívora, vegetariana, vegana, sem glúten, halal e kosher.',
     'Tire castanhas, ovo, peixe, frutos do mar, soja, gergelim, porco ou álcool.',
     '11 culinárias do mundo.',
     'Passos em letras grandes, com timer.',
     'Mude as porções e as medidas se ajustam.',
     'Favoritos e lista de compras. Sem anúncios.'],
    'Os 3 primeiros scans são grátis. Depois, escolha um plano conforme o quanto você cozinha: 1 mês, 6 meses ou 1 ano. Ele se renova até você cancelar em Ajustes. As receitas são escritas por IA: se tiver alergia, confira sempre os rótulos.\nTermos:',
    'A primeira versão do CookCan. Escaneie a geladeira e cozinhe o que tem.')

add('pt-PT', 'CookCan: Receitas Frigorífico', 'Uma foto e jantar decidido',
    'ingredientes,ia,cozinha,cozinhar,refeição,comida,ideias,sobras,despensa,fácil,rápida,saudável',
    'Tira uma foto ao frigorífico. A CookCan reconhece os alimentos e mostra o que podes cozinhar hoje com o que já tens. As 3 primeiras leituras são grátis.',
    'Tira uma foto ao frigorífico e vê os jantares que já lá estão.',
    'A CookCan reconhece os alimentos da foto. Tocas no que queres usar, escolhes a cozinha e o tempo, e recebes pratos para fazer já, com quantidades exatas e passos claros. Se faltar um ingrediente, diz-te qual.',
    ['Uma foto em vez de escrever uma lista. Também podes escrever, sem gastar leituras.',
     'Primeiro, os pratos que podes fazer agora, sem ir ao supermercado.',
     'As sobras acabam no prato, não no lixo.',
     '13 dietas, como vegetariana, vegan, pescetariana, sem glúten, keto, carnívora, halal e kosher.',
     'Retira frutos secos, ovo, peixe, marisco, soja, sésamo, porco ou álcool.',
     '11 cozinhas do mundo.',
     'Passos em letra grande, com temporizadores.',
     'Muda as doses e as quantidades ajustam-se.',
     'Favoritos e lista de compras. Sem anúncios.'],
    'As 3 primeiras leituras são grátis. Depois, escolhe um plano conforme o que cozinhas: 1 mês, 6 meses ou 1 ano. Renova-se até cancelares nas Definições. As receitas são escritas por IA: se tiveres alergias, confirma sempre os rótulos.\nTermos:',
    'A primeira versão da CookCan. Fotografa o frigorífico e cozinha o que tens.')

# ---------- Japanese and Korean. The first words matter most: Apple's own pages disagree on whether the limit is 100 characters or 100 bytes. ----------
add('ja', 'CookCan - 冷蔵庫を撮るだけの献立レシピ', '写真1枚で、あるもので作れる料理がわかる',
    '食材,AI,余り物,残り物,晩ごはん,夕飯,時短,簡単,自炊,節約,作り置き,弁当,おかず,料理アイデア,スキャン,冷蔵庫の中身,ダイエット,糖質制限,高たんぱく',
    '冷蔵庫の写真を1枚撮るだけ。写っている食材をAIが見分けて、今あるもので作れる料理を提案します。最初の3回のスキャンは無料です。',
    '冷蔵庫を撮るだけで、今夜作れる料理がわかります。',
    '写真に写った食材をAIが見分けます。使いたいものを選び、料理のジャンルと時間を決めると、今すぐ作れるレシピが分量と手順つきで届きます。あと1つ足りないときは、何が必要かも表示します。',
    ['食材を1つずつ入力する手間なし。入力もでき、スキャン回数は減りません。',
     '今あるもので作れる料理を先に表示。買い足しは最小限。',
     '余りがちな食材をおいしく使い切り。',
     '13の食事スタイルに対応。糖質オフ、ケト、カーニボア、高たんぱく、ベジタリアン、ヴィーガン、グルテンフリー、減塩など。',
     'ナッツ、卵、魚、甲殻類・貝、大豆、ごま、豚肉、アルコールを除外可能。',
     '和食、韓国料理、イタリアンなど11ジャンル。',
     '大きな文字の手順とタイマーで、迷わず調理。',
     '人数を変えると分量も自動で調整。',
     'お気に入り保存と買い物リスト。広告なし。'],
    '最初の3回のスキャンは無料です。その後は料理の頻度に合わせて1か月、6か月、1年のプランから選べます。設定で解約するまで自動更新されます。レシピはAIが作成します。アレルギーのある方は必ず食品表示をご確認ください。\n利用規約：',
    'CookCanの最初のバージョンです。冷蔵庫を撮って、あるもので作りましょう。')

add('ko', 'CookCan: 냉장고 파먹기 레시피', '사진 한 장으로 오늘 저녁 메뉴 추천',
    '재료,요리,AI,냉파,집밥,반찬,자취,식단,간단,남은재료,밥상,쿡,다이어트,저탄수,고단백,비건,스캔,장보기,뭐먹지',
    '냉장고 사진 한 장이면 충분해요. AI가 재료를 알아보고, 지금 있는 재료로 만들 수 있는 요리를 알려 드려요. 처음 3번의 스캔은 무료예요.',
    '냉장고를 찍으면 오늘 저녁에 만들 수 있는 요리가 보여요.',
    '사진 속 재료를 AI가 알아봐요. 쓰고 싶은 재료를 고르고 요리 종류와 시간을 정하면, 지금 바로 만들 수 있는 레시피를 정확한 분량과 쉬운 순서로 알려 드려요. 재료가 하나 부족하면 무엇인지도 알려 줘요.',
    ['재료를 일일이 입력할 필요 없이 사진 한 장. 직접 입력해도 되고, 스캔 횟수는 줄지 않아요.',
     '지금 만들 수 있는 요리부터 보여 줘요. 장을 새로 볼 필요가 없어요.',
     '남은 재료를 버리지 않고 맛있게.',
     '13가지 식단: 저탄수, 키토, 카니보어, 고단백, 채식, 비건, 글루텐 프리, 저염 등.',
     '견과류, 달걀, 생선, 갑각류·조개, 콩, 참깨, 돼지고기, 술을 뺄 수 있어요.',
     '한식, 일식, 이탈리아 요리 등 11가지.',
     '큰 글씨 조리 순서와 타이머.',
     '인원을 바꾸면 분량도 바뀌어요.',
     '즐겨찾기와 장보기 목록. 광고 없음.'],
    '처음 3번의 스캔은 무료예요. 그다음에는 요리하는 횟수에 맞춰 1개월, 6개월, 1년 요금제 중에서 고르세요. 설정에서 해지할 때까지 자동으로 갱신돼요. 레시피는 AI가 작성해요. 알레르기가 있다면 꼭 식품 표시를 확인하세요.\n이용 약관:',
    'CookCan의 첫 버전이에요. 냉장고를 찍고 있는 재료로 요리해 보세요.')

# ---------- Dutch and the Nordics ----------
add('nl-NL', 'CookCan: koelkast recepten', 'Maak een foto, kook je eten',
    'recept,ingrediënten,ai,koken,restjes,avondeten,scanner,ideeën,maaltijd,vandaag,gezond,snel',
    'Eén foto van je koelkast is genoeg. CookCan herkent het eten en laat zien wat je vanavond kunt koken met wat je al hebt. De eerste 3 scans zijn gratis.',
    'Maak een foto van je koelkast en zie welke maaltijden er al in liggen.',
    'CookCan herkent het eten op de foto. Je tikt aan wat je wilt gebruiken, kiest een keuken en een tijd, en krijgt gerechten die je nu kunt maken, met precieze hoeveelheden en duidelijke stappen. Mist er één ingrediënt, dan zie je welk.',
    ['Eén foto in plaats van een lijst typen. Typen kan ook en kost geen scan.',
     'Eerst de gerechten die je nu kunt maken, zonder extra boodschappen.',
     'Restjes op je bord in plaats van in de prullenbak.',
     '13 diëten, zoals vegetarisch, veganistisch, pescotarisch, glutenvrij, keto, carnivoor, halal en koosjer.',
     'Laat noten, ei, vis, schaaldieren, soja, sesam, varkensvlees of alcohol weg.',
     '11 wereldkeukens.',
     'Grote, duidelijke stappen met timers.',
     'Pas het aantal personen aan en de hoeveelheden volgen.',
     'Favorieten en een boodschappenlijst. Geen reclame.'],
    'De eerste 3 scans zijn gratis. Daarna kies je een abonnement dat bij je past: 1 maand, 6 maanden of 1 jaar. Het wordt verlengd tot je opzegt in Instellingen. De recepten worden geschreven door AI. Controleer bij een allergie altijd het etiket.\nVoorwaarden:',
    'De eerste versie van CookCan. Scan je koelkast en kook wat erin ligt.')

add('sv', 'CookCan: recept från kylskåpet', 'Fota kylen, laga middag ikväll',
    'ingredienser,ai,matlagning,rester,mat,scanner,idéer,vardagsmat,nyttig,enkel,vegetarisk,matsvinn',
    'Ett foto av kylen räcker. CookCan känner igen maten och visar vad du kan laga ikväll av det du redan har. De första 3 skanningarna är gratis.',
    'Fota kylen och se vilka middagar som redan finns där.',
    'CookCan känner igen maten på bilden. Du trycker på det du vill använda, väljer kök och tid, och får rätter du kan laga nu, med exakta mått och tydliga steg. Saknas en ingrediens ser du vilken.',
    ['Ett foto i stället för att skriva en lista. Du kan också skriva, utan att använda en skanning.',
     'Först rätter du kan laga nu, utan att gå till affären.',
     'Resterna hamnar på tallriken, inte i soporna.',
     '13 kosthållningar, bland annat vegetariskt, veganskt, pescetariskt, glutenfritt, keto, karnivor, halal och kosher.',
     'Välj bort nötter, ägg, fisk, skaldjur, soja, sesam, fläsk eller alkohol.',
     '11 kök från hela världen.',
     'Stora, tydliga steg med timer.',
     'Ändra antal portioner så följer måtten med.',
     'Favoriter och inköpslista. Ingen reklam.'],
    'De första 3 skanningarna är gratis. Sedan väljer du ett abonnemang efter hur ofta du lagar mat: 1 månad, 6 månader eller 1 år. Det förnyas tills du säger upp det i Inställningar. Recepten skrivs av AI. Läs alltid innehållsförteckningen om du har en allergi.\nVillkor:',
    'Den första versionen av CookCan. Skanna kylen och laga det du hittar.')

add('da', 'CookCan: Køleskab til opskrift', 'Tag et foto, lav aftensmad',
    'opskrifter,ingredienser,ai,madlavning,rester,madspild,scanner,ideer,mad,hverdag,sund,nem,hurtig',
    'Ét foto af køleskabet er nok. CookCan genkender maden og viser, hvad du kan lave i aften af det, du allerede har. De første 3 scanninger er gratis.',
    'Tag et foto af køleskabet, og se den aftensmad, der allerede er i det.',
    'CookCan genkender maden på billedet. Du trykker på det, du vil bruge, vælger køkken og tid og får retter, du kan lave nu, med præcise mængder og tydelige trin. Mangler der én ingrediens, kan du se hvilken.',
    ['Ét foto i stedet for at skrive en liste. Du kan også skrive, og det bruger ingen scanning.',
     'Først de retter, du kan lave nu, uden en ekstra tur i butikken.',
     'Resterne ender på tallerkenen, ikke i skraldespanden.',
     '13 kostformer, blandt andet vegetarisk, vegansk, pescetarisk, glutenfri, keto, karnivor, halal og kosher.',
     'Udelad nødder, æg, fisk, skaldyr, soja, sesam, svinekød eller alkohol.',
     '11 køkkener fra hele verden.',
     'Store, tydelige trin med timer.',
     'Skift antal personer, så følger mængderne med.',
     'Favoritter og indkøbsliste. Ingen reklamer.'],
    'De første 3 scanninger er gratis. Derefter vælger du et abonnement efter, hvor ofte du laver mad: 1 måned, 6 måneder eller 1 år. Det fornyes, indtil du opsiger det i Indstillinger. Opskrifterne er skrevet af AI. Læs altid varedeklarationen, hvis du har allergi.\nVilkår:',
    'Den første version af CookCan. Scan køleskabet, og lav det, du finder.')

add('no', 'CookCan: Kjøleskap-oppskrifter', 'Ta bilde og lag middag i kveld',
    'oppskrift,ingredienser,ai,matlaging,rester,matsvinn,skanner,ideer,mat,hverdag,sunn,enkel,rask,keto',
    'Ett bilde av kjøleskapet er nok. CookCan kjenner igjen maten og viser hva du kan lage i kveld av det du allerede har. De første 3 skanningene er gratis.',
    'Ta bilde av kjøleskapet og se middagene som allerede ligger der.',
    'CookCan kjenner igjen maten på bildet. Du trykker på det du vil bruke, velger kjøkken og tid, og får retter du kan lage nå, med nøyaktige mengder og tydelige trinn. Mangler én ingrediens, ser du hvilken.',
    ['Ett bilde i stedet for å skrive en liste. Du kan også skrive, og det bruker ingen skanning.',
     'Først rettene du kan lage nå, uten en ekstra tur på butikken.',
     'Restene havner på tallerkenen, ikke i søpla.',
     '13 kosthold, blant annet vegetarisk, vegansk, pescetarisk, glutenfritt, keto, karnivor, halal og kosher.',
     'Utelat nøtter, egg, fisk, skalldyr, soya, sesam, svin eller alkohol.',
     '11 kjøkken fra hele verden.',
     'Store, tydelige trinn med tidtaker.',
     'Endre antall porsjoner, så følger mengdene med.',
     'Favoritter og handleliste. Ingen reklame.'],
    'De første 3 skanningene er gratis. Deretter velger du et abonnement etter hvor ofte du lager mat: 1 måned, 6 måneder eller 1 år. Det fornyes til du sier det opp i Innstillinger. Oppskriftene er skrevet av AI. Les alltid innholdslisten hvis du har allergi.\nVilkår:',
    'Den første versjonen av CookCan. Skann kjøleskapet og lag det du finner.')

SINGULAR = lambda w: re.sub(r'(es|s)$', '', w) if len(w) > 4 else w

def check():
    bad = []
    seen = {}
    for code, d in L.items():
        def need(ok, msg): bad.append(f'{code}: {msg}') if not ok else None
        kw = d['keywords']
        need(2 <= len(d['title']) <= 30, f"title {len(d['title'])}/30")
        need(len(d['subtitle']) <= 30, f"subtitle {len(d['subtitle'])}/30")
        need(len(kw) <= 100, f'keywords {len(kw)}/100')
        need(code in ('ja', 'ko') or len(kw.encode()) <= 100, f'keywords {len(kw.encode())}/100 bytes')
        need(len(d['promo']) <= 170, f"promo {len(d['promo'])}/170")
        need(len(d['description']) <= 4000, 'description too long')
        need(', ' not in kw, 'space after a comma wastes characters')
        words = kw.split(',')
        need(len(set(words)) == len(words), 'repeated keyword')
        used = {SINGULAR(w) for w in re.findall(r'\w+', (d['title'] + ' ' + d['subtitle']).lower())}
        if code not in ('ja', 'ko'):
            twice = [w for w in words if SINGULAR(w.lower()) in used]
            # A different form (recipe / recipes) is only wasted in English; other languages do not always match it.
            if code.startswith('en'): need(not twice, f'already in the name or subtitle: {twice}')
            else: need(not [w for w in words if w.lower() in re.findall(r'\w+', (d['title'] + ' ' + d['subtitle']).lower())], f'already in the name or subtitle: {twice}')
        need(kw not in seen, f'same keywords as {seen.get(kw)}'); seen[kw] = code
        need(not re.search(r'[$€£¥]\s?\d|\d\s?[€£¥$]', d['description']), 'price in the description')
        print(f"{code:6} name {len(d['title']):2}  subtitle {len(d['subtitle']):2}  keywords {len(kw):3} ({len(kw.encode()):3} bytes)  promo {len(d['promo']):3}  description {len(d['description'])}")
    return bad

if __name__ == '__main__':
    bad = check()
    if bad: sys.exit('\nFIX:\n' + '\n'.join(bad))
    info = {c: {'title': d['title'], 'subtitle': d['subtitle'], 'description': d['description'], 'keywords': d['keywords'].split(','),
                'promoText': d['promo'], 'releaseNotes': d['news'], 'supportUrl': SITE, 'privacyPolicyUrl': SITE + '/legal/privacy'} for c, d in L.items()}
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'store.config.json')
    json.dump({'configVersion': 0, 'apple': {'categories': ['FOOD_AND_DRINK', 'LIFESTYLE'], 'info': info}}, open(out, 'w'), ensure_ascii=False, indent=2)
    print('\nAll limits met. Wrote store.config.json')
