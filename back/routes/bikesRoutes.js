const express = require("express");
const pool = require("../db.js");

const router = express.Router();

router.post("/add", AddBikes);
router.get("/get-stations", GetStations);
router.get("/get-historique-dispos", GetHistoriqueDispo);

module.exports = router;

async function GetStations(req, res) {
  try {
    const [result] = await pool.execute("SELECT * FROM MOOVOPS_CLEAN.STATIONS");

    return res.status(200).json({ result });
  } catch (e) {
    return res
      .status(404)
      .json({ message: "err GetStations in db : " + e.message });
  }
}

async function GetHistoriqueDispo(req, res) {
  try {
    const [result] = await pool.execute(
      "SELECT * FROM MOOVOPS_CLEAN.HISTORIQUE_DISPO",
    );

    return res.status(200).json({ result });
  } catch (e) {
    return res
      .status(404)
      .json({ message: "err GetHistoriqueDispo in db : " + e.message });
  }
}

async function AddBikes(req, res) {
  const { brutBikes, brutMeteo } = req.body;

  if (!brutBikes || !brutMeteo) {
    return res.status(400).json({ message: "CityBikes or OpenMeteo empty" });
  }

  const temperatureActuelle = brutMeteo.current_weather.temperature;

  if (
    !temperatureActuelle ||
    temperatureActuelle < -20 ||
    temperatureActuelle > 50
  ) {
    return res
      .status(400)
      .json({ message: "Actual temperature incorrect to add bikes" });
  }

  try {
    for (const bB of brutBikes) {
      await pool.execute(
        "INSERT IGNORE INTO MOOVOPS_RAW.BRUT (content) VALUES (?)",
        [{ bB }],
      );

      const stationId = bB.id;
      const stationName = bB.name;
      const stationLatitude = bB.latitude;
      const stationLongitude = bB.longitude;

      const lastDispoUpdate = bB.extra.last_updated;
      const velosDispo = bB.free_bikes;
      const lastCheck = new Date();

      if (
        !stationId ||
        !stationName ||
        !stationLatitude ||
        !stationLongitude ||
        !velosDispo ||
        velosDispo <= 0 ||
        !lastDispoUpdate
      ) {
        continue;
      }

      await pool.execute(
        "INSERT IGNORE INTO MOOVOPS_CLEAN.STATIONS (id, name, latitude, longitude) VALUES (?, ?, ?, ?)",
        [stationId, stationName, stationLatitude, stationLongitude],
      );

      await pool.execute(
        "INSERT INTO MOOVOPS_CLEAN.HISTORIQUE_DISPO (stationId, velosDispo, temperatureActuelle, lastDispoUpdate, lastCheck) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE velosDispo = VALUES(velosDispo), temperatureActuelle = VALUES(temperatureActuelle), lastDispoUpdate = VALUES(lastDispoUpdate), lastCheck = VALUES(lastCheck)",
        [
          stationId,
          velosDispo,
          temperatureActuelle,
          lastDispoUpdate,
          lastCheck,
        ],
      );
    }

    return res.status(200).json({
      result:
        "All bikes added at " +
        new Date().toLocaleString("fr-FR", {
          dateStyle: "short",
          timeStyle: "short",
        }),
    });
  } catch (e) {
    return res.status(400).json({ message: "err in add bikes : " + e.message });
  }
}
