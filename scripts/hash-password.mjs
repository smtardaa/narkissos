/** Admin şifresi için karma üretir:  npm run admin:hash -- "gizli-sifre"  */
import crypto from 'node:crypto';

const pw = process.argv[2];
if (!pw || pw.length < 8) {
  console.error('Kullanım: npm run admin:hash -- "en-az-8-karakterlik-sifre"');
  process.exit(1);
}
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
console.log(`\nADMIN_PASSWORD_HASH=scrypt$${salt}$${hash}\n`);
console.log(`SESSION_SECRET=${crypto.randomBytes(32).toString('hex')}   (henüz yoksa bunu da .env'e ekleyin)\n`);
