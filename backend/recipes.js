export const moods = [
  {name:'Happy', emoji:'😄', description:'Celebrate with something delicious.'},
  {name:'Sad', emoji:'💙', description:'Comforting favorites for quieter days.'},
  {name:'Stressed', emoji:'🌿', description:'A little break for yourself.'},
  {name:'Tired', emoji:'☕', description:'Easy meals for low-energy days.'},
  {name:'Excited', emoji:'✨', description:'Big flavors for bright moments.'},
  {name:'Relaxed', emoji:'🌤️', description:'Simple food to enjoy at your own pace.'}
];

export const recipes = [
  ['paneer-tikka','Paneer Tikka',['Happy','Excited'],'Indian','Vegetarian',25,179,'Smoky spiced paneer with bell peppers.','Paneer, curd, bell peppers, onion, tikka masala','Mix paneer and vegetables with curd and spices.|Marinate for 15 minutes.|Grill or pan-roast until golden.','🧀'],
  ['chocolate-brownie','Chocolate Brownie',['Happy','Sad'],'Dessert','Vegetarian',35,129,'A rich chocolate treat.','Chocolate, butter, flour, sugar, cocoa, milk','Melt chocolate and butter.|Mix in remaining ingredients.|Bake at 180°C until the center is set.','🍫'],
  ['masala-dosa','Masala Dosa',['Happy','Excited'],'South Indian','Vegetarian',30,139,'Crisp dosa with a potato filling.','Dosa batter, potatoes, mustard seeds, turmeric, onion','Cook potatoes with spices and onions.|Spread batter thinly on a hot pan.|Add the filling and fold.','🥞'],
  ['dal-khichdi','Dal Khichdi',['Sad','Stressed','Tired'],'Indian','Vegetarian',25,119,'Warm rice and lentils with mild spices.','Rice, moong dal, cumin, turmeric, ghee','Rinse rice and dal.|Sauté cumin in ghee and add rice, dal, water and turmeric.|Cook until soft.','🍚'],
  ['tomato-soup','Tomato Soup',['Sad','Stressed','Relaxed'],'Continental','Vegetarian',20,99,'A smooth, tangy tomato soup.','Tomatoes, onion, garlic, pepper, salt','Sauté onion and garlic.|Simmer tomatoes with water.|Blend until smooth and season.','🍅'],
  ['veg-sandwich','Grilled Veg Sandwich',['Tired','Relaxed'],'Cafe','Vegetarian',15,109,'Toasted bread with crisp vegetables.','Bread, cucumber, tomato, cheese, chutney','Spread chutney on bread.|Layer vegetables and cheese.|Toast until golden.','🥪'],
  ['lemon-rice','Lemon Rice',['Tired','Stressed'],'South Indian','Vegetarian',20,119,'Bright lemon rice with crunchy peanuts.','Cooked rice, lemon, peanuts, curry leaves, mustard seeds','Temper mustard seeds and curry leaves.|Add peanuts and turmeric.|Mix with rice and lemon juice.','🍋'],
  ['mango-lassi','Mango Lassi',['Happy','Relaxed'],'Drink','Vegetarian',5,89,'Creamy mango and yogurt drink.','Mango, yogurt, milk, cardamom','Peel and chop mango.|Blend with yogurt, milk and cardamom.|Serve chilled.','🥭'],
  ['chicken-wrap','Chicken Wrap',['Excited','Tired'],'Fusion','Non-vegetarian',25,189,'Spiced chicken with vegetables in a wrap.','Chicken, tortilla, lettuce, onion, yogurt, spices','Season chicken and cook thoroughly.|Warm tortilla and add vegetables.|Add cooked chicken and yogurt sauce, then roll.','🌯'],
  ['veg-pasta','Creamy Veg Pasta',['Happy','Relaxed'],'Italian','Vegetarian',30,169,'Pasta with vegetables and a creamy sauce.','Pasta, milk, flour, butter, garlic, vegetables','Boil pasta.|Make sauce with butter, flour and milk.|Add sautéed vegetables and pasta.','🍝'],
  ['chana-chaat','Chana Chaat',['Stressed','Excited'],'Indian','Vegetarian',10,99,'Chickpeas with lemon, herbs and spices.','Cooked chickpeas, onion, tomato, coriander, lemon, chaat masala','Combine chickpeas and chopped vegetables.|Add spices and lemon juice.|Toss and serve.','🥗'],
  ['fruit-bowl','Fresh Fruit Bowl',['Relaxed','Tired','Stressed'],'Snack','Vegetarian',10,109,'A colorful bowl of seasonal fruit.','Apple, banana, orange, grapes, lemon','Wash the fruit.|Peel and chop as needed.|Toss with lemon juice.','🍓']
].map(([slug,name,moods,cuisine,diet,time,price,description,ingredients,steps,emoji])=>({slug,name,moods,cuisine,diet,time,price,description,ingredients:ingredients.split(', '),steps:steps.split('|'),emoji}));
