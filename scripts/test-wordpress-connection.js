const { WP_URL, WP_USERNAME, WP_APP_PASSWORD } = process.env;

if (!WP_URL || !WP_USERNAME || !WP_APP_PASSWORD) {
  console.error('Missing WP_URL, WP_USERNAME, or WP_APP_PASSWORD in .env');
  process.exit(1);
}

const auth = Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD}`).toString('base64');

const res = await fetch(`${WP_URL}/wp-json/wp/v2/users/me`, {
  headers: { Authorization: `Basic ${auth}` },
});

if (!res.ok) {
  console.error(`Connection failed: ${res.status} ${res.statusText}`);
  console.error(await res.text());
  process.exit(1);
}

const user = await res.json();
console.log(`Connected as ${user.name} (id ${user.id})`);
