require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

async function testSignup() {
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY
    );

    const { data, error } = await supabase.auth.signUp({
        email: 'emmanuelsemilore96@gmail.com',
        password: 'TestPassword123!',
        options: {
            data: {
                full_name: 'Test Passenger',
                phone: '08012345678'
            }
        }
    });

    if (error) {
        console.log('SIGNUP ERROR:', error);
    } else {
        console.log('SIGNUP SUCCESS:', data);
    }
}

testSignup();