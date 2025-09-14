const bcrypt = require('bcrypt');

(async () => {
  const password = "fonkart@admin";  // 👈 change this to your super admin password
  const hashed = await bcrypt.hash(password, 10);
  console.log("Use this hashed password in MongoDB Compass:\n", hashed);
})();
