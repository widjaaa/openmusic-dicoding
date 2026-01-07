const redis = require("redis");
const config = require("../../utils/config"); // Pastikan path ke config sudah benar

class CacheService {
  constructor() {
    this._client = redis.createClient({
      socket: {
        host: config.redis.host, // Mengambil host dari environment variable REDIS_SERVER
      },
    });

    this._client.on("error", (error) => {
      console.error(error);
    });

    this._client.connect();
  }

  async set(key, value, expirationInSecond = 1800) {
    // Kriteria 4: Cache harus bertahan selama 30 menit (1800 detik)
    await this._client.set(key, value, {
      EX: expirationInSecond,
    });
  }

  async get(key) {
    const result = await this._client.get(key);

    if (result === null) {
      throw new Error("Cache tidak ditemukan");
    }

    return result;
  }

  // Menggunakan async/await agar penghapusan cache selesai sebelum proses berlanjut
  async delete(key) {
    return await this._client.del(key);
  }
}

module.exports = CacheService;
