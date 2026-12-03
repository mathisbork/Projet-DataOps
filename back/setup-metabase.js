const METABASE_URL = "http://metabase:3000";
const ADMIN_EMAIL = "admin@moovops.local";
const ADMIN_PASSWORD = "Password123!";
const TARGET_DATABASES = ["MOOVOPS_RAW", "MOOVOPS_CLEAN"];

async function waitForMetabase() {
  while (true) {
    try {
      const res = await fetch(`${METABASE_URL}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

async function setup() {
  console.log("Attente du démarrage complet de Metabase...");
  await waitForMetabase();

  const propsRes = await fetch(`${METABASE_URL}/api/session/properties`);
  const props = await propsRes.json();
  const token = props["setup-token"];

  let sessionToken;

  if (token && !props["has-user-setup"]) {
    const setupRes = await fetch(`${METABASE_URL}/api/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        user: {
          first_name: "Admin",
          last_name: "MOOVOPS",
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
        },
        prefs: {
          site_name: "MOOVOPS",
          site_locale: "fr",
          allow_tracking: false,
        },
      }),
    });

    if (!setupRes.ok) {
      throw new Error(`Échec /api/setup (${setupRes.status}) : ${await setupRes.text()}`);
    }
    const setupData = await setupRes.json();
    sessionToken = setupData.id;
    console.log("Compte administrateur créé.");
  } else {
    const loginRes = await fetch(`${METABASE_URL}/api/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      }),
    });

    if (!loginRes.ok) {
      throw new Error(`Échec /api/session (${loginRes.status}) : ${await loginRes.text()}`);
    }
    const loginData = await loginRes.json();
    sessionToken = loginData.id;
  }

  const listRes = await fetch(`${METABASE_URL}/api/database`, {
    headers: { "X-Metabase-Session": sessionToken },
  });
  const listData = await listRes.json();
  const existingDatabases = Array.isArray(listData) ? listData : listData.data || [];

  for (const dbName of TARGET_DATABASES) {
    if (existingDatabases.some((db) => db.name === dbName)) {
      console.log(`La base ${dbName} est déjà connectée.`);
      continue;
    }

    const dbRes = await fetch(`${METABASE_URL}/api/database`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Metabase-Session": sessionToken,
      },
      body: JSON.stringify({
        name: dbName,
        engine: "mysql",
        details: {
          host: "db",
          port: 3306,
          dbname: dbName,
          user: "moov_worker",
          password: "passpass",
          "additional-options": "allowPublicKeyRetrieval=true&useSSL=false",
        },
        auto_run_queries: true,
        is_full_sync: true,
      }),
    });

    if (!dbRes.ok) {
      throw new Error(`Échec connexion ${dbName} (${dbRes.status}) : ${await dbRes.text()}`);
    }

    console.log(`Base ${dbName} connectée automatiquement à Metabase.`);
  }
}

setup().catch((err) => {
  console.error(err.message);
  process.exit(1);
});