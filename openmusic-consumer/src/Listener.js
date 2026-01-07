class Listener {
  constructor(playlistsService, mailSender) {
    this._playlistsService = playlistsService;
    this._mailSender = mailSender;

    this.listen = this.listen.bind(this);
  }

  async listen(message) {
    try {
      // 1. Parsing Pesan
      const { playlistId, targetEmail } = JSON.parse(
        message.content.toString()
      );

      // 2. Ambil data dari DB
      const playlist = await this._playlistsService.getPlaylistWithSongs(
        playlistId
      );

      // 3. Kirim Email
      const result = await this._mailSender.sendEmail(
        targetEmail,
        JSON.stringify(playlist)
      );

      console.log(`[INFO] Email terkirim ke: ${targetEmail}`);
      console.log(result);
    } catch (error) {
      console.error("[ERROR] Gagal memproses pesan:", error);
    }
  }
}

module.exports = Listener;
