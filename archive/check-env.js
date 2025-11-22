// Check if environment variables are loaded correctly
require('dotenv').config();

console.log('Environment Check:');
console.log('==================');
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('DATABASE_URL length:', process.env.DATABASE_URL?.length ?? 0);
console.log('DATABASE_URL starts with:', process.env.DATABASE_URL?.substring(0, 30) ?? 'NOT SET');
console.log('BASE_URL:', process.env.BASE_URL);
console.log('NEXT_PUBLIC_SITE_URL:', process.env.NEXT_PUBLIC_SITE_URL);

if (!process.env.DATABASE_URL) {
  console.error('\n❌ DATABASE_URL is not set!');
  process.exit(1);
}

if (process.env.DATABASE_URL.includes('localhost')) {
  console.error('\n❌ WARNING: DATABASE_URL points to localhost instead of Neon!');
  console.error('This means the system DATABASE_URL is overriding your .env file.');
  process.exit(1);
}

console.log('\n✅ Environment variables look correct!');

