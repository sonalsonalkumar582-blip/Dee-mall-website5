// index.js (or server.js) - Final Corrected Version

// ---------------------------------
// 1. Imports and Setup
// ---------------------------------
import express from 'express';
import mysql from 'mysql2/promise'; 
import cors from 'cors'; 
import dotenv from 'dotenv'; 
import bcrypt from 'bcrypt';  
import jwt from 'jsonwebtoken';

// Load environment variables from .env file
dotenv.config(); 

// Initialize Express App
const app = express(); 

// Use environment variable PORT or default to 3000
const PORT = process.env.PORT || 3000; 

// ---------------------------------
// 2. Middleware
// ---------------------------------
// Parse JSON request bodies
app.use(express.json()); 
// Parse URL-encoded data
app.use(express.urlencoded({ extended: true })); 
// Enable CORS for all origins (Development setting)
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
})); 

// ---------------------------------
// 3. MySQL Connection Configuration
// ---------------------------------
const dbConfig = {
    host: 'localhost',      
    user: 'root',           
    password: process.env.DB_PASSWORD || 'Ranchi@123', 
    database: 'deemall_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create Connection Pool
const pool = mysql.createPool(dbConfig);

// ---------------------------------
// 4. Constants
// ---------------------------------
const JWT_SECRET=process.env.JWT_SECRET || 'a_fallback_secret_for_dev';
const SALT_ROUNDS=10; 

// ---------------------------------
// 5. Authentication Middleware
// ---------------------------------

/**
 * Middleware function to verify JWT and attach user info (including role) to req.user.
 */
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 
    
    if (token == null) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.error("JWT Verification Error:", err.message);
            return res.status(403).json({ message: 'Invalid or expired token.' });
        }
        
        // The decoded payload is attached to req.user (now includes role and username)
        req.user = user; 
        next(); 
    });
};

/**
 * Middleware function to restrict access to Admins only.
 */
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Admin access required.' });
    }
};

// ---------------------------------
// 6. Routes
// ---------------------------------

// Test Route
app.get('/', (req, res) => {
    res.send('Welcome to the Dee-Mall Backend API!');
});

// Product Fetch Route (Public)
app.get('/api/products',async(req,res)=>{
    const sql ='SELECT id,name,price,description,stock_quantity FROM products';

    try{
        const [products] = await pool.query(sql);
        if(products.length===0){
            return res.status(404).json({message:'No products found in the database.'});
        } 
        res.status(200).json(products);
    }catch(error){
        console.error('Error fetching products:',error);
        res.status(500).json({message: 'Failed to retrieve products from the database.',
            error:error.message
        });
    }
 });

// ------------------------------------------------
// USER & ADMIN AUTHENTICATION ROUTES
// ------------------------------------------------

// 1. Regular User Registration Route (Sets role to 'user')
app.post('/api/auth/register', async(req, res)=>{
    const { username, password, email}=req.body;
    
    if(!username || !password || !email){
        return res.status(400).json({message: 'Username, password, and email are required.'});
    }

    try{
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        // FIX: Ensure the users table has a 'role' column (default: 'user')
        const sql = 'INSERT INTO users (username, password, email, role) VALUES (?,?,?,?)';
        
        const values = [username, hashedPassword, email, 'user']; 
        
        await pool.query(sql,values);
        res.status(201).json({message:'User registered successfully!'});
    }catch(error){
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({message:'Username or Email already exists.'});
        }
        console.error('Error during user registration:',error);
        res.status(500).json({message:'Registration failed due to server error.', error:error.message});
    }
});


// 2. Admin Registration Route (Sets role to 'admin') - PROTECTED (Needs a master key or manual setup)
// Note: In a real application, this route should be highly secured or removed after the first admin setup.
app.post('/api/auth/admin/register', async(req, res)=>{
    const { username, password, email}=req.body; 
    
    if(!username || !password || !email){
        return res.status(400).json({message: 'Username, password, and email are required.'});
    }

    try{
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        // Set role explicitly to 'admin'
        const sql = 'INSERT INTO users (username, password, email, role) VALUES (?,?,?,?)';
        
        const values = [username, hashedPassword, email, 'admin']; 
        
        await pool.query(sql,values);
        res.status(201).json({message:'Admin registered successfully!'});
    }catch(error){
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({message:'Username or Email already exists.'});
        }
        console.error('Error during admin registration:',error);
        res.status(500).json({message:'Admin registration failed due to server error.', error:error.message});
    }
});


// 3. 🔑 FIXED Unified Login Route (Public)
// Handles login for both 'user' and 'admin' and returns the role AND username.
app.post('/api/auth/login', async (req, res) => {
    // userIdentifier can be either username or email from the frontend
    const { username: userIdentifier, password } = req.body; 

    if (!userIdentifier || !password) {
        return res.status(400).json({ message: 'Username/Email and password are required.' });
    }

    try {
        // FIX: Select the 'role' column as well
        const sql = 'SELECT id, username, password, role FROM users WHERE username = ? OR email = ?';
        
        const [users] = await pool.query(sql, [userIdentifier, userIdentifier]); 

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }
        
        const user = users[0];
        const hashedPassword = user.password;

        const passwordMatch = await bcrypt.compare(password, hashedPassword);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        // FIX: Include the 'role' and 'username' in the JWT payload
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role }, 
            JWT_SECRET, 
            { expiresIn: '1h' }
        );

        // 🔥 CRITICAL FIX: Add 'username' to the final JSON response
        res.status(200).json({
            message: 'Login successful!',
            token: token,
            userId: user.id,
            role: user.role, 
            username: user.username // <--- यह क्लाइंट (JavaScript) को नाम भेजेगा
        });

    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Login failed due to server error.', error: error.message });
    }
});

// ------------------------------------------------
// PROTECTED ROUTES
// ------------------------------------------------

// Protected Route Example (For Regular Users)
app.get('/api/user/dashboard', authenticateToken, (req, res) => {
    res.status(200).json({
        message: `Welcome to your user dashboard, ${req.user.username}!`,
        data: req.user
    });
});

// Protected Route Example (For Admins Only)
app.get('/api/admin/dashboard', authenticateToken, isAdmin, (req, res) => {
    res.status(200).json({
        message: `Welcome to the ADMIN dashboard, ${req.user.username}!`,
        data: req.user
    });
});

// User Profile Update Route (JWT Required)
app.put('/api/user/profile', authenticateToken, async (req, res) => {
    const { email } = req.body; 
    const userId = req.user.id; 

    if (!email) {
        return res.status(400).json({ message: 'Email is required for update.' });
    }

    try {
        const sql = 'UPDATE users SET email = ? WHERE id = ?';
        const values = [email, userId];
        
        const [result] = await pool.query(sql, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json({ 
            message: 'Profile updated successfully!', 
            newEmail: email 
        });

    } catch (error) {
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({ message:'Email already exists.' });
        }
        console.error('Error during profile update:', error);
        res.status(500).json({ message: 'Failed to update profile.', error: error.message });
    }
});


// ---------------------------------
// 7. Start Server and Test Connection
// ---------------------------------

/**
 * Checks MySQL connection before starting the server.
 */
async function startServer() {
    try {
        await pool.query('SELECT 1 + 1 AS solution');
        console.log('✅ MySQL Database connection successful!');
        
        // Start the Express server
        app.listen(PORT, () => {
            console.log(`🚀 Dee-Mall Backend running on http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error('❌ FATAL ERROR: Could not connect to MySQL database.');
        console.error('Error Details:', err.code, err.message);
        console.log('---');
        console.log('🔑 Please ensure your MySQL server is running and database credentials are correct.');
        
        process.exit(1); 
    }
}

// Call the function to start the process
startServer();

// ---------------------------------
// 8. Database Pool Export (Optional)
// ---------------------------------
export { pool };