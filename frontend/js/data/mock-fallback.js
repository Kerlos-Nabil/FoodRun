/**
 * FoodRun — Static In-Memory Fallback Dataset
 * Ensures zero-failure rendering when local file fetch is blocked.
 */

export const fallbackData = {
  "addresses": [
    {
      "id": "addr-1",
      "userId": "user-1",
      "label": "Home (SoHo)",
      "recipientName": "Elena Rostova",
      "phone": "+1 (212) 555-0199",
      "city": "New York",
      "area": "SoHo / Lower Manhattan",
      "street": "244 Madison Ave",
      "building": "The Madison Loft",
      "apartment": "Suite 8B",
      "deliveryNotes": "Dial #0812 on intercom. Leave with concierge if unattended.",
      "isDefault": true
    },
    {
      "id": "addr-2",
      "userId": "user-1",
      "label": "Design Studio",
      "recipientName": "Elena Rostova",
      "phone": "+1 (212) 555-0199",
      "city": "New York",
      "area": "Tribeca",
      "street": "88 Greenwich St",
      "building": "Greenwich Tech Tower",
      "apartment": "Floor 4, Desk 12",
      "deliveryNotes": "Call upon arrival in lobby.",
      "isDefault": false
    },
    {
      "id": "addr-3",
      "userId": "user-2",
      "label": "Headquarters",
      "recipientName": "Marcus Chen",
      "phone": "+1 (212) 555-0144",
      "city": "New York",
      "area": "Chelsea",
      "street": "520 Broadway",
      "building": "Omni Innovation Center",
      "apartment": "Suite 1400",
      "deliveryNotes": "Security desk will badge courier up to floor 14.",
      "isDefault": true
    },
    {
      "id": "addr-4",
      "userId": "user-3",
      "label": "Apartment",
      "recipientName": "Sarah Jenkins",
      "phone": "+1 (212) 555-0177",
      "city": "New York",
      "area": "Upper East Side",
      "street": "1040 5th Ave",
      "building": "The Caravel",
      "apartment": "Apt 4C",
      "deliveryNotes": "Leave at front doorman.",
      "isDefault": true
    }
  ],
  "categories": [
    {
      "id": "cat-1",
      "slug": "burgers",
      "name": "Burgers",
      "description": "Gourmet smash burgers, wagyu patties, and artisan buns",
      "image": "assets/images/cat-burgers.jpg",
      "icon": "🍔",
      "count": 42
    },
    {
      "id": "cat-2",
      "slug": "pizza",
      "name": "Pizza",
      "description": "Wood-fired Neapolitan sourdough and Roman artisan pies",
      "image": "assets/images/cat-pizza.jpg",
      "icon": "🍕",
      "count": 38
    },
    {
      "id": "cat-3",
      "slug": "sushi",
      "name": "Sushi",
      "description": "Sashimi-grade salmon, torched nigiri, and signature rolls",
      "image": "assets/images/cat-sushi.jpg",
      "icon": "🍣",
      "count": 29
    },
    {
      "id": "cat-4",
      "slug": "pasta",
      "name": "Pasta",
      "description": "Bronze-die handmade pasta with slow-braised Italian ragù",
      "image": "assets/images/cat-pasta.jpg",
      "icon": "🍝",
      "count": 34
    },
    {
      "id": "cat-5",
      "slug": "chicken",
      "name": "Hot Chicken",
      "description": "Nashville spiced crispy buttermilk fried chicken and wings",
      "image": "assets/images/cat-chicken.jpg",
      "icon": "🍗",
      "count": 26
    },
    {
      "id": "cat-6",
      "slug": "desserts",
      "name": "Desserts",
      "description": "French laminated pastries, pistachios, and artisan gelato",
      "image": "assets/images/cat-desserts.jpg",
      "icon": "🥐",
      "count": 31
    },
    {
      "id": "cat-7",
      "slug": "healthy",
      "name": "Healthy Bowls",
      "description": "Wild-caught ahi tuna poke, organic superfoods, and greens",
      "image": "assets/images/cat-healthy.jpg",
      "icon": "🥗",
      "count": 27
    },
    {
      "id": "cat-8",
      "slug": "drinks",
      "name": "Beverages",
      "description": "Cold brew roasts, salted foam lattes, and fresh presses",
      "image": "assets/images/cat-drinks.jpg",
      "icon": "☕",
      "count": 22
    }
  ],
  "dashboardStats": {
    "totalOrders": 1284,
    "totalRevenue": 48920.5,
    "totalUsers": 2150,
    "totalRestaurants": 6,
    "pendingOrders": 2,
    "activeDeliveries": 1,
    "averageOrderValue": 38.1,
    "onTimeDeliveryRate": 98.4,
    "recentOrders": [
      {
        "id": "ord-1004",
        "orderNumber": "FR-98217",
        "customer": "Marcus Chen",
        "restaurant": "Firebird Yard",
        "itemsCount": 3,
        "total": 51.29,
        "status": "pending",
        "createdAt": "12:42 PM"
      },
      {
        "id": "ord-1003",
        "orderNumber": "FR-98216",
        "customer": "Sarah Jenkins",
        "restaurant": "Nonna's Hearth",
        "itemsCount": 3,
        "total": 51.7,
        "status": "preparing",
        "createdAt": "12:35 PM"
      },
      {
        "id": "ord-1002",
        "orderNumber": "FR-98215",
        "customer": "Elena Rostova",
        "restaurant": "Sakura Izakaya",
        "itemsCount": 2,
        "total": 31.18,
        "status": "out_for_delivery",
        "createdAt": "12:20 PM"
      },
      {
        "id": "ord-1001",
        "orderNumber": "FR-98214",
        "customer": "Elena Rostova",
        "restaurant": "The Truffle Room",
        "itemsCount": 3,
        "total": 44.67,
        "status": "delivered",
        "createdAt": "Yesterday"
      }
    ],
    "popularFoods": [
      {
        "id": "dish-1",
        "name": "Wagyu Truffle Smash",
        "restaurant": "The Truffle Room",
        "ordersCount": 420,
        "revenue": 6930,
        "rating": 4.9
      },
      {
        "id": "dish-5",
        "name": "Hot Honey Chicken",
        "restaurant": "Firebird Yard",
        "ordersCount": 490,
        "revenue": 7546,
        "rating": 4.9
      },
      {
        "id": "dish-2",
        "name": "Margherita D.O.C.",
        "restaurant": "Nonna's Hearth",
        "ordersCount": 380,
        "revenue": 5320,
        "rating": 4.9
      },
      {
        "id": "dish-3",
        "name": "Dragon Flame Salmon Roll",
        "restaurant": "Sakura Izakaya",
        "ordersCount": 310,
        "revenue": 5859,
        "rating": 4.9
      },
      {
        "id": "dish-7",
        "name": "Ahi Tuna Poke Bowl",
        "restaurant": "Verde Botanica",
        "ordersCount": 340,
        "revenue": 5746,
        "rating": 4.8
      }
    ]
  },
  "foods": [
    {
      "id": "dish-1",
      "restaurantId": "rest-1",
      "categoryId": "cat-1",
      "name": "Wagyu Truffle Smash",
      "slug": "wagyu-truffle-smash",
      "description": "Double smash Snake River Farms wagyu patties, black truffle garlic aioli, aged Vermont cheddar, and caramelized shallots on toasted brioche.",
      "price": 16.5,
      "image": "assets/images/dish-1.jpg",
      "rating": 4.9,
      "reviewCount": 420,
      "preparationTime": "15-20 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Signature",
      "calories": 780,
      "ingredients": [
        "Wagyu Beef Patties",
        "Black Truffle Aioli",
        "Aged Vermont White Cheddar",
        "Caramelized Shallots",
        "Brioche Bun",
        "Sea Salt"
      ]
    },
    {
      "id": "dish-2",
      "restaurantId": "rest-3",
      "categoryId": "cat-2",
      "name": "Margherita D.O.C.",
      "slug": "margherita-doc",
      "description": "72-hour naturally fermented sourdough crust topped with San Marzano D.O.P. tomatoes, fresh buffalo mozzarella, hand-torn sweet basil, and extra virgin olive oil.",
      "price": 14,
      "image": "assets/images/dish-2.jpg",
      "rating": 4.9,
      "reviewCount": 380,
      "preparationTime": "12-18 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Vegetarian",
      "calories": 640,
      "ingredients": [
        "Sourdough Crust",
        "San Marzano D.O.P. Tomatoes",
        "Campana Buffalo Mozzarella",
        "Fresh Basil",
        "EVOO",
        "Maldon Salt"
      ]
    },
    {
      "id": "dish-3",
      "restaurantId": "rest-2",
      "categoryId": "cat-3",
      "name": "Dragon Flame Salmon Roll",
      "slug": "dragon-flame-salmon-roll",
      "description": "Torched Scottish king salmon laid over avocado, Japanese cucumber, and spicy snow crab, finished with sweet yuzu glaze and toasted tempura pearls.",
      "price": 18.9,
      "image": "assets/images/dish-3.jpg",
      "rating": 4.9,
      "reviewCount": 310,
      "preparationTime": "10-15 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Chef Choice",
      "calories": 520,
      "ingredients": [
        "Scottish King Salmon",
        "Spicy Snow Crab",
        "Hass Avocado",
        "Japanese Cucumber",
        "Yuzu Glaze",
        "Tempura Pearls"
      ]
    },
    {
      "id": "dish-4",
      "restaurantId": "rest-3",
      "categoryId": "cat-4",
      "name": "Rigatoni Bolognese",
      "slug": "rigatoni-bolognese",
      "description": "Bronze-die extruded extruded rigatoni bathed in an 8-hour braised beef short rib and pancetta ragù, topped with shaved 24-month Parmigiano-Reggiano.",
      "price": 17.2,
      "image": "assets/images/dish-4.jpg",
      "rating": 4.8,
      "reviewCount": 260,
      "preparationTime": "15-20 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Slow Braised",
      "calories": 710,
      "ingredients": [
        "Bronze-die Rigatoni",
        "Braised Beef Short Rib",
        "San Marzano Puree",
        "Aged Parmigiano-Reggiano",
        "Rosemary",
        "Chianti Wine"
      ]
    },
    {
      "id": "dish-5",
      "restaurantId": "rest-6",
      "categoryId": "cat-5",
      "name": "Hot Honey Chicken",
      "slug": "hot-honey-chicken",
      "description": "Double-dredged buttermilk fried chicken thigh tossed in habanero-wildflower hot honey glaze, served with house pickles on butter-griddled brioche.",
      "price": 15.4,
      "image": "assets/images/dish-5.jpg",
      "rating": 4.9,
      "reviewCount": 490,
      "preparationTime": "12-16 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Spicy",
      "calories": 820,
      "ingredients": [
        "Buttermilk Chicken Thigh",
        "Wildflower Hot Honey",
        "Habanero Spice Blend",
        "Dill Pickles",
        "Brioche Bun"
      ]
    },
    {
      "id": "dish-6",
      "restaurantId": "rest-4",
      "categoryId": "cat-6",
      "name": "Pistachio Croissant",
      "slug": "pistachio-croissant",
      "description": "Crisp honeycomb French butter pastry layered with Sicilian Bronte pistachio crème, topped with crushed green pistachios and powdered vanilla sugar.",
      "price": 7.8,
      "image": "assets/images/dish-6.jpg",
      "rating": 4.8,
      "reviewCount": 215,
      "preparationTime": "5-10 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Fresh Baked",
      "calories": 440,
      "ingredients": [
        "Normandy Butter",
        "Laminated Pastry Flour",
        "Bronte Pistachio Puree",
        "Bourbon Vanilla",
        "Cane Sugar"
      ]
    },
    {
      "id": "dish-7",
      "restaurantId": "rest-5",
      "categoryId": "cat-7",
      "name": "Ahi Tuna Poke Bowl",
      "slug": "ahi-tuna-poke-bowl",
      "description": "Sashimi-grade yellowfin tuna tossed in sesame-tamari shoyu over warm seasoned sushi rice, accompanied by diced mango, edamame, and pickled ginger.",
      "price": 16.9,
      "image": "assets/images/dish-7.jpg",
      "rating": 4.8,
      "reviewCount": 340,
      "preparationTime": "10-14 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Gluten-Free",
      "calories": 490,
      "ingredients": [
        "Yellowfin Ahi Tuna",
        "Sushi Rice",
        "Ripe Mango",
        "Shelled Edamame",
        "Tamari Shoyu",
        "Toasted Sesame Seeds"
      ]
    },
    {
      "id": "dish-8",
      "restaurantId": "rest-4",
      "categoryId": "cat-8",
      "name": "Caramel Cold Foam",
      "slug": "caramel-cold-foam",
      "description": "16-hour steeped Ethiopian single-origin cold brew poured over ice and topped with dense sweet vanilla bean cream foam and smoked Maldon sea salt caramel.",
      "price": 6.2,
      "image": "assets/images/dish-8.jpg",
      "rating": 4.9,
      "reviewCount": 280,
      "preparationTime": "3-5 min",
      "isAvailable": true,
      "isPopular": true,
      "dietary": "Specialty Coffee",
      "calories": 180,
      "ingredients": [
        "Ethiopian Cold Brew",
        "Whole Cream",
        "Bourbon Vanilla",
        "Smoked Caramel",
        "Sea Salt"
      ]
    },
    {
      "id": "dish-9",
      "restaurantId": "rest-1",
      "categoryId": "cat-1",
      "name": "Smoked Bacon Brioche Burger",
      "slug": "smoked-bacon-brioche-burger",
      "description": "Prime dry-aged beef blend with applewood thick-cut smoked bacon, sharp white cheddar, house dill relish, and roasted garlic emulsion.",
      "price": 17.5,
      "image": "assets/images/dish-1.jpg",
      "rating": 4.8,
      "reviewCount": 180,
      "preparationTime": "15-20 min",
      "isAvailable": true,
      "isPopular": false,
      "dietary": "Classic",
      "calories": 840,
      "ingredients": [
        "Dry-Aged Beef",
        "Applewood Bacon",
        "Sharp Cheddar",
        "Dill Relish",
        "Garlic Aioli"
      ]
    },
    {
      "id": "dish-10",
      "restaurantId": "rest-3",
      "categoryId": "cat-2",
      "name": "Truffle Mushroom Sourdough",
      "slug": "truffle-mushroom-sourdough",
      "description": "Fontina, fior di latte, cremini and chanterelle mushrooms, white truffle oil, and cracked pink peppercorns on blistered crust.",
      "price": 18,
      "image": "assets/images/dish-2.jpg",
      "rating": 4.9,
      "reviewCount": 240,
      "preparationTime": "14-18 min",
      "isAvailable": true,
      "isPopular": false,
      "dietary": "Vegetarian",
      "calories": 670,
      "ingredients": [
        "Sourdough Crust",
        "Fontina Cheese",
        "Wild Mushrooms",
        "White Truffle Oil",
        "Pink Peppercorn"
      ]
    },
    {
      "id": "dish-11",
      "restaurantId": "rest-2",
      "categoryId": "cat-3",
      "name": "Spicy Bluefin Crunch Roll",
      "slug": "spicy-bluefin-crunch-roll",
      "description": "Minced bluefin tuna, scallions, togarashi chili, and avocado roll wrapped in nori and rolled in crispy roasted panko.",
      "price": 17,
      "image": "assets/images/dish-3.jpg",
      "rating": 4.8,
      "reviewCount": 195,
      "preparationTime": "10-15 min",
      "isAvailable": true,
      "isPopular": false,
      "dietary": "Spicy",
      "calories": 480,
      "ingredients": [
        "Bluefin Tuna",
        "Togarashi",
        "Scallions",
        "Avocado",
        "Roasted Panko"
      ]
    },
    {
      "id": "dish-12",
      "restaurantId": "rest-6",
      "categoryId": "cat-5",
      "name": "Nashville Fire Tenders",
      "slug": "nashville-fire-tenders",
      "description": "Four crispy jumbo tenders seasoned with ghost chili dusted coating, served with comeback sauce and sweet butter pickles.",
      "price": 13.9,
      "image": "assets/images/dish-5.jpg",
      "rating": 4.8,
      "reviewCount": 310,
      "preparationTime": "10-14 min",
      "isAvailable": true,
      "isPopular": false,
      "dietary": "Extra Spicy",
      "calories": 760,
      "ingredients": [
        "Chicken Breast Tenders",
        "Nashville Cayenne Blend",
        "Comeback Sauce",
        "Pickles"
      ]
    }
  ],
  "notifications": [
    {
      "id": "notif-1",
      "userId": "user-1",
      "title": "Order Out for Delivery 🛵",
      "message": "Courier David Kim is on the way with your order from Sakura Izakaya. Estimated arrival in 12 mins.",
      "type": "order",
      "isRead": false,
      "link": "pages/account/order-tracking.html?id=ord-1002",
      "createdAt": "2026-04-02T12:32:00Z"
    },
    {
      "id": "notif-2",
      "userId": "user-1",
      "title": "VIP Privilege: 20% Off",
      "message": "Use code FOODRUN20 to claim 20% discount on your next dinner order above $25.",
      "type": "promo",
      "isRead": false,
      "link": "pages/cart/index.html",
      "createdAt": "2026-04-01T09:00:00Z"
    },
    {
      "id": "notif-3",
      "userId": "user-1",
      "title": "Order Delivered Successfully ✓",
      "message": "Order #FR-98214 from The Truffle Room was handed to recipient. Enjoy your meal!",
      "type": "order",
      "isRead": true,
      "link": "pages/account/order-details.html?id=ord-1001",
      "createdAt": "2026-03-28T19:40:00Z"
    },
    {
      "id": "notif-4",
      "userId": "user-1",
      "title": "New Kitchen Added",
      "message": "Golden Crumb Bakery has joined FoodRun. Fresh morning pastries now available for express delivery.",
      "type": "announcement",
      "isRead": true,
      "link": "pages/restaurants/details.html?id=rest-4",
      "createdAt": "2026-03-20T08:15:00Z"
    }
  ],
  "orders": [
    {
      "id": "ord-1001",
      "orderNumber": "FR-98214",
      "userId": "user-1",
      "restaurantId": "rest-1",
      "restaurantName": "The Truffle Room",
      "items": [
        {
          "foodId": "dish-1",
          "name": "Wagyu Truffle Smash",
          "price": 16.5,
          "quantity": 2,
          "image": "assets/images/dish-1.jpg"
        },
        {
          "foodId": "dish-8",
          "name": "Caramel Cold Foam",
          "price": 6.2,
          "quantity": 1,
          "image": "assets/images/dish-8.jpg"
        }
      ],
      "subtotal": 39.2,
      "deliveryFee": 1.99,
      "discount": 0,
      "tax": 3.48,
      "total": 44.67,
      "status": "delivered",
      "paymentMethod": "Apple Pay (Ending 4242)",
      "shippingAddress": {
        "recipientName": "Elena Rostova",
        "street": "244 Madison Ave, Suite 8B",
        "city": "New York, NY 10016",
        "phone": "+1 (212) 555-0199"
      },
      "createdAt": "2026-03-28T19:14:00Z",
      "deliveredAt": "2026-03-28T19:39:00Z",
      "courier": {
        "name": "David Kim",
        "phone": "+1 (212) 555-0182",
        "vehicle": "Electric Cargo Scooter #12"
      }
    },
    {
      "id": "ord-1002",
      "orderNumber": "FR-98215",
      "userId": "user-1",
      "restaurantId": "rest-2",
      "restaurantName": "Sakura Izakaya",
      "items": [
        {
          "foodId": "dish-3",
          "name": "Dragon Flame Salmon Roll",
          "price": 18.9,
          "quantity": 1,
          "image": "assets/images/dish-3.jpg"
        },
        {
          "foodId": "dish-7",
          "name": "Ahi Tuna Poke Bowl",
          "price": 16.9,
          "quantity": 1,
          "image": "assets/images/dish-7.jpg"
        }
      ],
      "subtotal": 35.8,
      "deliveryFee": 0,
      "discount": 7.16,
      "tax": 2.54,
      "total": 31.18,
      "status": "out_for_delivery",
      "paymentMethod": "Visa (Ending 8821)",
      "shippingAddress": {
        "recipientName": "Elena Rostova",
        "street": "244 Madison Ave, Suite 8B",
        "city": "New York, NY 10016",
        "phone": "+1 (212) 555-0199"
      },
      "createdAt": "2026-04-02T12:20:00Z",
      "estimatedDelivery": "2026-04-02T12:44:00Z",
      "courier": {
        "name": "David Kim",
        "phone": "+1 (212) 555-0182",
        "vehicle": "Electric Cargo Scooter #12"
      }
    },
    {
      "id": "ord-1003",
      "orderNumber": "FR-98216",
      "userId": "user-3",
      "restaurantId": "rest-3",
      "restaurantName": "Nonna's Hearth",
      "items": [
        {
          "foodId": "dish-2",
          "name": "Margherita D.O.C.",
          "price": 14,
          "quantity": 2,
          "image": "assets/images/dish-2.jpg"
        },
        {
          "foodId": "dish-4",
          "name": "Rigatoni Bolognese",
          "price": 17.2,
          "quantity": 1,
          "image": "assets/images/dish-4.jpg"
        }
      ],
      "subtotal": 45.2,
      "deliveryFee": 2.49,
      "discount": 0,
      "tax": 4.01,
      "total": 51.7,
      "status": "preparing",
      "paymentMethod": "MasterCard (Ending 1092)",
      "shippingAddress": {
        "recipientName": "Sarah Jenkins",
        "street": "1040 5th Ave, Apt 4C",
        "city": "New York, NY 10028",
        "phone": "+1 (212) 555-0177"
      },
      "createdAt": "2026-04-02T12:35:00Z",
      "estimatedDelivery": "2026-04-02T13:05:00Z",
      "courier": null
    },
    {
      "id": "ord-1004",
      "orderNumber": "FR-98217",
      "userId": "user-2",
      "restaurantId": "rest-6",
      "restaurantName": "Firebird Yard",
      "items": [
        {
          "foodId": "dish-5",
          "name": "Hot Honey Chicken",
          "price": 15.4,
          "quantity": 3,
          "image": "assets/images/dish-5.jpg"
        }
      ],
      "subtotal": 46.2,
      "deliveryFee": 0.99,
      "discount": 0,
      "tax": 4.1,
      "total": 51.29,
      "status": "pending",
      "paymentMethod": "Corporate Amex (Ending 3004)",
      "shippingAddress": {
        "recipientName": "Marcus Chen",
        "street": "520 Broadway, Suite 1400",
        "city": "New York, NY 10012",
        "phone": "+1 (212) 555-0144"
      },
      "createdAt": "2026-04-02T12:42:00Z",
      "estimatedDelivery": "2026-04-02T13:10:00Z",
      "courier": null
    },
    {
      "id": "ord-1005",
      "orderNumber": "FR-98218",
      "userId": "user-1",
      "restaurantId": "rest-4",
      "restaurantName": "Golden Crumb Bakery",
      "items": [
        {
          "foodId": "dish-6",
          "name": "Pistachio Croissant",
          "price": 7.8,
          "quantity": 4,
          "image": "assets/images/dish-6.jpg"
        },
        {
          "foodId": "dish-8",
          "name": "Caramel Cold Foam",
          "price": 6.2,
          "quantity": 2,
          "image": "assets/images/dish-8.jpg"
        }
      ],
      "subtotal": 43.6,
      "deliveryFee": 0,
      "discount": 5,
      "tax": 3.42,
      "total": 42.02,
      "status": "delivered",
      "paymentMethod": "Apple Pay (Ending 4242)",
      "shippingAddress": {
        "recipientName": "Elena Rostova",
        "street": "88 Greenwich St, Floor 4",
        "city": "New York, NY 10006",
        "phone": "+1 (212) 555-0199"
      },
      "createdAt": "2026-03-24T09:10:00Z",
      "deliveredAt": "2026-03-24T09:28:00Z",
      "courier": {
        "name": "David Kim",
        "phone": "+1 (212) 555-0182",
        "vehicle": "Electric Cargo Scooter #12"
      }
    }
  ],
  "restaurants": [
    {
      "id": "rest-1",
      "slug": "the-truffle-room",
      "name": "The Truffle Room",
      "description": "Contemporary European kitchen specializing in prime black truffle smash burgers, aged cuts, and artisan brioche.",
      "image": "assets/images/restaurant-1.jpg",
      "cuisine": "Modern European • Artisan Burgers",
      "rating": 4.9,
      "reviewCount": 1420,
      "deliveryTime": 25,
      "deliveryFee": 1.99,
      "minimumOrder": 15,
      "isOpen": true,
      "featured": true,
      "badge": "Chef's Pick",
      "categoryIds": [
        "cat-1",
        "cat-4",
        "cat-8"
      ],
      "address": "428 W Broadway, SoHo, NY 10012",
      "phone": "+1 (212) 555-0142"
    },
    {
      "id": "rest-2",
      "slug": "sakura-izakaya",
      "name": "Sakura Izakaya",
      "description": "Authentic Tokyo-style izakaya featuring wild Scottish salmon, torched dragon rolls, and pristine seasonal sashimi.",
      "image": "assets/images/restaurant-2.jpg",
      "cuisine": "Japanese • Fresh Sashimi & Rolls",
      "rating": 4.8,
      "reviewCount": 980,
      "deliveryTime": 20,
      "deliveryFee": 0,
      "minimumOrder": 20,
      "isOpen": true,
      "featured": true,
      "badge": "Free Delivery",
      "categoryIds": [
        "cat-3",
        "cat-7",
        "cat-8"
      ],
      "address": "88 Greenwich St, Financial District, NY 10006",
      "phone": "+1 (212) 555-0188"
    },
    {
      "id": "rest-3",
      "slug": "nonnas-hearth",
      "name": "Nonna's Hearth",
      "description": "Neapolitan pizzeria baking 72-hour fermented sourdough in an authentic 900-degree volcanic stone oven.",
      "image": "assets/images/restaurant-3.jpg",
      "cuisine": "Neapolitan Pizza • Fresh Pasta",
      "rating": 4.9,
      "reviewCount": 1850,
      "deliveryTime": 30,
      "deliveryFee": 2.49,
      "minimumOrder": 18,
      "isOpen": true,
      "featured": true,
      "badge": "Authentic D.O.C.",
      "categoryIds": [
        "cat-2",
        "cat-4",
        "cat-6"
      ],
      "address": "154 Mulberry St, Little Italy, NY 10013",
      "phone": "+1 (212) 555-0154"
    },
    {
      "id": "rest-4",
      "slug": "golden-crumb-bakery",
      "name": "Golden Crumb Bakery",
      "description": "Artisan French patisserie and specialty coffee roaster renowned for triple-laminated pistachio croissants and sourdough.",
      "image": "assets/images/restaurant-4.jpg",
      "cuisine": "French Pastries • Specialty Coffee",
      "rating": 4.8,
      "reviewCount": 730,
      "deliveryTime": 18,
      "deliveryFee": 0,
      "minimumOrder": 12,
      "isOpen": true,
      "featured": false,
      "badge": "Free Delivery",
      "categoryIds": [
        "cat-6",
        "cat-8"
      ],
      "address": "224 5th Ave, Flatiron, NY 10001",
      "phone": "+1 (212) 555-0224"
    },
    {
      "id": "rest-5",
      "slug": "verde-botanica",
      "name": "Verde Botanica",
      "description": "Organic superfood café serving sashimi-grade ahi tuna bowls, wild grains, and cold-pressed medicinal elixirs.",
      "image": "assets/images/restaurant-5.jpg",
      "cuisine": "Poke Bowls • Organic Superfoods",
      "rating": 4.8,
      "reviewCount": 640,
      "deliveryTime": 22,
      "deliveryFee": 1.49,
      "minimumOrder": 15,
      "isOpen": true,
      "featured": false,
      "badge": "100% Organic",
      "categoryIds": [
        "cat-7",
        "cat-3",
        "cat-8"
      ],
      "address": "520 Broadway, SoHo, NY 10012",
      "phone": "+1 (212) 555-0520"
    },
    {
      "id": "rest-6",
      "slug": "firebird-yard",
      "name": "Firebird Yard",
      "description": "Nashville-inspired hot chicken haven tossing double-brined chicken thighs in habanero-infused wildflower honey.",
      "image": "assets/images/restaurant-6.jpg",
      "cuisine": "Nashville Hot Chicken • Crispy Wings",
      "rating": 4.9,
      "reviewCount": 1120,
      "deliveryTime": 20,
      "deliveryFee": 0.99,
      "minimumOrder": 14,
      "isOpen": true,
      "featured": false,
      "badge": "Hot & Fast",
      "categoryIds": [
        "cat-5",
        "cat-1",
        "cat-8"
      ],
      "address": "112 8th Ave, Chelsea, NY 10011",
      "phone": "+1 (212) 555-0112"
    }
  ],
  "reviews": [
    {
      "id": "rev-1",
      "userId": "user-1",
      "userName": "Elena Rostova",
      "userAvatar": "assets/images/avatar-1.jpg",
      "restaurantId": "rest-1",
      "foodId": "dish-1",
      "foodName": "Wagyu Truffle Smash",
      "rating": 5,
      "comment": "The Wagyu Truffle Smash arrived as if it was plated 60 seconds ago in the kitchen. The bun wasn't soggy and the black truffle aroma was unbelievable. Truly restaurant grade.",
      "createdAt": "2026-03-29T20:15:00Z"
    },
    {
      "id": "rev-2",
      "userId": "user-2",
      "userName": "Marcus Chen",
      "userAvatar": "assets/images/avatar-2.jpg",
      "restaurantId": "rest-2",
      "foodId": "dish-3",
      "foodName": "Dragon Flame Salmon Roll",
      "rating": 5,
      "comment": "Finally a delivery platform that doesn't batch 4 orders together. Arrived in 21 minutes flat with fresh sashimi at ideal chilled temperature.",
      "createdAt": "2026-03-22T13:40:00Z"
    },
    {
      "id": "rev-3",
      "userId": "user-3",
      "userName": "Sarah Jenkins",
      "userAvatar": "assets/images/avatar-3.jpg",
      "restaurantId": "rest-3",
      "foodId": "dish-2",
      "foodName": "Margherita D.O.C.",
      "rating": 5,
      "comment": "Nonna's Hearth Margherita crust still had blistered crunch. FoodRun's thermal packaging genuinely works. Unmatched standard.",
      "createdAt": "2026-03-18T19:55:00Z"
    },
    {
      "id": "rev-4",
      "userId": "user-1",
      "userName": "Elena Rostova",
      "userAvatar": "assets/images/avatar-1.jpg",
      "restaurantId": "rest-4",
      "foodId": "dish-6",
      "foodName": "Pistachio Croissant",
      "rating": 5,
      "comment": "The honeycomb lamination on this croissant is perfection. Paired with their cold foam coffee, it's my weekend staple.",
      "createdAt": "2026-03-12T10:10:00Z"
    }
  ],
  "users": [
    {
      "id": "user-1",
      "fullName": "Elena Rostova",
      "email": "elena.rostova@example.com",
      "password": "Customer@123",
      "phone": "+1 (212) 555-0199",
      "role": "customer",
      "avatar": "assets/images/avatar-1.jpg",
      "isActive": true,
      "createdAt": "2025-11-12T10:30:00Z",
      "addressesCount": 2,
      "ordersCount": 14
    },
    {
      "id": "admin-master",
      "fullName": "Administrator",
      "email": "admin@gmail.com",
      "password": "Admin@123",
      "phone": "+1 (212) 555-0100",
      "role": "admin",
      "avatar": "assets/images/avatar-2.jpg",
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z",
      "addressesCount": 3,
      "ordersCount": 42
    },
    {
      "id": "user-2",
      "fullName": "Marcus Chen",
      "email": "admin@foodrun.com",
      "password": "Admin@123",
      "phone": "+1 (212) 555-0144",
      "role": "admin",
      "avatar": "assets/images/avatar-2.jpg",
      "isActive": true,
      "createdAt": "2025-08-01T08:00:00Z",
      "addressesCount": 1,
      "ordersCount": 8
    },
    {
      "id": "user-3",
      "fullName": "Sarah Jenkins",
      "email": "sarah.j@example.com",
      "phone": "+1 (212) 555-0177",
      "role": "customer",
      "avatar": "assets/images/avatar-3.jpg",
      "isActive": true,
      "createdAt": "2026-01-15T14:20:00Z",
      "addressesCount": 1,
      "ordersCount": 5
    },
    {
      "id": "user-4",
      "fullName": "David Kim",
      "email": "david.kim@example.com",
      "phone": "+1 (212) 555-0182",
      "role": "courier",
      "avatar": "assets/images/avatar-4.jpg",
      "isActive": true,
      "createdAt": "2026-02-10T11:45:00Z",
      "addressesCount": 1,
      "ordersCount": 0
    }
  ]
};
