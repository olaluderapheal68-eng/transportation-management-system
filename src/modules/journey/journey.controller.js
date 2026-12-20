
const { calculateRoute } = require("./routing.service");
const { publishJourney } = require("./journey.service");

const getRoute = async (req, res, next) => {
  try {
    const { origin, destination } = req.body;

    const isValidCoordinate = (coordinate) => {
      return (
        Array.isArray(coordinate) &&
        coordinate.length === 2 &&
        coordinate.every(
          (value) => typeof value === "number" && Number.isFinite(value)
        ) &&
        coordinate[0] >= -180 &&
        coordinate[0] <= 180 &&
        coordinate[1] >= -90 &&
        coordinate[1] <= 90
      );
    };

    if (!isValidCoordinate(origin) || !isValidCoordinate(destination)) {
      return res.status(400).json({
        success: false,
        message:
          "Origin and destination must be valid [longitude, latitude] coordinate pairs.",
      });
    }

    if (origin[0] === destination[0] && origin[1] === destination[1]) {
      return res.status(400).json({
        success: false,
        message: "Origin and destination cannot be the same.",
      });
    }

    const route = await calculateRoute([origin, destination]);

    return res.status(200).json({
      success: true,
      message: "Route calculated successfully.",
      data: route,
    });
  } catch (error) {
    next(error);
  }
};

const createJourney = async (req, res, next) => {
  try {
    const journey = await publishJourney(req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Journey published successfully.",
      data: journey,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRoute,
  createJourney,
};
