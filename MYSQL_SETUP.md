# MySQL Setup Guide

Your project has been successfully converted from MongoDB to MySQL! Follow these steps to get it running.

## Step 1: Install MySQL

### On Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install -y mysql-server

# Start MySQL service
sudo systemctl start mysql
sudo systemctl enable mysql

# Verify it's running
sudo systemctl status mysql
```

### On macOS (with Homebrew):
```bash
brew install mysql

# Start MySQL service
brew services start mysql

# Verify it's running
mysql --version
```

### On Windows:
1. Download from https://dev.mysql.com/downloads/mysql/
2. Run the installer and follow the setup wizard
3. Choose default options during installation

## Step 2: Create Database User (Optional but Recommended)

```bash
# Connect to MySQL
mysql -u root -p

# In the MySQL prompt, run:
CREATE USER 'smartmeeting'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON smart_meeting.* TO 'smartmeeting'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## Step 3: Update Backend .env File

Edit `/backend/.env`:

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=smart_meeting
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

**If using the user from Step 2:**
```
DB_USER=smartmeeting
DB_PASSWORD=your_secure_password
```

## Step 4: Verify MySQL Connection

Test your connection:
```bash
mysql -h localhost -u root -p -e "SELECT 1;"
```

If successful, you'll see:
```
+---+
| 1 |
+---+
| 1 |
+---+
```

## Step 5: Run Your Application

From the project root:

```bash
# Start both backend and frontend
npm run dev
```

Or separately:

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

## Expected Backend Output

When you run the backend, you should see:
```
Connecting to MySQL database...
✓ MySQL connected successfully
✓ Database models synced
✓ Server running on http://localhost:3000
✓ Frontend URL: http://localhost:5173
```

## Troubleshooting

### "Access denied for user 'root'@'localhost'"
- Your password is wrong in `.env`
- Run `mysql -u root -p` and enter your root password to verify

### "Can't connect to MySQL server on 'localhost:3306'"
- MySQL is not running
- Start it: `sudo systemctl start mysql` (Linux) or `brew services start mysql` (Mac)

### "Database 'smart_meeting' doesn't exist"
- This is normal! Sequelize will create it automatically on first run

### Tables Not Created
- Check that MySQL is running
- Verify `.env` credentials are correct
- Check backend console for error messages

## What Changed

Your project is now using:
- **Sequelize ORM** - Modern database layer
- **MySQL** - Reliable SQL database
- **Automatic table creation** - No manual SQL needed

## Key Differences from MongoDB

| MongoDB | MySQL + Sequelize |
|---------|-------------------|
| `Model.create()` | `Model.create()` |
| `Model.find()` | `Model.findAll()` |
| `Model.findById()` | `Model.findByPk()` |
| `Model.findOne()` | `Model.findOne()` |
| `_id` field | `id` field (auto-increment) |
| No password hashing on model | Password hashing in hooks |

## Database Maintenance

### View database:
```bash
mysql -u root -p -e "USE smart_meeting; SHOW TABLES;"
```

### Backup database:
```bash
mysqldump -u root -p smart_meeting > backup.sql
```

### Restore database:
```bash
mysql -u root -p smart_meeting < backup.sql
```

## Next Steps

1. Run `npm run dev` to start the application
2. Try creating an account and logging in
3. Check MySQL to see your data being stored:
   ```bash
   mysql -u root -p -e "USE smart_meeting; SELECT * FROM users;"
   ```

You're all set! 🚀
