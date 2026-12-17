
const journeyService = require('./journey.service');

const searchJourneys = async (req, res, next) => {
    try {
        const searchDetails = req.journeySearch;

        const journeys = await journeyService.searchJourneys(searchDetails);

        return res.status(200).json({
            success: true,
            message: 'Journeys retrieved successfully.',
            data: journeys
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    searchJourneys
};
