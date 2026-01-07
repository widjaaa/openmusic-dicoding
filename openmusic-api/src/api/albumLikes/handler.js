const autoBind = require("auto-bind");

class AlbumLikesHandler {
  constructor(service) {
    this._service = service;
    autoBind(this); // Menghindari kesalahan binding
  }

  async postAlbumLikeHandler(request, h) {
    const { id: albumId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._service.addAlbumLike(credentialId, albumId);

    const response = h.response({
      status: "success",
      message: "Berhasil menyukai album",
    });
    response.code(201); // Kriteria 3: Status 201 untuk penambahan
    return response;
  }

  async deleteAlbumLikeHandler(request) {
    const { id: albumId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._service.deleteAlbumLike(credentialId, albumId);

    return {
      status: "success",
      message: "Berhasil membatalkan suka pada album",
    };
  }

  async getAlbumLikesHandler(request, h) {
    const { id: albumId } = request.params;
    const { likes, source } = await this._service.getAlbumLikes(albumId);

    const response = h.response({
      status: "success",
      data: {
        likes: Number(likes), // Memastikan output adalah number sesuai spesifikasi
      },
    });

    // Kriteria 4: Tambahkan header custom jika data berasal dari cache
    if (source === "cache") {
      response.header("X-Data-Source", "cache");
    }

    return response;
  }
}

module.exports = AlbumLikesHandler;
