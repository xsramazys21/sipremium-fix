const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

// Public client (for client-side operations)
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
    }
});

// Admin client (for server-side operations that require elevated privileges)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

// Database connection test
const testConnection = async () => {
    try {
        const { data, error } = await supabase
            .from('services')
            .select('count', { count: 'exact', head: true });
            
        if (error) {
            console.error('❌ Database connection failed:', error.message);
            console.log('💡 Make sure your Supabase credentials are correct in .env file');
            return false;
        }
        
        console.log('✅ Database connected successfully');
        return true;
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        return false;
    }
};

// Initialize connection test
testConnection();

module.exports = {
    supabase,
    supabaseAdmin,
    testConnection
};
