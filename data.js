/* Plan content: workouts, meals, recovery guidance. No personal details live in this file. */
(function (root) {
  const ex = (id, name, sets, reps, unit, how, tip) => ({ id, name, sets, reps, unit, how, tip });

  const WORKOUTS = {
    home: [
      { id: 'A', title: 'Full body: squats', items: [
        ex('chair-squat', 'Squat to a chair', 3, 10, 'reps', ['Stand in front of a chair, feet shoulder width.', 'Sit back until you touch it, then stand up.'], 'Keep your heels flat on the floor.'),
        ex('incline-push', 'Desk push-up', 3, 8, 'reps', ['Put your hands on a sturdy desk or counter.', 'Lower your chest to the edge, then push away.'], 'Too hard? Use a wall. Too easy? Use the floor.'),
        ex('bridge', 'Glute bridge', 3, 12, 'reps', ['Lie on your back with your knees bent.', 'Lift your hips and hold one second at the top.'], 'Push through your heels.'),
        ex('bag-row', 'Backpack row', 3, 10, 'each side', ['Load a backpack and lean one hand on a chair.', 'Pull the bag to your hip, then lower it slowly.'], 'Keep your back flat.'),
        ex('plank', 'Plank', 3, 20, 'seconds', ['Rest on your forearms and toes.', 'Hold a straight line from head to heels.'], 'Drop to your knees if your back sags.') ] },
      { id: 'B', title: 'Full body: back and hips', items: [
        ex('rev-lunge', 'Reverse lunge', 3, 8, 'each side', ['Step one foot back and lower your knee.', 'Push through the front foot to stand.'], 'Hold a wall if you wobble.'),
        ex('knee-push', 'Knee push-up', 3, 8, 'reps', ['Start on your hands and knees, body straight.', 'Lower your chest to the floor and push up.'], 'Keep your elbows angled back.'),
        ex('bag-deadlift', 'Backpack deadlift', 3, 10, 'reps', ['Hold a loaded backpack in front of your legs.', 'Push your hips back, then stand tall.'], 'The bag stays close to your legs.'),
        ex('superman', 'Superman', 3, 10, 'reps', ['Lie face down with your arms out.', 'Lift your arms and legs, pause, then lower.'], 'Look at the floor to keep your neck relaxed.'),
        ex('deadbug', 'Dead bug', 3, 8, 'each side', ['Lie on your back, arms up, knees bent.', 'Lower the opposite arm and leg, then switch.'], 'Press your lower back into the floor.') ] },
      { id: 'C', title: 'Full body: one leg at a time', items: [
        ex('step-up', 'Step-up', 3, 10, 'each side', ['Put one foot on a sturdy step.', 'Stand up tall on it, then step down slowly.'], 'Use the bottom stair if you have no step.'),
        ex('incline-push', 'Desk push-up', 3, 10, 'reps', ['Put your hands on a sturdy desk or counter.', 'Lower your chest to the edge, then push away.'], 'Try for two more reps than last time.'),
        ex('bag-row', 'Backpack row', 3, 12, 'each side', ['Load a backpack and lean one hand on a chair.', 'Pull the bag to your hip, then lower it slowly.'], 'Add a book if it feels easy.'),
        ex('wall-sit', 'Wall sit', 3, 30, 'seconds', ['Slide down a wall until your knees bend 90 degrees.', 'Hold with your back flat on the wall.'], 'Sit higher if it hurts your knees.'),
        ex('side-plank', 'Side plank', 3, 15, 'seconds each side', ['Lie on your side, propped on one forearm.', 'Lift your hips and hold.'], 'Bend your knees to make it easier.') ] }
    ],
    gym: [
      { id: 'A', title: 'Full body: squats', items: [
        ex('goblet', 'Goblet squat', 3, 10, 'reps', ['Hold one dumbbell at your chest.', 'Sit down between your hips, then stand.'], 'Start light and keep your heels down.'),
        ex('db-bench', 'Dumbbell bench press', 3, 10, 'reps', ['Lie on a bench with a dumbbell in each hand.', 'Lower to your chest, then press up.'], 'Stop with two reps left in the tank.'),
        ex('cable-row', 'Seated cable row', 3, 10, 'reps', ['Sit tall and hold the handle.', 'Pull to your stomach and squeeze your back.'], 'Avoid leaning back.'),
        ex('leg-curl', 'Leg curl machine', 3, 12, 'reps', ['Set the pad just above your heels.', 'Curl in, then return slowly.'], 'Ask staff to show you the settings.'),
        ex('plank', 'Plank', 3, 20, 'seconds', ['Rest on your forearms and toes.', 'Hold a straight line from head to heels.'], 'Drop to your knees if your back sags.') ] },
      { id: 'B', title: 'Full body: back and hips', items: [
        ex('leg-press', 'Leg press', 3, 10, 'reps', ['Feet shoulder width on the plate.', 'Lower until your knees bend 90 degrees, then press.'], 'Never lock your knees hard.'),
        ex('pulldown', 'Lat pulldown', 3, 10, 'reps', ['Grip just wider than your shoulders.', 'Pull the bar to your upper chest.'], 'Lead with your elbows.'),
        ex('db-press', 'Seated shoulder press', 3, 8, 'reps', ['Hold dumbbells at shoulder height.', 'Press overhead, then lower slowly.'], 'Keep your ribs down.'),
        ex('db-rdl', 'Dumbbell Romanian deadlift', 3, 10, 'reps', ['Hold dumbbells in front of your legs.', 'Push your hips back, then stand tall.'], 'Keep your back flat and go light.'),
        ex('deadbug', 'Dead bug', 3, 8, 'each side', ['Lie on your back, arms up, knees bent.', 'Lower the opposite arm and leg, then switch.'], 'Press your lower back into the floor.') ] },
      { id: 'C', title: 'Full body: one leg at a time', items: [
        ex('split-squat', 'Dumbbell split squat', 3, 8, 'each side', ['Stand in a long step, dumbbells at your sides.', 'Lower straight down, then stand.'], 'Skip the weight until it feels steady.'),
        ex('chest-press', 'Chest press machine', 3, 10, 'reps', ['Set the handles level with your chest.', 'Press out, then return slowly.'], 'Keep your shoulders back.'),
        ex('chest-row', 'Chest-supported row', 3, 10, 'reps', ['Lean your chest on the pad.', 'Pull your elbows back and squeeze.'], 'No swinging.'),
        ex('back-ext', 'Back extension', 3, 10, 'reps', ['Hinge forward over the pad.', 'Rise until your body is straight.'], 'Stop at straight, not past it.'),
        ex('carry', 'Farmer carry', 3, 30, 'seconds', ['Hold a heavy dumbbell in each hand.', 'Walk tall with small steps.'], 'Set the weights down with control.') ] }
    ]
  };

  const meal = (name, note, need, steps) => ({ name, note, need, steps });
  const MEALS = {
    breakfast: [
      meal('Scrambled eggs on toast', '10 min', ['Eggs', 'Bread', 'Butter', 'Bananas', 'Salt and pepper'], ['Whisk 2 or 3 eggs with a pinch of salt.', 'Cook on low heat, stirring, about 3 minutes.', 'Serve on buttered toast with a banana.']),
      meal('Overnight oats', 'Made the night before', ['Oats', 'Milk', 'Yogurt', 'Berries', 'Honey'], ['Mix half a cup of oats, half a cup of milk and two spoons of yogurt.', 'Leave it in the fridge overnight.', 'Top with berries and honey.']),
      meal('Yogurt, granola and fruit', '3 min', ['Yogurt', 'Granola', 'Berries'], ['Fill a bowl with yogurt.', 'Add granola and berries.']),
      meal('Peanut butter banana toast', '5 min', ['Bread', 'Peanut butter', 'Bananas', 'Milk'], ['Toast two slices of bread.', 'Spread peanut butter and add sliced banana.', 'Have a glass of milk with it.']),
      meal('Egg and cheese wrap', '8 min, eat on the way', ['Eggs', 'Tortillas', 'Cheese'], ['Scramble 2 eggs.', 'Roll them in a warm tortilla with cheese.', 'Wrap in foil if you need to leave.']),
      meal('Pancakes with fruit', '20 min', ['Pancake mix', 'Milk', 'Eggs', 'Berries'], ['Mix the batter as the packet says.', 'Cook until bubbles form, then flip.', 'Top with berries.']),
      meal('Cheese omelette and toast', '12 min', ['Eggs', 'Cheese', 'Bread', 'Tomatoes'], ['Whisk 3 eggs and pour into a hot pan.', 'Add cheese and tomato, then fold.', 'Serve with toast.'])
    ],
    lunch: [
      meal('Chicken sandwich and an apple', 'Packs easily, or buy at school', ['Bread', 'Cooked chicken', 'Lettuce', 'Apples'], ['Layer chicken and lettuce on bread.', 'Pack it with an apple and water.']),
      meal('Turkey and cheese wrap', 'Packs easily', ['Tortillas', 'Sliced turkey', 'Cheese', 'Lettuce'], ['Layer turkey, cheese and lettuce.', 'Roll it tight and cut in half.']),
      meal('School lunch: protein and a side', 'Nothing to pack', ['Apples'], ['Pick the main with chicken, beef, beans or eggs.', 'Add a fruit or vegetable side.', 'Drink water with it.']),
      meal('Pasta salad with chicken', 'Good for leftovers', ['Pasta', 'Cooked chicken', 'Tomatoes', 'Cheese'], ['Boil the pasta and let it cool.', 'Mix with chicken, tomato and cheese.']),
      meal('Tuna sandwich and yogurt', 'Packs easily', ['Bread', 'Canned tuna', 'Mayonnaise', 'Yogurt'], ['Mix the tuna with a little mayonnaise.', 'Spread on bread and pack a yogurt.']),
      meal('Quesadilla with beans', '10 min', ['Tortillas', 'Cheese', 'Canned beans', 'Salsa'], ['Fill a tortilla with cheese and beans.', 'Toast in a pan for 2 minutes a side.', 'Dip in salsa.']),
      meal('Chicken rice bowl', '15 min', ['Rice', 'Cooked chicken', 'Frozen vegetables', 'Soy sauce'], ['Cook rice and heat the vegetables.', 'Top with chicken and a little soy sauce.'])
    ],
    dinner: [
      meal('Chicken, rice and broccoli', '30 min', ['Chicken breast', 'Rice', 'Broccoli', 'Olive oil', 'Salt and pepper'], ['Season the chicken and cook until it reaches 165°F inside.', 'Cook the rice.', 'Steam the broccoli for 5 minutes.']),
      meal('Spaghetti with meat sauce', '30 min', ['Pasta', 'Ground beef', 'Tomato sauce', 'Salad mix'], ['Brown the beef until no pink is left.', 'Add the sauce and simmer 10 minutes.', 'Serve on pasta with salad.']),
      meal('Beef or turkey tacos', '20 min', ['Tortillas', 'Ground beef', 'Taco seasoning', 'Lettuce', 'Cheese', 'Salsa'], ['Brown the meat with taco seasoning.', 'Fill tortillas and add the toppings.']),
      meal('Baked salmon and potatoes', '35 min', ['Salmon', 'Potatoes', 'Green beans', 'Olive oil'], ['Roast diced potatoes at 425°F for 15 minutes.', 'Add the salmon and beans for 12 to 15 more.']),
      meal('Homemade pizza and salad', '20 min', ['Pizza dough', 'Tomato sauce', 'Cheese', 'Salad mix'], ['Stretch the dough and add sauce and cheese.', 'Bake at 450°F for about 12 minutes.']),
      meal('Burgers and oven fries', '35 min', ['Ground beef', 'Burger buns', 'Potatoes', 'Lettuce'], ['Bake potato wedges at 425°F for 30 minutes.', 'Cook the patties until they reach 160°F inside.']),
      meal('Chicken vegetable stir-fry', '25 min', ['Chicken breast', 'Frozen vegetables', 'Rice', 'Soy sauce'], ['Cook chicken strips until done.', 'Add vegetables and soy sauce for 5 minutes.', 'Serve over rice.'])
    ],
    snack: [
      meal('Apple and peanut butter', 'After school', ['Apples', 'Peanut butter'], ['Slice the apple and dip it.']),
      meal('Yogurt and a banana', 'After school', ['Yogurt', 'Bananas'], ['Eat them together.']),
      meal('Cheese and crackers', 'After school', ['Cheese', 'Crackers'], ['Cut a few slices of cheese.']),
      meal('Trail mix', 'Fits in your bag', ['Trail mix'], ['Pack a handful for school.'])
    ]
  };
  const EASY = {
    breakfast: [meal('Banana smoothie', 'Drink it slowly', ['Bananas', 'Yogurt', 'Milk'], ['Blend one banana, yogurt and milk.']), meal('Plain toast with honey', 'Small and gentle', ['Bread', 'Honey'], ['Toast one slice and add honey.'])],
    lunch: [meal('Yogurt and a banana', 'No cooking', ['Yogurt', 'Bananas'], ['Eat half now and half later if you need to.']), meal('Soup and crackers', 'Warm and light', ['Canned soup', 'Crackers'], ['Heat the soup and sip it slowly.'])],
    dinner: [meal('Chicken noodle soup', 'Warm and light', ['Canned soup', 'Bread'], ['Heat the soup.', 'Have it with a slice of bread.']), meal('One egg on toast', '5 min', ['Eggs', 'Bread'], ['Scramble one egg and put it on toast.'])],
    snack: [meal('A few crackers', 'Every couple of hours', ['Crackers'], ['Small amounts often beats one big meal.']), meal('Applesauce', 'No cooking', ['Applesauce'], ['One small cup.'])]
  };
  const AISLES = {
    'Fruit and vegetables': ['Apples', 'Bananas', 'Berries', 'Broccoli', 'Frozen vegetables', 'Green beans', 'Lettuce', 'Potatoes', 'Salad mix', 'Tomatoes'],
    'Meat, fish and eggs': ['Canned tuna', 'Chicken breast', 'Cooked chicken', 'Eggs', 'Ground beef', 'Salmon', 'Sliced turkey'],
    'Dairy': ['Butter', 'Cheese', 'Milk', 'Yogurt'],
    'Bread and grains': ['Bread', 'Burger buns', 'Crackers', 'Granola', 'Oats', 'Pancake mix', 'Pasta', 'Pizza dough', 'Rice', 'Tortillas'],
    'Cupboard': ['Applesauce', 'Canned beans', 'Canned soup', 'Honey', 'Mayonnaise', 'Olive oil', 'Peanut butter', 'Salsa', 'Salt and pepper', 'Soy sauce', 'Taco seasoning', 'Tomato sauce', 'Trail mix']
  };

  /* Rough amount one person uses each time: [amount, one, many]. Rounded up to something you can buy. */
  const AMOUNTS = {
    Apples: [1, '', ''], Bananas: [1, '', ''], Berries: [.34, 'pack', 'packs'], Broccoli: [.5, 'head', 'heads'], 'Frozen vegetables': [.34, 'bag', 'bags'], 'Green beans': [.5, 'bag', 'bags'], Lettuce: [.25, 'head', 'heads'], Potatoes: [2, '', ''], 'Salad mix': [.5, 'bag', 'bags'], Tomatoes: [1, '', ''],
    'Canned tuna': [1, 'can', 'cans'], 'Chicken breast': [1, '', ''], 'Cooked chicken': [4, 'oz', 'oz'], Eggs: [2.5, '', ''], 'Ground beef': [.34, 'lb', 'lb'], Salmon: [1, 'fillet', 'fillets'], 'Sliced turkey': [4, 'oz', 'oz'],
    Butter: [.1, 'stick', 'sticks'], Cheese: [1.5, 'oz', 'oz'], Milk: [.12, 'half gallon', 'half gallons'], Yogurt: [.75, 'cup', 'cups'],
    Bread: [2, 'slice', 'slices'], 'Burger buns': [1, 'bun', 'buns'], Crackers: [.25, 'box', 'boxes'], Granola: [.25, 'bag', 'bags'], Oats: [.5, 'cup', 'cups'], 'Pancake mix': [.25, 'box', 'boxes'], Pasta: [3, 'oz', 'oz'], 'Pizza dough': [1, 'ball', 'balls'], Rice: [.5, 'cup dry', 'cups dry'], Tortillas: [2, '', ''],
    Applesauce: [1, 'cup', 'cups'], 'Canned beans': [.5, 'can', 'cans'], 'Canned soup': [1, 'can', 'cans'], Honey: [.1, 'bottle', 'bottles'], Mayonnaise: [.1, 'jar', 'jars'], 'Olive oil': [.05, 'bottle', 'bottles'], 'Peanut butter': [.1, 'jar', 'jars'], Salsa: [.2, 'jar', 'jars'], 'Salt and pepper': [.01, 'of each', 'of each'], 'Soy sauce': [.05, 'bottle', 'bottles'], 'Taco seasoning': [.34, 'packet', 'packets'], 'Tomato sauce': [.34, 'jar', 'jars'], 'Trail mix': [.2, 'bag', 'bags']
  };

  const STAGES = [
    { from: 0, name: 'Days 1 to 3', title: 'The adjustment', text: 'Cravings, anxiety, a short temper and a small appetite are common now. Keep today simple and tell someone how it is going.' },
    { from: 3, name: 'Days 4 to 7', title: 'New habits', text: 'It can still feel rough, and sleep may be off. Regular food, water, walks and staying away from triggers help most.' },
    { from: 7, name: 'Weeks 2 and 3', title: 'Finding a rhythm', text: 'Many people feel symptoms start to ease. Sleep and mood can take longer, and that is normal.' },
    { from: 21, name: 'Week 4 and on', title: 'Building your life', text: 'Put your energy into school, training, people and hobbies. Cravings can still show up, but you know what to do.' }
  ];
  const CRAVING_STEPS = [
    { t: 'Move away', d: 'Leave the room, the group or the spot. Go outside if you can.' },
    { t: 'Drink some water', d: 'Then eat something small, like toast or a banana.' },
    { t: 'Walk', d: 'Even around the block. Keep moving until the timer ends.' },
    { t: 'Text someone', d: 'You only need to say "talk to me for a few minutes".' },
    { t: 'Decide after the timer', d: 'The craving will rise and fall. Wait for it to fall.' }
  ];
  const MILESTONES = [1, 3, 7, 14, 21, 30, 60, 90, 180, 365];
  const api = { WORKOUTS, MEALS, EASY, AISLES, AMOUNTS, STAGES, CRAVING_STEPS, MILESTONES };
  root.PlanData = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
