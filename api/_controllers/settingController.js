const Setting = require('../_models/settingModel');
const { resolveGoogleClientId } = require('./authController');

const getSettings = async (req, res) => {
    try {
        const settings = await Setting.get();
        const googleClientId = resolveGoogleClientId(
            process.env.GOOGLE_CLIENT_ID,
            process.env.VITE_GOOGLE_CLIENT_ID
        );
        res.json({
            success: true,
            data: {
                ...settings,
                googleClientId
            }
        });
    } catch (error) {
        console.error('[Settings Controller Error]:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to fetch application settings'
        });
    }
};

const updateSettings = async (req, res) => {
    try {
        const updated = await Setting.update(req.body);
        res.json({
            success: true,
            message: 'Application settings updated successfully',
            data: updated
        });
    } catch (error) {
        console.error('[Settings Controller Update Error]:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Unable to update application settings'
        });
    }
};

module.exports = {
    getSettings,
    updateSettings
};
