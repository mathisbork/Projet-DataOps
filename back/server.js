require("dotenv").config;
const express = require("express");
const meteoRoutes = require("./routes/meteoRoutes.js");
const bikesRoutes = require("./routes/bikesRoutes.js");

const app = express();
app.use(express.json());

app.use("/api/meteo", meteoRoutes);
app.use("/api/bikes", bikesRoutes);

const serverPort = process.env.SERVER_PORT;

app.listen(serverPort, () =>
  console.log(`Serveur lancé sur le port ${serverPort}`),
);
