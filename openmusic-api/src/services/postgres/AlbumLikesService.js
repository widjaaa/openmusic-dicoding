const { Pool } = require("pg");
const { nanoid } = require("nanoid");
const InvariantError = require("../../exceptions/InvariantError");
const NotFoundError = require("../../exceptions/NotFoundError"); // Tambahkan ini

class AlbumLikesService {
  constructor(cacheService) {
    this._pool = new Pool();
    this._cacheService = cacheService;
  }

  async addAlbumLike(userId, albumId) {
    // 1. Cek apakah album ada (Kriteria 3)
    const queryCheckAlbum = {
      text: "SELECT id FROM albums WHERE id = $1",
      values: [albumId],
    };
    const resultCheck = await this._pool.query(queryCheckAlbum);

    // Ganti Error biasa menjadi NotFoundError agar status code menjadi 404
    if (!resultCheck.rowCount) {
      throw new NotFoundError("Album tidak ditemukan");
    }

    // 2. Cek apakah sudah pernah like (Kriteria 3: 1 kali saja)
    const queryCheckLike = {
      text: "SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2",
      values: [userId, albumId],
    };
    const resultLike = await this._pool.query(queryCheckLike);
    if (resultLike.rowCount > 0) {
      throw new InvariantError(
        "Gagal menyukai. Album sudah disukai sebelumnya"
      );
    }

    // 3. Eksekusi Insert
    const id = `like-${nanoid(16)}`;
    const query = {
      text: "INSERT INTO user_album_likes VALUES($1, $2, $3) RETURNING id",
      values: [id, userId, albumId],
    };

    const result = await this._pool.query(query);
    if (!result.rowCount) {
      throw new InvariantError("Gagal menyukai album");
    }

    // 4. Hapus cache karena data berubah (Kriteria 4)
    await this._cacheService.delete(`likes:${albumId}`);
  }

  async deleteAlbumLike(userId, albumId) {
    const query = {
      text: "DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2 RETURNING id",
      values: [userId, albumId],
    };

    const result = await this._pool.query(query);

    // Pastikan melempar error jika data yang akan dihapus tidak ditemukan
    if (!result.rowCount) {
      throw new InvariantError("Gagal membatalkan suka. Data tidak ditemukan");
    }

    // Hapus cache karena data berubah (Kriteria 4)
    await this._cacheService.delete(`likes:${albumId}`);
  }

  async getAlbumLikes(albumId) {
    try {
      // Coba ambil dari cache (Kriteria 4)
      const result = await this._cacheService.get(`likes:${albumId}`);
      return {
        likes: Number(result), // Pastikan menjadi number
        source: "cache",
      };
    } catch (error) {
      // Jika tidak ada di cache, ambil dari DB
      const query = {
        text: "SELECT id FROM user_album_likes WHERE album_id = $1",
        values: [albumId],
      };
      const result = await this._pool.query(query);
      const likesCount = result.rowCount;

      // Simpan ke cache selama 30 menit (Kriteria 4)
      await this._cacheService.set(`likes:${albumId}`, likesCount);

      return {
        likes: likesCount,
        source: "db",
      };
    }
  }
}

module.exports = AlbumLikesService;
