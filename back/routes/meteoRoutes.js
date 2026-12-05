// const express = require("express");
// const pool = require("../db.js");

// const router = express.Router();

// router.post("/add", AddMeteo);

// module.exports = router;

// async function AddMeteo(req, res) {
//   const brutMeteo = req.body;

//   if (!brutMeteo) {
//     return res.status(400).json({ error: "No meteo in body to addMeteo" });
//   }

//   try {
//     await pool.execute(
//       "INSERT IGNORE INTO MOOVOPS_CLEAN.STATION (content) VALUES (?)",
//       [{ brutMeteo }],
//     );

//     const name = brutMeteo.timezone;
//     const latitude = brutMeteo.latitude;
//     const longitude = brutMeteo.longitude;

//     if (!name || !latitude || !longitude) {
//       return res.status(400).json({
//         result:
//           "Meteo added as a raw data but can't be added as a clean data as it miss some infos",
//       });
//     }

//     await pool.execute(
//       "INSERT IGNORE MOOVOPS_CLEAN.STATION (name, latitude, longitude) VALUES (?, ?, ?)",
//       [name, latitude, longitude],
//     );

//     return res
//       .status(200)
//       .json({ result: "Meteo added as a raw & clean data" });
//   } catch (e) {
//     return res.status(400).json({ error: "Error in api add meteo : " + e });
//   }
// }
