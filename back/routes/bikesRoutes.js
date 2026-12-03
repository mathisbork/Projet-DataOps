const express = require("express");
const pool = require("../db.js");

const router = express.Router();

router.post("/add", AddBikes);
router.get("/get-nowhere-stations", GetNowhereStations);
router.get("/get-crazy-temps", GetCrazyTemps);

module.exports = router;

async function GetNowhereStations(req, res) {
  try {
    const [result] = await pool.execute(
      "SELECT COUNT(id) as count FROM MOOVOPS_CLEAN.STATIONS WHERE LONGITUDE = NULL OR LATITUDE = NULL",
    );

    return res.status(200).json({ count: result[0].count });
  } catch (e) {
    return res.status(404).json({ error: "err GetStations" + e });
  }
}

async function GetCrazyTemps(req, res) {
  try {
    const [result] = await pool.execute(
      "SELECT COUNT(id) as count FROM MOOVOPS_CLEAN.HISTORIQUE_DISPO WHERE temperatureActuelle < 20 || temperatureActuelle > 50",
    );

    return res.status(200).json({ count: result[0].count });
  } catch (e) {
    return res.status(404).json({ error: "err GetTemps" + e });
  }
}

async function AddBikes(req, res) {
  const { brutBikes, brutMeteo } = req.body;

  // add en raw ??
  if (!brutBikes || !brutMeteo) {
    return res.status(400).json({ error: "Err infos AddBikes" });
  }

  try {
    const temperatureActuelle = brutMeteo.current_weather.temperature;

    if (
      !temperatureActuelle ||
      temperatureActuelle < -20 ||
      temperatureActuelle > 50
    ) {
      return res.status(400).json({ error: "tempIncorrect in addbikes" });
    }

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

      await pool.execute(
        "INSERT IGNORE INTO MOOVOPS_CLEAN.STATIONS (id, name, latitude, longitude) VALUES (?, ?, ?, ?)",
        [stationId, stationName, stationLatitude, stationLongitude],
      );

      if (
        !stationName ||
        !stationLatitude ||
        !stationLongitude ||
        !velosDispo ||
        velosDispo < 0
      ) {
        continue;
      }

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
    return res.status(400).json({ error: "error add bikes" + e });
  }
}
