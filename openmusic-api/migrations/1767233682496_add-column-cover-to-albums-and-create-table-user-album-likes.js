exports.up = (pgm) => {
  // 1. Menambahkan kolom cover pada tabel albums (Kriteria 2)
  pgm.addColumn("albums", {
    cover: { type: "TEXT" },
  });

  // 2. Membuat tabel user_album_likes (Kriteria 3)
  pgm.createTable("user_album_likes", {
    id: { type: "VARCHAR(50)", primaryKey: true },
    user_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: '"users"',
      onDelete: "CASCADE",
    },
    album_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: '"albums"',
      onDelete: "CASCADE",
    },
  });

  // Menambahkan constraint unik agar user hanya bisa like album yang sama sekali saja
  pgm.addConstraint("user_album_likes", "unique_user_id_and_album_id", {
    unique: ["user_id", "album_id"],
  });
};

exports.down = (pgm) => {
  pgm.dropTable("user_album_likes");
  pgm.dropColumn("albums", "cover");
};
