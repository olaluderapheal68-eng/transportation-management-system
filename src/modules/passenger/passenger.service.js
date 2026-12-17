
const { getSupabaseAdmin } = require('../../config/supabase');

// Get a passenger's profile
async function getPassengerProfile(userId) {
    const { data, error } = await getSupabaseAdmin()
        .auth.admin.getUserById(userId);

    if (error) {
        throw error;
    }

    const user = data.user;

    if (!user || user.app_metadata?.role !== 'passenger') {
        throw new Error('Passenger not found.');
    }

    return {
        id: user.id,
        fullName: user.user_metadata?.full_name,
        email: user.email,
        phone: user.user_metadata?.phone,
        role: user.app_metadata?.role
    };
}

// Update a passenger's profile
async function updatePassengerProfile(userId, { fullName, phone }) {
    const updates = {};

    if (fullName !== undefined) {
        updates.full_name = fullName;
    }

    if (phone !== undefined) {
        updates.phone = phone;
    }

    if (Object.keys(updates).length === 0) {
        throw new Error('No profile information provided.');
    }

    const { data, error } = await getSupabaseAdmin()
        .auth.admin.updateUserById(userId, {
            user_metadata: updates
        });

    if (error) {
        throw error;
    }

    const user = data.user;

    return {
        id: user.id,
        fullName: user.user_metadata?.full_name,
        email: user.email,
        phone: user.user_metadata?.phone,
        role: user.app_metadata?.role
    };
}

// Change passenger password
async function changePassengerPassword(userId, newPassword) {
    if (!newPassword || newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long.');
    }

    const { data, error } = await getSupabaseAdmin()
        .auth.admin.updateUserById(userId, {
            password: newPassword
        });

    if (error) {
        throw error;
    }

    return {
        message: 'Password changed successfully.',
        userId: data.user.id
    };
}

module.exports = {
    getPassengerProfile,
    updatePassengerProfile,
    changePassengerPassword
};
