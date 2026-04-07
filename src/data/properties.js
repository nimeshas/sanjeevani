export const defaultProperties = [
  {
    id: 1,
    title: 'Sunny Studio Apartment',
    location: 'Bangalore',
    price: 9500,
    bedrooms: 1,
    bathrooms: 1,
    size: '480 sq.ft',
    amenities: ['WiFi', 'Power Backup', 'Parking'],
    availability: 'Available from 10 April 2026',
    description: 'Compact and bright studio close to metro and cafes.',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=60'
    ],
    featured: true
  },
  {
    id: 2,
    title: 'Family Home Near Park',
    location: 'Hyderabad',
    price: 18500,
    bedrooms: 3,
    bathrooms: 2,
    size: '1280 sq.ft',
    amenities: ['Garden', 'Balcony', '2-Wheeler Parking'],
    availability: 'Available from 20 April 2026',
    description: 'Comfortable family home with open living area and natural light.',
    images: [
      'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1416331108676-a22ccb276e35?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=60'
    ],
    featured: true
  },
  {
    id: 3,
    title: 'Cozy Shared Flat',
    location: 'Pune',
    price: 7800,
    bedrooms: 2,
    bathrooms: 1,
    size: '720 sq.ft',
    amenities: ['Shared Kitchen', 'WiFi', 'Laundry'],
    availability: 'Available now',
    description: 'Affordable shared flat ideal for students and early professionals.',
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1495433324511-bf8e92934d90?auto=format&fit=crop&w=900&q=60'
    ],
    featured: false
  },
  {
    id: 4,
    title: 'Modern 2BHK City View',
    location: 'Mumbai',
    price: 32000,
    bedrooms: 2,
    bathrooms: 2,
    size: '980 sq.ft',
    amenities: ['Lift', 'Gym Access', 'Security'],
    availability: 'Available from 01 May 2026',
    description: 'Modern apartment with city skyline view and premium fittings.',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1600566753151-384129cf4e3e?auto=format&fit=crop&w=900&q=60'
    ],
    featured: false
  },
  {
    id: 5,
    title: 'Calm Riverside Villa',
    location: 'Goa',
    price: 27000,
    bedrooms: 3,
    bathrooms: 3,
    size: '1650 sq.ft',
    amenities: ['Private Patio', 'Air Conditioning', 'Covered Parking'],
    availability: 'Available from 18 April 2026',
    description: 'Peaceful villa near riverfront with airy rooms and open patio.',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1598928636135-d146006ff4be?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=900&q=60'
    ],
    featured: true
  },
  {
    id: 6,
    title: 'Student Budget Room',
    location: 'Chennai',
    price: 6200,
    bedrooms: 1,
    bathrooms: 1,
    size: '350 sq.ft',
    amenities: ['Study Desk', 'WiFi', 'Nearby Bus Stop'],
    availability: 'Available now',
    description: 'Simple private room with essentials for focused student life.',
    images: [
      'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=60',
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=60'
    ],
    featured: false
  }
];

// Simulate a backend fetch with Promise + setTimeout for async JavaScript practice.
export const fetchProperties = () =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve(defaultProperties);
    }, 500);
  });
