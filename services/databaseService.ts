// Implémentation légère d'une base SQL-like en mémoire (par session de navigateur).
// On conserve des requêtes SQL pour la lisibilité, mais on les traduit en opérations JS.

type ThumbnailRow = {
  id: number;
  prompt: string;
  style: string | null;
  expression: string;
  overlay_text: string;
  text_style: string;
  character_action: string;
  background: string;
  user_id: string | null;
  created_at: string;
};

type UserRow = {
  id: string;
  email: string;
  created_at: string;
};

const thumbnailsTable: ThumbnailRow[] = [];
const usersTable: UserRow[] = [];
let thumbnailIdCounter = 1;

// Helper "SQL" minimaliste
async function executeSql(sql: string, params: any[] = []): Promise<any> {
  const normalized = sql.trim().toUpperCase();

  // Création de tables : no-op pour notre implémentation en mémoire
  if (normalized.startsWith("CREATE TABLE")) {
    return [{ success: true }];
  }

  // Insertion utilisateur
  if (normalized.startsWith("INSERT INTO USERS")) {
    const [id, email] = params as [string, string];
    const existing = usersTable.find((u) => u.id === id);
    if (!existing) {
      usersTable.push({
        id,
        email,
        created_at: new Date().toISOString(),
      });
    }
    return [];
  }

  // Insertion thumbnail avec RETURNING id
  if (
    normalized.startsWith("INSERT INTO THUMBNAILS") &&
    normalized.includes("RETURNING ID")
  ) {
    const [
      prompt,
      style,
      expression,
      overlayText,
      textStyle,
      characterAction,
      background,
      userId,
    ] = params as [
      string,
      string | null,
      string,
      string,
      string,
      string,
      string,
      string | null
    ];

    const row: ThumbnailRow = {
      id: thumbnailIdCounter++,
      prompt,
      style,
      expression,
      overlay_text: overlayText,
      text_style: textStyle,
      character_action: characterAction,
      background,
      user_id: userId ?? null,
      created_at: new Date().toISOString(),
    };

    thumbnailsTable.push(row);
    return [{ id: row.id }];
  }

  // Autres requêtes non utilisées actuellement
  console.warn("executeSql called with unsupported SQL, returning []:", sql);
  return [];
}

/**
 * Ensures the 'thumbnails' table exists in the database.
 */
export async function ensureThumbnailsTableExists(): Promise<void> {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS thumbnails (
      id SERIAL PRIMARY KEY,
      prompt TEXT NOT NULL,
      style TEXT,
      expression TEXT,
      overlay_text TEXT,
      text_style TEXT,
      character_action TEXT,
      background TEXT,
      user_id TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  console.log("Ensuring 'thumbnails' table exists...");
  await executeSql(createTableSql);
  console.log("'thumbnails' table check complete.");
}

/**
 * Ensures the 'users' table exists in the database.
 */
export async function ensureUsersTableExists(): Promise<void> {
  const createTableSql = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  console.log("Ensuring 'users' table exists...");
  await executeSql(createTableSql);
  console.log("'users' table check complete.");
}

/**
 * Ensures all necessary tables exist in the database.
 */
export async function ensureTableExists(): Promise<void> {
  await ensureThumbnailsTableExists();
  await ensureUsersTableExists();
}

interface UserData {
  id: string; // Clerk user ID
  email: string;
}

/**
 * Inserts a new user into the database if they don't already exist.
 * @param user The user data to insert.
 */
export async function insertUser(user: UserData): Promise<void> {
  const sql = `
    INSERT INTO users (id, email)
    VALUES ($1, $2)
    ON CONFLICT (id) DO NOTHING;
  `;

  const params = [user.id, user.email];

  await executeSql(sql, params);
}

interface ThumbnailMetadata {
  prompt: string;
  style: string | null;
  expression: string;
  overlayText: string;
  textStyle: string;
  characterAction: string;
  background: string;
  userId?: string | null;
}

/**
 * Saves the metadata of a generated thumbnail to the database.
 * @param metadata The metadata object to save.
 * @returns The ID of the newly inserted record.
 */
export async function saveThumbnailMetadata(
  metadata: ThumbnailMetadata
): Promise<number> {
  const sql = `
    INSERT INTO thumbnails (
      prompt, style, expression, overlay_text, text_style, character_action, background, user_id
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8
    ) RETURNING id;
  `;

  const params = [
    metadata.prompt,
    metadata.style,
    metadata.expression,
    metadata.overlayText,
    metadata.textStyle,
    metadata.characterAction,
    metadata.background,
    metadata.userId ?? null,
  ];

  const result = await executeSql(sql, params);

  // Assuming the result structure from the MCP tool for a RETURNING query
  // is an array of rows, and we want the 'id' from the first row.
  if (result && result.length > 0 && result[0].id) {
    return result[0].id;
  }

  throw new Error("Failed to retrieve ID after saving thumbnail metadata.");
}
