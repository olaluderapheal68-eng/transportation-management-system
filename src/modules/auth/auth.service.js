
const {
    getSupabase,
    getSupabaseAdmin
} = require('../../config/supabase');

const { createClient } = require('@supabase/supabase-js');


// ==========================================
// PASSENGER REGISTRATION
// ==========================================

exports.registerPassenger = async ({
    fullName,
    email,
    phone,
    password
}) => {

    if (!fullName || !email || !phone || !password) {
        const error = new Error(
            'Full name, email, phone and password are required.'
        );
        error.status = 400;
        throw error;
    }

    if (password.length < 8) {
        const error = new Error(
            'Password must contain at least 8 characters.'
        );
        error.status = 400;
        throw error;
    }

    const supabase = getSupabase();
    const admin = getSupabaseAdmin();

    const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
            data: {
                full_name: fullName.trim(),
                phone: phone.trim()
            }
        }
    });

    if (error) throw error;

    if (!data.user) {
        throw new Error('Passenger registration failed.');
    }

    // Assign passenger role
    const { data: updatedData, error: roleError } =
        await admin.auth.admin.updateUserById(data.user.id, {
            app_metadata: {
                role: 'passenger'
            }
        });

    if (roleError) throw roleError;

    return {
        user: updatedData.user,
        requiresEmailConfirmation: !data.session
    };
};


// ==========================================
// PASSENGER LOGIN
// ==========================================

exports.loginPassenger = async ({
    email,
    password
}) => {

    if (!email || !password) {
        const error = new Error(
            'Email and password are required.'
        );
        error.status = 400;
        throw error;
    }

    const supabase = getSupabase();

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
    });

    if (error) throw error;

    if (!data.user.email_confirmed_at) {
        const confirmationError = new Error(
            'Please verify your email before logging in.'
        );
        confirmationError.status = 403;
        throw confirmationError;
    }

    if (data.user.app_metadata?.role !== 'passenger') {
        const roleError = new Error(
            'This account is not registered as a passenger.'
        );
        roleError.status = 403;
        throw roleError;
    }

    return data;
};


// ==========================================
// PASSENGER FORGOT PASSWORD
// ==========================================

exports.forgotPasswordPassenger = async ({ email }) => {

    if (!email) {
        const error = new Error('Email is required.');
        error.status = 400;
        throw error;
    }

    const supabase = getSupabase();

    const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim()
    );

    if (error) throw error;

    return {
        message: 'If an account exists with this email, a password reset link has been sent.'
    };
};


// ==========================================
// PASSENGER RESET PASSWORD
// ==========================================

exports.resetPasswordPassenger = async ({
    password,
    accessToken,
    refreshToken
}) => {

    // Validate new password
    if (!password) {
        const error = new Error(
            'New password is required.'
        );
        error.status = 400;
        throw error;
    }

    if (password.length < 8) {
        const error = new Error(
            'Password must contain at least 8 characters.'
        );
        error.status = 400;
        throw error;
    }

    // Validate recovery session tokens
    if (!accessToken || !refreshToken) {
        const error = new Error(
            'Password recovery session is required.'
        );
        error.status = 401;
        throw error;
    }

    // Create a separate Supabase client
    const recoveryClient = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_ANON_KEY,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false
            }
        }
    );

    // Restore the recovery session
    const { data, error } = await recoveryClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken
    });

    if (error || !data.user) {
        const tokenError = new Error(
            'Invalid or expired password recovery session.'
        );
        tokenError.status = 401;
        throw tokenError;
    }

    // Check passenger role
    if (data.user.app_metadata?.role !== 'passenger') {
        const roleError = new Error(
            'This account is not registered as a passenger.'
        );
        roleError.status = 403;
        throw roleError;
    }

    // Update password
    const { data: updatedData, error: updateError } =
        await recoveryClient.auth.updateUser({
            password
        });

    if (updateError) throw updateError;

    return {
        user: updatedData.user
    };
};


// ==========================================
// PASSENGER LOGOUT
// ==========================================

exports.logoutPassenger = async (accessToken) => {

    if (!accessToken) {
        const error = new Error(
            'Authentication token is required.'
        );
        error.status = 401;
        throw error;
    }

    const admin = getSupabaseAdmin();

    const { error } = await admin.auth.admin.signOut(
        accessToken,
        'global'
    );

    if (error) throw error;

    return {
        message: 'Passenger logged out successfully.'
    };
};
