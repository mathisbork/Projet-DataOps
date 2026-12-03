import express from "express";
import pool from "../db.js";

const router = express.Router();

// router.get("/", GetBikes);
// router.post("/add", AddBikes);

// export default router;

// async function AddMeteo(req, res) {
//   const { brutMeteo } = req.body;

//   if (!brutMeteo) {
//     return res.status(400).json({ error: "No meteo in body to AddMeteo" });
//   }

//   try {
//     var name = "";
//     var latitude = "";
//     var longitude = "";

//     brutMeteo.forEach(async (bM) => {
//       await pool.execute(
//         "INSERT IGNORE INTO MOOVOPS.MOOVOPS_RAW (content) VALUES (?)",
//         [{ bM }],
//       );

//       name = bM.timezone;
//       latitude = bM.latitude;
//       longitude = bM.longitude;

//       if (!name || !latitude || !longitude) {
//         continue;
//       }

//       await pool.execute(
//         "INSERT IGNORE INTO MOOVOPS.MOOVOPS_CLEAN (name, latitude, longitude) VALUES (?, ?, ?)",
//         [name, latitude, longitude],
//       );
//     });

//     return res.status(200).json({ result: "Meteo Added" });
//   } catch (e) {
//     return res.status(400).json({ error: e });
//   }
// }
