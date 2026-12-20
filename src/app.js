
const express = require("express");
const cors = require("cors");

const authRoutes = require("./modules/auth/auth.routes");
const driverRoutes = require("./modules/driver/driver.routes");
const adminRoutes = require("./modules/admin/admin.routes");
const journeyRoutes = require("./modules/journey/journey.routes");

const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/driver", driverRoutes);
app.use("/api/journey", journeyRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Easy Transit Backend is running.",
  });
});

app.use(errorHandler);

module.exports = app;
