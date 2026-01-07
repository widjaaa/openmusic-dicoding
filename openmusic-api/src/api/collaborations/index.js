const CollaborationsHandler = require("./handler");
const routes = require("./routes");

module.exports = {
  name: "collaborations",
  version: "1.0.0",
  register: async (
    server,
    { collaborationsService, playlistsService, usersService, validator } // Tambahkan usersService di sini
  ) => {
    // Menyuntikkan usersService ke dalam handler agar bisa memvalidasi userId
    const collaborationsHandler = new CollaborationsHandler(
      collaborationsService,
      playlistsService,
      usersService, // Pastikan ini dikirim ke constructor
      validator
    );
    server.route(routes(collaborationsHandler));
  },
};
