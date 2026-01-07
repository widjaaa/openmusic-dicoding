exports.up = (pgm) => {
  // 1. Tabel Albums
  pgm.createTable("albums", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    name: { type: "TEXT", notNull: true },
    year: { type: "INTEGER", notNull: true },
  });

  // 2. Tabel Songs
  pgm.createTable("songs", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    title: { type: "TEXT", notNull: true },
    year: { type: "INTEGER", notNull: true },
    genre: { type: "TEXT", notNull: true },
    performer: { type: "TEXT", notNull: true },
    duration: { type: "INTEGER" },
    album_id: {
      type: "VARCHAR(50)",
      references: '"albums"',
      onDelete: "CASCADE",
    },
  });

  // 3. Tabel Users (Kriteria 1)
  pgm.createTable("users", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    username: { type: "VARCHAR(50)", notNull: true, unique: true },
    password: { type: "TEXT", notNull: true },
    fullname: { type: "TEXT", notNull: true },
  });

  // 4. Tabel Authentications (Kriteria 1)
  pgm.createTable("authentications", {
    token: { type: "TEXT", notNull: true },
  });

  // 5. Tabel Playlists (Kriteria 2)
  pgm.createTable("playlists", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    name: { type: "TEXT", notNull: true },
    owner: {
      type: "VARCHAR(50)",
      references: '"users"',
      onDelete: "CASCADE",
    },
  });

  // 6. Tabel Playlist Songs (Kriteria 3)
  pgm.createTable("playlist_songs", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    playlist_id: {
      type: "VARCHAR(50)",
      references: '"playlists"',
      onDelete: "CASCADE",
    },
    song_id: {
      type: "VARCHAR(50)",
      references: '"songs"',
      onDelete: "CASCADE",
    },
  });

  // 7. Tabel Collaborations (Kriteria Opsional 1)
  pgm.createTable("collaborations", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    playlist_id: {
      type: "VARCHAR(50)",
      references: '"playlists"',
      onDelete: "CASCADE",
    },
    user_id: {
      type: "VARCHAR(50)",
      references: '"users"',
      onDelete: "CASCADE",
    },
  });

  // 8. Tabel Playlist Song Activities (Kriteria Opsional 2)
  pgm.createTable("playlist_song_activities", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    playlist_id: {
      type: "VARCHAR(50)",
      references: '"playlists"',
      onDelete: "CASCADE",
    },
    song_id: { type: "TEXT", notNull: true },
    user_id: { type: "TEXT", notNull: true },
    action: { type: "TEXT", notNull: true },
    time: { type: "TEXT", notNull: true },
  });
};

exports.down = (pgm) => {
  // Urutan DOWN harus kebalikan dari UP untuk menghindari error foreign key
  pgm.dropTable("playlist_song_activities");
  pgm.dropTable("collaborations");
  pgm.dropTable("playlist_songs");
  pgm.dropTable("playlists");
  pgm.dropTable("authentications");
  pgm.dropTable("users");
  pgm.dropTable("songs");
  pgm.dropTable("albums");
};
