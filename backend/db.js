const { Pool } = require('pg');

let pool = null;
let useMemory = false;

// In-memory fallback data
const memoryStore = {
  rooms: [
    { id: 1, name: 'Twin Bed', price: 150, description: 'A Luxurious Twin Bedroom Where Classic Design Meets Contemporary Comfort. Featuring Premium Egyptian Cotton Linens, Two Custom-Made Beds With Plush Mattresses, And A Work Desk. The Room Is Designed For The Discerning Traveler Who Appreciates Refined Details And A Serene Atmosphere. Enjoy The City Views Through Floor-To-Ceiling Windows, A Rainfall Shower, And All Modern Amenities For A Truly Restful Stay.', amenities: ['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV'], image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', type: 'twin' },
    { id: 2, name: 'Single Bed', price: 120, description: 'Each Eloquent Detail In Our Single Guest Room Has Been Carefully Curated To Create An Intimate Retreat. From The Hand-Carved Wooden Headboard To The Sumptuous Bedding And Thoughtfully Selected Artwork, Every Element Reflects Our Commitment To Excellence. The Room Features A Spacious Layout, Premium Toiletries, And A Seating Area Perfect For Unwinding After A Day Of Exploration Or Business Meetings.', amenities: ['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV'], image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', type: 'single' },
    { id: 3, name: 'Special Guest', price: 250, description: 'A Private Guest Room Where Luxury Knows No Bounds. Our Special Guest Suite Is A Masterpiece Of Design And Comfort, Featuring A Separate Living Area, Panoramic City Views, And Exclusive Amenities. The Spacious Bedroom Boasts A King-Sized Bed With Premium Linens, While The Marble Bathroom Includes A Deep Soaking Tub And Rainfall Shower. Ideal For VIP Guests, Celebrations, Or Those Who Simply Desire The Very Best.', amenities: ['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV', 'Living Area'], image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800', type: 'special' }
  ],
  services: [
    { id: 1, name: 'Fine Dining Restaurants', description: 'Gourmet Dining', details: 'Experience World-Class Cuisine Prepared By Award-Winning Chefs Using The Finest Local And International Ingredients. Our Multiple Dining Venues Offer Everything From Intimate Fine Dining To Casual Alfresco Experiences.', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800' },
    { id: 2, name: 'Fitness Center & Swimming Pool', description: 'Premium Service', details: 'Maintain Your Wellness Routine In Our State-Of-The-Art Fitness Center Featuring Modern Equipment And Personal Training Services. Relax And Rejuvenate In Our Temperature-Controlled Indoor Swimming Pool With Panoramic Views.', image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800' },
    { id: 3, name: 'Airport Transfer Service', description: 'Premium Service', details: 'Begin And End Your Journey In Style With Our Luxury Airport Transfer Service. Our Professional Chauffeurs And Premium Vehicles Ensure A Seamless, Comfortable Experience From The Moment You Arrive Until Your Departure.', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800' }
  ],
  events: [
    { id: 1, name: 'Wedding', capacity: { 'Board Room Max': 20, 'Class Room Max': 35, 'U Shape Max': 35, 'Theater Max': 60, 'Cabaret Max': 25, 'Banquet W/ Round Table Lunch/Dinner Max': 50 }, image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800' },
    { id: 2, name: 'Meeting', capacity: { 'Board Room Max': 20, 'Class Room Max': 35, 'U Shape Max': 35, 'Theater Max': 60, 'Cabaret Max': 25, 'Banquet W/ Round Table Lunch/Dinner Max': 50 }, image: 'https://images.unsplash.com/photo-1517502884422-41e157d25225?w=800' }
  ],
  reviews: [
    { id: 1, name: 'BETELHEM.A', text: 'Absolutely Stunning Hotel With Exceptional Service!', rating: 5 },
    { id: 2, name: 'SAMUEL.K', text: 'A truly unforgettable experience. The attention to detail and staff professionalism is world-class.', rating: 5 },
    { id: 3, name: 'MARIA.R', text: "The view from the penthouse was breathtaking. We'll definitely be coming back next summer.", rating: 5 },
    { id: 4, name: 'YOHANNES.G', text: "Best fine dining experience in the city. The chef's tasting menu is a must-try for everyone.", rating: 4 },
    { id: 5, name: 'HANA.T', text: 'From check-in to checkout, every moment felt polished, warm, and genuinely luxurious.', rating: 5 },
    { id: 6, name: 'DANIEL.M', text: 'The rooms were spotless, the service was prompt, and the entire stay felt effortless.', rating: 4 },
    { id: 7, name: 'LIDIA.S', text: 'The spa, the dining, and the quiet atmosphere made this one of the most relaxing stays we have had in years.', rating: 5 },
    { id: 8, name: 'MICHAEL.B', text: 'Excellent conference facilities and attentive staff. Everything ran smoothly from arrival to departure.', rating: 4 },
    { id: 9, name: 'RUTH.N', text: 'Beautiful interiors, generous hospitality, and a breakfast spread that easily exceeded expectations.', rating: 5 },
    { id: 10, name: 'ABEL.P', text: 'The suite felt premium in every detail, and the team handled every request quickly and kindly.', rating: 5 },
    { id: 11, name: 'NAOMI.W', text: 'Every corner of the hotel felt thoughtfully designed, and the staff made us feel genuinely welcome.', rating: 5 },
    { id: 12, name: 'JAMES.T', text: 'Fast service, comfortable rooms, and a smooth booking experience from start to finish.', rating: 4 },
    { id: 13, name: 'SELAM.G', text: 'The ambiance was elegant without feeling stiff, and the evening dining service was exceptional.', rating: 5 },
    { id: 14, name: 'BRIAN.O', text: 'A polished stay with reliable service, beautiful spaces, and excellent attention to detail.', rating: 4 }
  ],
  bookings: [],
  contactMessages: []
};

const reviewSeedData = [
  { name: 'BETELHEM.A', text: 'Absolutely Stunning Hotel With Exceptional Service!', rating: 5 },
  { name: 'SAMUEL.K', text: 'A truly unforgettable experience. The attention to detail and staff professionalism is world-class.', rating: 5 },
  { name: 'MARIA.R', text: "The view from the penthouse was breathtaking. We'll definitely be coming back next summer.", rating: 5 },
  { name: 'YOHANNES.G', text: "Best fine dining experience in the city. The chef's tasting menu is a must-try for everyone.", rating: 4 },
  { name: 'HANA.T', text: 'From check-in to checkout, every moment felt polished, warm, and genuinely luxurious.', rating: 5 },
  { name: 'DANIEL.M', text: 'The rooms were spotless, the service was prompt, and the entire stay felt effortless.', rating: 4 },
  { name: 'LIDIA.S', text: 'The spa, the dining, and the quiet atmosphere made this one of the most relaxing stays we have had in years.', rating: 5 },
  { name: 'MICHAEL.B', text: 'Excellent conference facilities and attentive staff. Everything ran smoothly from arrival to departure.', rating: 4 },
  { name: 'RUTH.N', text: 'Beautiful interiors, generous hospitality, and a breakfast spread that easily exceeded expectations.', rating: 5 },
  { name: 'ABEL.P', text: 'The suite felt premium in every detail, and the team handled every request quickly and kindly.', rating: 5 },
  { name: 'NAOMI.W', text: 'Every corner of the hotel felt thoughtfully designed, and the staff made us feel genuinely welcome.', rating: 5 },
  { name: 'JAMES.T', text: 'Fast service, comfortable rooms, and a smooth booking experience from start to finish.', rating: 4 },
  { name: 'SELAM.G', text: 'The ambiance was elegant without feeling stiff, and the evening dining service was exceptional.', rating: 5 },
  { name: 'BRIAN.O', text: 'A polished stay with reliable service, beautiful spaces, and excellent attention to detail.', rating: 4 }
];

try {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/benshotel'
  });
} catch (err) {
  console.warn('PostgreSQL pool creation failed:', err.message);
  useMemory = true;
}

async function initDB() {
  if (!pool) {
    console.log('Running in memory mode — set DATABASE_URL to connect PostgreSQL');
    return;
  }
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS rooms (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          price INTEGER NOT NULL,
          description TEXT NOT NULL,
          amenities TEXT[] NOT NULL,
          image VARCHAR(500) NOT NULL,
          type VARCHAR(50) NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS services (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          description VARCHAR(100) NOT NULL,
          details TEXT NOT NULL,
          image VARCHAR(500) NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS events (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          capacity JSONB NOT NULL,
          image VARCHAR(500) NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS reviews (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          text TEXT NOT NULL,
          rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        ALTER TABLE reviews
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS bookings (
          id SERIAL PRIMARY KEY,
          room_type VARCHAR(50),
          full_name VARCHAR(100) NOT NULL,
          email VARCHAR(100) NOT NULL,
          phone VARCHAR(50) NOT NULL,
          check_in_date DATE,
          rooms INTEGER DEFAULT 0,
          adults INTEGER DEFAULT 0,
          children INTEGER DEFAULT 0,
          check_in VARCHAR(100),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id SERIAL PRIMARY KEY,
          full_name VARCHAR(100) NOT NULL,
          email VARCHAR(100) NOT NULL,
          phone VARCHAR(50) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      const roomsCount = await client.query('SELECT COUNT(*) FROM rooms');
      if (parseInt(roomsCount.rows[0].count) === 0) {
        await client.query(`
          INSERT INTO rooms (name, price, description, amenities, image, type) VALUES
          ('Twin Bed', 150, 'A Luxurious Twin Bedroom Where Classic Design Meets Contemporary Comfort. Featuring Premium Egyptian Cotton Linens, Two Custom-Made Beds With Plush Mattresses, And A Work Desk. The Room Is Designed For The Discerning Traveler Who Appreciates Refined Details And A Serene Atmosphere. Enjoy The City Views Through Floor-To-Ceiling Windows, A Rainfall Shower, And All Modern Amenities For A Truly Restful Stay.',
           ARRAY['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV'],
           'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', 'twin'),
          ('Single Bed', 120, 'Each Eloquent Detail In Our Single Guest Room Has Been Carefully Curated To Create An Intimate Retreat. From The Hand-Carved Wooden Headboard To The Sumptuous Bedding And Thoughtfully Selected Artwork, Every Element Reflects Our Commitment To Excellence. The Room Features A Spacious Layout, Premium Toiletries, And A Seating Area Perfect For Unwinding After A Day Of Exploration Or Business Meetings.',
           ARRAY['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV'],
           'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', 'single'),
          ('Special Guest', 250, 'A Private Guest Room Where Luxury Knows No Bounds. Our Special Guest Suite Is A Masterpiece Of Design And Comfort, Featuring A Separate Living Area, Panoramic City Views, And Exclusive Amenities. The Spacious Bedroom Boasts A King-Sized Bed With Premium Linens, While The Marble Bathroom Includes A Deep Soaking Tub And Rainfall Shower. Ideal For VIP Guests, Celebrations, Or Those Who Simply Desire The Very Best.',
           ARRAY['Comfort Bed', 'WiFi', 'AC', 'Safe', 'Mini Bar', 'Flat Screen TV', 'Living Area'],
           'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800', 'special')
        `);
      }

      const servicesCount = await client.query('SELECT COUNT(*) FROM services');
      if (parseInt(servicesCount.rows[0].count) === 0) {
        await client.query(`
          INSERT INTO services (name, description, details, image) VALUES
          ('Fine Dining Restaurants', 'Gourmet Dining', 'Experience World-Class Cuisine Prepared By Award-Winning Chefs Using The Finest Local And International Ingredients. Our Multiple Dining Venues Offer Everything From Intimate Fine Dining To Casual Alfresco Experiences.', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'),
          ('Fitness Center & Swimming Pool', 'Premium Service', 'Maintain Your Wellness Routine In Our State-Of-The-Art Fitness Center Featuring Modern Equipment And Personal Training Services. Relax And Rejuvenate In Our Temperature-Controlled Indoor Swimming Pool With Panoramic Views.', 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800'),
          ('Airport Transfer Service', 'Premium Service', 'Begin And End Your Journey In Style With Our Luxury Airport Transfer Service. Our Professional Chauffeurs And Premium Vehicles Ensure A Seamless, Comfortable Experience From The Moment You Arrive Until Your Departure.', 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800')
        `);
      }

      const eventsCount = await client.query('SELECT COUNT(*) FROM events');
      if (parseInt(eventsCount.rows[0].count) === 0) {
        await client.query(`
          INSERT INTO events (name, capacity, image) VALUES
          ('Wedding', '{"Board Room Max": 20, "Class Room Max": 35, "U Shape Max": 35, "Theater Max": 60, "Cabaret Max": 25, "Banquet W/ Round Table Lunch/Dinner Max": 50}',
           'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800'),
          ('Meeting', '{"Board Room Max": 20, "Class Room Max": 35, "U Shape Max": 35, "Theater Max": 60, "Cabaret Max": 25, "Banquet W/ Round Table Lunch/Dinner Max": 50}',
           'https://images.unsplash.com/photo-1517502884422-41e157d25225?w=800')
        `);
      }

      const reviewsCount = await client.query('SELECT COUNT(*) FROM reviews');
      const existingReviewCount = parseInt(reviewsCount.rows[0].count);
      if (existingReviewCount < reviewSeedData.length) {
        const missingReviews = reviewSeedData.slice(existingReviewCount);
        for (const review of missingReviews) {
          await client.query(
            'INSERT INTO reviews (name, text, rating) VALUES ($1, $2, $3)',
            [review.name, review.text, review.rating]
          );
        }
      }

      console.log('PostgreSQL database initialized successfully');
    } finally {
      client.release();
    }
  } catch (err) {
    console.warn('PostgreSQL connection failed, running in memory mode:', err.message);
    useMemory = true;
  }
}

function isMemoryMode() {
  return useMemory;
}

module.exports = { pool, initDB, isMemoryMode, memoryStore };
